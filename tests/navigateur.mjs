// Tests du site dans un vrai Chrome (sans dépendance) : mobile et ordinateur, français et néerlandais.
// Lancer : node tests/navigateur.mjs   (Chrome ou Chromium installé ; variable CHROME pour un autre chemin)
// Vérifie : aucune erreur JavaScript, pas de débordement horizontal, contenus clés présents, profil fiscal,
// accessibilité de base (images, champs, boutons), poids de la page, fonctionnement hors ligne.
// Les requêtes vers d'autres sites (photos des marques) sont bloquées : le test ne dépend pas d'Internet.
// Produit output/navigateur.md et des captures dans output/captures/. Code de sortie 1 en cas d'échec.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const T0 = Date.now();
const RACINE = new URL("..", import.meta.url).pathname;
const SITE = join(RACINE, "site"), SORTIE = join(RACINE, "output"), CAPT = join(SORTIE, "captures");
mkdirSync(CAPT, { recursive: true });
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".xml": "application/xml", ".webmanifest": "application/manifest+json", ".png": "image/png" };

// --- serveur statique local ---
const serveur = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = normalize(join(SITE, p));
  if (!f.startsWith(SITE) || !existsSync(f)) { res.writeHead(404); return res.end("404"); }
  res.writeHead(200, { "Content-Type": TYPES[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
});
await new Promise(r => serveur.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${serveur.address().port}/`;

// --- Chrome sans interface ---
const CHEMINS = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
const chrome = CHEMINS.find(existsSync);
if (!chrome) { console.error("Chrome introuvable : définissez CHROME=/chemin/vers/chrome"); process.exit(2); }
const profil = mkdtempSync(join(tmpdir(), "chrome-test-"));
const proc = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--hide-scrollbars", "--no-sandbox", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const wsUrl = await new Promise((ok, ko) => {
  let buf = ""; const t = setTimeout(() => ko(new Error("Chrome ne répond pas")), 20000);
  proc.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); ok(m[1]); } });
});

// --- client CDP minimal ---
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let id = 0; const attente = new Map(), ecouteurs = [];
ws.addEventListener("message", e => {
  const m = JSON.parse(e.data);
  if (m.id && attente.has(m.id)) { const { ok, ko } = attente.get(m.id); attente.delete(m.id); m.error ? ko(new Error(m.error.message)) : ok(m.result); }
  else ecouteurs.forEach(f => f(m));
});
const cdp = (method, params = {}, sessionId) => new Promise((ok, ko) => { const i = ++id; attente.set(i, { ok, ko }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const dormir = ms => new Promise(r => setTimeout(r, ms));
const log = (...x) => console.error(`[${((Date.now() - T0) / 1000).toFixed(1)} s]`, ...x);
setTimeout(() => { console.error("Délai dépassé (5 min) : arrêt"); try { proc.kill(); } catch {} process.exit(3); }, 300000).unref();

const echecs = [], lignes = [];
const verif = (cond, msg) => { if (!cond) echecs.push(msg); return cond; };

async function ouvrir(nom, { largeur, hauteur, mobile }, url, profilFiscal, attendre = "#grid-modeles .card") {
  const { targetId } = await cdp("Target.createTarget", { url: "about:blank" });
  const { sessionId: s } = await cdp("Target.attachToTarget", { targetId, flatten: true });
  const erreurs = [];
  ecouteurs.push(m => {
    if (m.sessionId !== s) return;
    if (m.method === "Runtime.exceptionThrown") erreurs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") erreurs.push(m.params.args.map(a => a.value ?? a.description).join(" "));
    if (m.method === "Fetch.requestPaused") {
      const local = m.params.request.url.startsWith(BASE);
      cdp(local ? "Fetch.continueRequest" : "Fetch.failRequest", local ? { requestId: m.params.requestId } : { requestId: m.params.requestId, errorReason: "BlockedByClient" }, s).catch(() => {});
    }
  });
  await cdp("Runtime.enable", {}, s); await cdp("Page.enable", {}, s);
  await cdp("Fetch.enable", { patterns: [{ urlPattern: "*" }] }, s);
  await cdp("Emulation.setDeviceMetricsOverride", { width: largeur, height: hauteur, deviceScaleFactor: 1, mobile }, s);
  // thème : sombre sur mobile, clair sur ordinateur (les deux palettes sont ainsi contrôlées)
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: mobile ? "dark" : "light" }] }, s);
  const js = async expr => { const r = await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(`${nom} : ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`); return r.result.value; };
  if (profilFiscal) { await cdp("Page.navigate", { url: BASE }, s); await dormir(300); await js(`localStorage.setItem("profil", ${JSON.stringify(JSON.stringify(profilFiscal))}); 1`); }
  await cdp("Page.navigate", { url }, s);
  for (let i = 0; i < 100; i++) { await dormir(150); if (await js(`document.querySelectorAll(${JSON.stringify(attendre)}).length`).catch(() => 0) > 0) break; }
  await dormir(400);
  const capture = async n => { const { data } = await cdp("Page.captureScreenshot", { format: "png" }, s); writeFileSync(join(CAPT, `${nom}-${n}.png`), Buffer.from(data, "base64")); };
  return { s, js, erreurs, capture, fermer: () => cdp("Target.closeTarget", { targetId }) };
}

const VUES = { mobile: { largeur: 390, hauteur: 844, mobile: true }, ordinateur: { largeur: 1366, hauteur: 900, mobile: false } };
const ONGLETS = ["voitures", "occasions", "renting", "tco", "bornes", "guide", "infos"];

for (const [vue, dim] of Object.entries(VUES)) for (const langue of ["fr", "nl"]) {
  const nom = `${vue}-${langue}`; log("scénario", nom);
  const P = await ouvrir(nom, dim, BASE + (langue === "nl" ? "nl/" : ""));
  const res = { nom };
  res.cartes = await P.js(`document.querySelectorAll("#grid-modeles .card").length`);
  verif(res.cartes >= 100, `${nom} : seulement ${res.cartes} cartes de modèles`);
  for (const o of ONGLETS) {
    log(nom, o); await P.js(`onglet("${o}"); window.scrollTo(0, 0); 1`); await dormir(250);
    const deb = await P.js(`document.documentElement.scrollWidth - window.innerWidth`);
    verif(deb <= 1, `${nom} / ${o} : débordement horizontal de ${deb} px`);
    await P.capture(o);
  }
  res.offres = await P.js(`document.querySelectorAll("#t-offres tr").length`);
  verif(res.offres > 20, `${nom} : tableau des offres presque vide (${res.offres} lignes)`);
  res.netOffres = await P.js(`[...document.querySelectorAll("#t-offres tr")].slice(1, 6).map(tr => tr.children[4]?.textContent.trim())`);
  verif(res.netOffres.every(x => /\d/.test(x)), `${nom} : coût net absent du tableau des offres`);
  res.occasions = await P.js(`[document.querySelectorAll("#t-occasions tr").length, document.querySelectorAll("#grid-modeles .badge.occ").length]`);
  verif(res.occasions[0] >= 20 && res.occasions[1] > 5, `${nom} : programmes d'occasion absents (${res.occasions})`);
  res.annonces = await P.js(`(async () => { onglet("occasions"); for (let i = 0; i < 40 && document.querySelectorAll("#t-occ-stock tr").length < 2; i++) await new Promise(r => setTimeout(r, 150)); return [document.querySelectorAll("#t-occ-stock tr").length, document.querySelectorAll("#t-occ-stock a[href^='http']").length]; })()`);
  verif(res.annonces[0] > 50 && res.annonces[1] > 50, `${nom} : liste des occasions vide (${res.annonces})`);
  res.profils = await P.js(`document.querySelectorAll("#t-profils tr").length`);
  verif(res.profils === 6, `${nom} : tableau société / indépendant incomplet (${res.profils} lignes)`);
  res.indep = await P.js(`document.querySelectorAll("#gi-table tr").length`);
  verif(res.indep >= 7, `${nom} : calculateur indépendant incomplet`);
  // accessibilité de base
  const a11y = await P.js(`(() => {
    const visibles = s => [...document.querySelectorAll(s)].filter(e => !e.closest("[hidden], dialog:not([open]), template"));
    const imgs = visibles("img").filter(i => !i.hasAttribute("alt")).length;
    const champs = visibles("input:not([type=hidden]), select, textarea").filter(c => !(c.closest("label") || c.getAttribute("aria-label") || c.getAttribute("title") || (c.id && document.querySelector('label[for="' + c.id + '"]')))).map(c => c.id || c.name || c.type);
    const boutons = visibles("button, a[href]").filter(b => !(b.textContent.trim() || b.getAttribute("aria-label") || b.getAttribute("title"))).length;
    return { imgs, champs, boutons, lang: document.documentElement.lang, titre: !!document.title, h1: document.querySelectorAll("h1").length };
  })()`);
  // contrastes (WCAG AA) : texte visible de l'onglet courant et de l'en-tête
  for (const o of ["voitures", "renting", "guide"]) {
    await P.js(`onglet("${o}"); window.scrollTo(0, 0); 1`); await dormir(200);
    const c = await P.js(`(() => {
      const rgb = s => { const m = (s.match(/[\\d.]+/g) || ["0", "0", "0", "0"]).map(Number); return s.startsWith("color(") ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : m; };
      const lum = ([r, g, b]) => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const fond = el => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if ((c[3] ?? 1) > 0.5) return c; } return rgb(getComputedStyle(document.body).backgroundColor); };
      const mauvais = []; let n = 0, min = 99;
      for (const el of document.querySelectorAll("body *")) {
        if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;
        const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight * 3) continue;
        const cs = getComputedStyle(el); if (cs.visibility === "hidden" || +cs.opacity < 0.5 || el.closest("[hidden], dialog:not([open]), [aria-hidden=true], :disabled")) continue;
        const c1 = rgb(cs.color), c2 = fond(el); const a = c1[3] ?? 1; const mix = c1.slice(0, 3).map((x, i) => x * a + c2[i] * (1 - a));
        const L1 = lum(mix), L2 = lum(c2), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        n++; min = Math.min(min, ratio);
        const grand = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
        if (ratio < (grand ? 3 : 4.5)) mauvais.push(el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : "") + " " + ratio.toFixed(2) + " « " + el.textContent.trim().slice(0, 30) + " »");
      }
      return { m: [...new Set(mauvais)].slice(0, 12), n, min: +min.toFixed(2) };
    })()`);
    (res.contraste ||= {})[o] = { n: c.n, min: c.min };
    verif(c.n > 20, `${nom} / ${o} : contrôle des contrastes inopérant (${c.n} éléments)`);
    verif(c.m.length === 0, `${nom} / ${o} : contraste insuffisant (WCAG AA) : ${c.m.join(" ; ")}`);
  }
  res.a11y = a11y;
  verif(a11y.imgs === 0, `${nom} : ${a11y.imgs} image(s) sans texte alternatif`);
  verif(a11y.champs.length === 0, `${nom} : champs sans étiquette : ${a11y.champs.join(", ")}`);
  verif(a11y.boutons === 0, `${nom} : ${a11y.boutons} bouton(s) ou lien(s) sans nom`);
  verif(a11y.lang === langue && a11y.titre && a11y.h1 === 1, `${nom} : langue, titre ou h1 incorrects`);
  // poids et vitesse (ressources locales)
  res.perf = await P.js(`(() => { const n = performance.getEntriesByType("navigation")[0]; const r = performance.getEntriesByType("resource").filter(x => x.name.startsWith(location.origin));
    return { ko: Math.round((n.transferSize + r.reduce((a, x) => a + (x.transferSize || x.encodedBodySize || 0), 0)) / 1024), dcl: Math.round(n.domContentLoadedEventEnd), charge: Math.round(n.loadEventEnd) }; })()`);
  verif(res.perf.ko < 6000, `${nom} : page trop lourde (${res.perf.ko} ko)`);
  if (langue === "nl") {
    const fr = await P.js(`(() => { const t = document.querySelector("main").innerText; return ["Rechercher un modèle", "Coût net/mois", "Masquer les offres expirées", "Votre profil fiscal", "Lieu de travail fixe", "Électrique", "Version de base", "(à partir de)", "Classe C électrique", "TVA non récupérable"].filter(x => t.includes(x)); })()`);
    verif(fr.length === 0, `${nom} : textes français restés sur la page néerlandaise : ${fr.join(" | ")}`);
  }
  res.erreurs = P.erreurs.filter(e => !/net::ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(e));
  verif(res.erreurs.length === 0, `${nom} : erreurs JavaScript : ${res.erreurs.join(" | ").slice(0, 400)}`);
  lignes.push(res); await P.fermer();
}

// pages fixes des modèles (sans JavaScript) et lien vers l'application
for (const [vue, dim] of Object.entries(VUES)) for (const chemin of ["modeles/", "modeles/volkswagen-id-polo.html", "nl/modellen/", "nl/modellen/tesla-model-y.html"]) {
  const nom = `page-${vue}-${chemin.replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`;
  const P = await ouvrir(nom, dim, BASE + chemin, null, "h1");
  const r = await P.js(`({ h1: document.querySelector("h1")?.textContent.trim(), lignes: document.querySelectorAll("table tr").length, liens: document.querySelectorAll(".liste-modeles a").length,
    deb: document.documentElement.scrollWidth - innerWidth, sansAlt: [...document.querySelectorAll("img")].filter(i => !i.hasAttribute("alt")).length,
    appli: document.querySelector('a.btn[href*="#modele="]')?.getAttribute("href") || null, lang: document.documentElement.lang })`);
  verif(r.h1, `${nom} : pas de titre h1`);
  verif(r.deb <= 1, `${nom} : débordement horizontal de ${r.deb} px`);
  verif(r.sansAlt === 0, `${nom} : image sans texte alternatif`);
  verif(r.lang === (chemin.startsWith("nl/") ? "nl" : "fr"), `${nom} : langue incorrecte`);
  if (chemin.endsWith("/")) verif(r.liens >= 100, `${nom} : index incomplet (${r.liens} modèles)`);
  else verif(r.lignes >= 2 && r.appli, `${nom} : tableau des prix ou lien vers l'application manquant`);
  if (vue === "mobile") await P.capture("page");
  lignes.push({ nom, ...r }); await P.fermer();
}
// lien « #modele= » : la fiche du modèle s'ouvre dans l'application
{
  const P = await ouvrir("lien-modele", VUES.ordinateur, BASE + "#modele=" + encodeURIComponent("Volkswagen|ID. Polo"));
  await dormir(300);
  const r = await P.js(`({ ouvert: document.querySelector("#dlg-modele").open, titre: document.querySelector("#dlg-contenu h2")?.textContent })`);
  verif(r.ouvert && r.titre === "ID. Polo", `lien #modele= : fiche non ouverte (${JSON.stringify(r)})`);
  lignes.push({ nom: "lien-modele", ...r }); await P.fermer();
}

// profil indépendant : bouton, coût net sur les cartes
{
  const P = await ouvrir("profil-independant", VUES.ordinateur, BASE, { profil: "independant", rev: 60000, pro: 70, assuj: true, comm: 7 });
  const r = await P.js(`({ bouton: document.querySelector("#profil-btn .profil-nom").textContent, nets: document.querySelectorAll("#grid-modeles .card .net").length, attr: document.documentElement.dataset.profil })`);
  verif(r.bouton === "Indépendant" && r.attr === "independant", `profil indépendant non appliqué (${JSON.stringify(r)})`);
  verif(r.nets > 20, `coût net absent des cartes en profil indépendant (${r.nets})`);
  await P.js(`document.querySelector("#profil-btn").click(); 1`); await dormir(300); await P.capture("dialogue");
  lignes.push({ nom: "profil-independant", ...r }); await P.fermer();
}

// hors ligne : le service worker garde la page et les données
{
  const P = await ouvrir("hors-ligne", VUES.mobile, BASE);
  const sw = await P.js(`navigator.serviceWorker ? Promise.race([navigator.serviceWorker.ready.then(r => !!r.active), new Promise(r => setTimeout(() => r(false), 6000))]) : false`).catch(() => false);
  let hl = { sw };
  if (verif(sw, "service worker non actif (fonctionnement hors ligne)")) {
    await dormir(1500);
    await cdp("Network.enable", {}, P.s); await cdp("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }, P.s);
    await cdp("Page.reload", {}, P.s);
    for (let i = 0; i < 60; i++) { await dormir(150); if (await P.js(`document.querySelectorAll("#grid-modeles .card").length`).catch(() => 0) > 0) break; }
    hl.cartes = await P.js(`document.querySelectorAll("#grid-modeles .card").length`).catch(() => 0);
    verif(hl.cartes > 100, `hors ligne : la page ne se recharge pas sans réseau (${hl.cartes} cartes)`);
  }
  lignes.push({ nom: "hors-ligne", ...hl }); await P.fermer();
}

ws.close(); await new Promise(r => { proc.once("exit", r); proc.kill(); }); serveur.close();
try { rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
const rapport = `# Tests dans le navigateur – ${new Date().toISOString().slice(0, 10)}\n\n` +
  (echecs.length ? `## ${echecs.length} échec(s)\n\n${echecs.map(e => `- ${e}`).join("\n")}\n\n` : "Tous les contrôles passent.\n\n") +
  `## Détail\n\n| Scénario | Résultats |\n|---|---|\n${lignes.map(l => `| ${l.nom} | ${JSON.stringify({ ...l, nom: undefined }).replace(/\|/g, "/")} |`).join("\n")}\n\nCaptures : output/captures/\n`;
writeFileSync(join(SORTIE, "navigateur.md"), rapport);
console.log(rapport);
process.exit(echecs.length ? 1 : 0);

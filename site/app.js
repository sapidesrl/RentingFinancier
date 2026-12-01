/* Comparatif voitures électriques – renting financier Belgique. Aucune dépendance. */
"use strict";

const TVA = 1.21;
const COUT_SOC = 1.105; // HTVA + 50 % de TVA non récupérable
const AUJ = new Date().toISOString().slice(0, 10);
const LANG = document.documentElement.lang === "nl" ? "nl" : "fr";
const LOC = LANG === "nl" ? "nl-BE" : "fr-BE";
const S = { versions: [], offres: [], bornes: [], historique: {}, meta: {}, cmp: new Set(), entretien: [], organismes: [], fiscalite: {}, tco: [] };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = (v, d = 0) => v == null || isNaN(v) ? "—" : new Intl.NumberFormat(LOC, { style: "currency", currency: "EUR", maximumFractionDigits: d, minimumFractionDigits: d }).format(v);
const nb = (v, d = 0) => v == null || isNaN(v) ? "—" : new Intl.NumberFormat(LOC, { maximumFractionDigits: d }).format(v);
const dateFr = iso => iso ? iso.split("-").reverse().join("/") : "";
const lien = (url, txt = "lien") => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(txt)}</a>` : "";
const SILHOUETTE = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80"><path fill="#8a96a8" d="M20 55c0-6 3-9 9-10l22-4 22-15c4-3 9-4 14-4h38c6 0 11 2 15 6l15 13 20 3c7 1 11 5 11 11v6c0 3-2 5-5 5h-9a15 15 0 0 0-30 0H76a15 15 0 0 0-30 0H25c-3 0-5-2-5-5z"/><circle cx="61" cy="64" r="10" fill="#8a96a8"/><circle cx="153" cy="64" r="10" fill="#8a96a8"/></svg>');
const img = (url, alt, cls = "") => url
  ? `<img src="${esc(url)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" class="${cls}" onerror="this.onerror=null;this.src='${SILHOUETTE}';this.classList.add('silhouette')">`
  : `<img src="${SILHOUETTE}" alt="" class="silhouette ${cls}">`;
const TRANS = { FWD: "Traction (roues avant)", RWD: "Propulsion (roues arrière)", AWD: "4 roues motrices" };
const TRANS_COURT = { FWD: "Traction", RWD: "Propulsion", AWD: "4 roues motrices" };
const trans = (c, court = false) => c ? `<span title="${esc(TRANS[c] || c)} (${esc(c)})">${esc((court ? TRANS_COURT : TRANS)[c] || c)}</span>` : "—";
const TYPES = { renting_financier: "Renting financier", leasing_operationnel: "Leasing opérationnel", leasing_financier: "Leasing financier", credit: "Crédit" };
const SRC = { liste_pdf: "Liste de prix PDF", configurateur: "Configurateur", page_modele: "Page modèle", page_offre: "Page d'offre", classeur: "Classeur (liste de prix BE)" };

/* ---------------- Traduction (page /nl/) ---------------- */
// Textes libres des données (remarques, conditions…) : traduits par le dictionnaire data/traductions_nl.json.
// Seuls les champs d'affichage sont traduits (champs_donnees) : les clés (modèle, fournisseur, produit…) restent intactes.
let DON = null;
function traduireDonnees() {
  if (!DON) return;
  const t = (x, champs) => { for (const c of champs) { const v = x?.[c]; if (typeof v === "string" && DON.textes[v.trim()] != null) x[c] = DON.textes[v.trim()]; } };
  for (const [jeu, champs] of Object.entries(DON.champs)) {
    const d = jeu === "fiscalite" ? Object.values(S.fiscalite || {}) : S[jeu];
    (Array.isArray(d) ? d : []).forEach(x => t(x, champs));
  }
}
async function initI18n() {
  if (LANG !== "nl") return;
  let D; try { D = await fetch("data/i18n_nl.json", { cache: "no-cache" }).then(r => r.json()); } catch { return; }
  const T = D.textes || {}, regles = (D.regles || []).map(([a, b]) => [new RegExp(a, "g"), b]);
  DON = { textes: D.donnees || {}, champs: D.champs_donnees || {} };
  const tr = s => {
    const t = s.replace(/\s+/g, " ").trim(); if (!t || !/[A-Za-zÀ-ÿ]{2}/.test(t)) return s;
    if (T[t] != null) return s.replace(s.trim(), T[t]);
    let r = s; for (const [re, b] of regles) r = r.replace(re, b); return r;
  };
  const SAUTER = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE"]);
  const walk = root => {
    if (root.nodeType === 3) { const v = tr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1 || SAUTER.has(root.tagName) || root.closest?.(".notr")) return;
    for (const a of ["placeholder", "title", "aria-label"]) { const v = root.getAttribute?.(a); if (v) { const w = tr(v); if (w !== v) root.setAttribute(a, w); } }
    for (const c of [...root.childNodes]) walk(c);
  };
  walk(document.body);
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === "attributes") { const v = m.target.getAttribute(m.attributeName); if (v) { const w = tr(v); if (w !== v) m.target.setAttribute(m.attributeName, w); } }
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["title", "placeholder", "aria-label"] });
  const lien = $("#lang-switch"); if (lien) lien.addEventListener("click", e => { e.preventDefault(); location.href = lien.href + location.hash; });
  // <base href="../"> : les ancres internes restent sur la page néerlandaise
  document.addEventListener("click", e => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    e.preventDefault(); const id = a.getAttribute("href").slice(1);
    if (["guide", "voitures", "occasions", "renting", "tco", "bornes", "infos"].includes(id)) onglet(id); else document.getElementById(id)?.scrollIntoView();
  });
}
document.addEventListener("click", e => { const a = e.target.closest?.("#lang-switch"); if (a && LANG === "fr") { e.preventDefault(); location.href = a.href + location.hash; } });

/* ---------------- Chargement ---------------- */
async function charger() {
  await initI18n();
  const get = n => fetch(`data/${n}.json`, { cache: "no-cache" }).then(r => r.json());
  [S.versions, S.offres, S.bornes, S.historique, S.meta] = await Promise.all(["versions", "offres", "bornes", "historique", "meta"].map(get));
  [S.entretien, S.organismes, S.fiscalite, S.tco, S.regions] = await Promise.all(["entretien", "organismes", "fiscalite", "tco", "regions"].map(n => get(n).catch(() => n === "fiscalite" ? {} : [])));
  S.occasions = await get("occasions").catch(() => []);
  if (LANG === "nl") traduireDonnees();
  S.evolution = await get("evolution").catch(() => ({ modeles: {}, changements: { liste: [] }, releves: [] }));
  try { S.suivis = JSON.parse(localStorage.getItem("suivis") || "{}"); } catch { S.suivis = {}; }
  const dates = S.meta.dates_tarif || [];
  $("#meta").textContent = `${S.meta.nb_versions} versions · ${S.meta.nb_offres} offres de loyer · ${S.meta.nb_bornes} offres de bornes · tarifs du ${dateFr(dates[0])} au ${dateFr(dates[dates.length - 1])} · données générées le ${dateFr(S.meta.genere_le)}`;
  try { S.cmp = new Set(JSON.parse(localStorage.getItem("cmp") || "[]")); } catch { S.cmp = new Set(); }
  initProfil(); initVoitures(); rendreFraicheur(); rendreRelecture(); rendreSuivis(); rendreNouveautes(); initRenting(); initOccasions(); initSimulateur(); initBornes(); initTco(); initDemande(); initReponse(); initPartage(); remplirGuide(); majComparateur(); restaurerPartage();
  if (LANG === "nl" && $("#d-lang")) $("#d-lang").value = "nl";
  if ($("#meta-pied")) $("#meta-pied").textContent = $("#meta").textContent;
  initUX();
  { const m = HASH_INITIAL.match(/^#modele=(.+)$/); if (m) ouvrirModele(decodeURIComponent(m[1])); } // lien depuis une page de modèle
  if (typeof navigator !== "undefined" && navigator.serviceWorker && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
}

/* ---------------- Onglets ---------------- */
const POS_ONGLET = {}; // position de lecture de chaque onglet
function onglet(id) {
  if (id === "occasions") chargerOccasionsStock();
  const avant = $(".tab:not([hidden])")?.id.slice(4);
  if (avant && avant !== id) POS_ONGLET[avant] = scrollY;
  $$(".tabs button").forEach(b => { const on = b.dataset.tab === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
  $$(".tab").forEach(s => s.hidden = s.id !== `tab-${id}`);
  history.replaceState(null, "", `${location.pathname}#${id}`);
  const b = $(`.tabs button[data-tab="${id}"]`), nav = $(".tabs");
  if (b && nav && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  if (avant && avant !== id) window.scrollTo(0, POS_ONGLET[id] || 0);
}
$$(".tabs button").forEach(b => b.addEventListener("click", () => onglet(b.dataset.tab)));
$(".tabs")?.addEventListener("keydown", e => { // flèches gauche/droite entre les onglets
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  const bs = $$(".tabs button"), i = bs.indexOf(document.activeElement); if (i < 0) return;
  const j = e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length;
  e.preventDefault(); bs[j].focus(); onglet(bs[j].dataset.tab);
});

/* ---------------- Voitures ---------------- */
function modeles() {
  const m = new Map();
  for (const v of S.versions) {
    const k = `${v.marque}|${v.modele}`;
    if (!m.has(k)) m.set(k, { cle: k, marque: v.marque, modele: v.modele, versions: [], url_page: v.url_page, url_image: v.url_image });
    m.get(k).versions.push(v);
  }
  for (const x of m.values()) {
    const prix = x.versions.map(v => v.prix_tvac).filter(Boolean);
    x.min = Math.min(...prix); x.max = Math.max(...prix);
    x.batt = Math.max(0, ...x.versions.map(v => v.batterie_kwh || 0));
    x.auto = Math.max(0, ...x.versions.map(v => v.autonomie_max_km || 0));
    x.trans = ["FWD", "RWD", "AWD"].filter(t => x.versions.some(v => v.transmission === t));
    x.offres = S.offres.filter(o => o.marque === x.marque && o.modele === x.modele);
  }
  return [...m.values()];
}

function initVoitures() {
  const marques = [...new Set(S.versions.map(v => v.marque))].sort();
  for (const sel of ["#f-marque", "#o-marque"]) $(sel).insertAdjacentHTML("beforeend", marques.map(m => `<option>${esc(m)}</option>`).join(""));
  $$("#tab-voitures .filters input, #tab-voitures .filters select").forEach(e => e.addEventListener("input", rendreVoitures));
  rendreVoitures();
}

function filtreVersion(v) {
  const t = $("#f-texte").value.trim().toLowerCase();
  const pm = +$("#f-prix").value || 0, bm = +$("#f-batt").value || 0, am = +$("#f-auto").value || 0;
  if ($("#f-marque").value && v.marque !== $("#f-marque").value) return false;
  if ($("#f-trans").value && v.transmission !== $("#f-trans").value) return false;
  if (pm && !(v.prix_tvac <= pm)) return false;
  if (bm && !((v.batterie_kwh || 0) >= bm)) return false;
  if (am && !((v.autonomie_max_km || 0) >= am)) return false;
  if (t && !`${v.marque} ${v.modele} ${v.motorisation} ${v.finition}`.toLowerCase().includes(t)) return false;
  return true;
}

function rendreVoitures() {
  let liste = modeles().map(m => ({ ...m, vis: m.versions.filter(filtreVersion) })).filter(m => m.vis.length);
  if ($("#f-avec-offre").checked) liste = liste.filter(m => m.offres.length);
  if ($("#f-occasion")?.checked) liste = liste.filter(m => occasionMarque(m.marque)?.renting_financier_occasion === "oui");
  liste.forEach(m => { m.vmin = Math.min(...m.vis.map(v => v.prix_tvac || Infinity)); m.vauto = Math.max(0, ...m.vis.map(v => v.autonomie_max_km || 0));
    const nets = m.offres.filter(o => !(o.fin_validite && o.fin_validite < AUJ)).map(o => netOffre(o)).filter(Boolean); m.vnet = nets.length ? Math.min(...nets.map(x => x.net)) : null; });
  const tri = $("#f-tri").value;
  liste.sort((a, b) => tri === "prix-desc" ? b.vmin - a.vmin : tri === "marque" ? a.cle.localeCompare(b.cle) : tri === "batt" ? b.batt - a.batt : tri === "auto" ? b.vauto - a.vauto : tri === "net" ? (a.vnet ?? Infinity) - (b.vnet ?? Infinity) || a.vmin - b.vmin : a.vmin - b.vmin);
  $("#grid-modeles").innerHTML = liste.map(m => {
    const rf = m.offres.filter(o => o.type_contrat === "renting_financier" && o.loyer_htva);
    const minRf = rf.length ? Math.min(...rf.map(o => o.loyer_htva)) : null;
    return `<article class="card" data-cle="${esc(m.cle)}" tabindex="0">
      <div class="img">${img(m.url_image, `${m.marque} ${m.modele}`)}</div>
      <div class="body">
        <span class="marque">${esc(m.marque)}${S.suivis && S.suivis[m.cle] ? ' <span class="suivi" title="Modèle suivi">★</span>' : ""}</span>
        <span class="nom">${esc(m.modele)}</span>
        <span class="prix">dès <b>${eur(m.vmin)}</b> TVAC</span>
        <span class="meta">${eur(m.vmin / TVA)} HTVA</span>
        <span class="meta">coût société ${eur(m.vmin / TVA * COUT_SOC)}</span>
        <ul class="specs">
          <li>${m.vis.length} version(s)</li>
          ${m.trans.length ? `<li>${m.trans.map(t => trans(t, true)).join(" / ")}</li>` : ""}
          ${m.batt ? `<li title="Batterie">${m.vis.length > 1 ? "jusqu'à " : ""}${nb(m.batt, 1)} kWh</li>` : ""}
          <li title="Autonomie WLTP"${m.vauto ? "" : ' class="vide"'}>${m.vauto ? `jusqu'à ${nb(m.vauto)} km WLTP` : "Autonomie WLTP : non relevée"}</li>
        </ul>
        ${occasionMarque(m.marque)?.renting_financier_occasion === "oui" ? `<span class="badge occ" title="${esc(occasionMarque(m.marque).programme)} : renting financier possible sur occasion">Occasion en renting possible</span>` : ""}
        <span class="pied">${minRf ? `<span class="badge ok">Renting dès ${eur(minRf)}/mois HTVA</span>` : m.offres.length ? `<span class="badge">${m.offres.length} offre(s) de loyer</span>` : ""}${m.vnet != null ? `<span class="net" title="${esc(titreNet())}">≈ <b>${eur(m.vnet)}</b>/mois net (<span>${PROFIL_NOM[PROFIL.profil]}</span>)</span>` : ""}</span>
      </div></article>`;
  }).join("") || `<p>Aucun modèle ne correspond aux filtres.</p>`;
  if ($("#res-voitures")) $("#res-voitures").textContent = UX.res(liste.length, liste.reduce((a, m) => a + m.vis.length, 0));
  $$("#grid-modeles .card").forEach(c => {
    c.addEventListener("click", () => ouvrirModele(c.dataset.cle));
    c.addEventListener("keydown", e => e.key === "Enter" && ouvrirModele(c.dataset.cle));
  });
}

function autonomie(v) {
  if (!v.autonomie_max_km) return `<span class="small" title="Pas encore relevée sur le site officiel belge">—</span>`;
  const t = v.autonomie_min_km && v.autonomie_min_km !== v.autonomie_max_km ? `${nb(v.autonomie_min_km)}–${nb(v.autonomie_max_km)} km` : `${nb(v.autonomie_max_km)} km`;
  return v.url_carac ? `<a href="${esc(v.url_carac)}" target="_blank" rel="noopener" title="Source officielle de l'autonomie">${t}</a>` : t;
}

function tendance(v) {
  const h = S.historique[`${v.marque}|${v.modele}|${v.motorisation}|${v.finition}`];
  if (!h || h.length < 2) return "";
  const [, a] = h[h.length - 2], [, b] = h[h.length - 1];
  if (a == null || b == null || a === b) return `<span class="small">= depuis ${dateFr(h[h.length - 2][0])}</span>`;
  const d = b - a;
  return `<span class="${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"} ${eur(Math.abs(d))}</span>`;
}

const slugModele = (marque, modele) => `${marque} ${modele}`.normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function ouvrirModele(cle) {
  const m = modeles().find(x => x.cle === cle);
  if (!m) return;
  const vs = [...m.versions].sort((a, b) => (a.prix_tvac || 0) - (b.prix_tvac || 0));
  const offres = m.offres.sort((a, b) => (a.loyer_htva || 0) - (b.loyer_htva || 0));
  $("#dlg-contenu").innerHTML = `
    <div class="dlg-head">
      <div>${img(m.url_image, `${m.marque} ${m.modele}`)}</div>
      <div>
        <div class="small">${esc(m.marque)}</div>
        <h2 style="margin:2px 0 6px">${esc(m.modele)}</h2>
        <p>De <b>${eur(m.min)}</b> à <b>${eur(m.max)}</b> TVAC · ${vs.length} version(s)</p>
        <p>${m.url_page ? `Page de référence : ${lien(m.url_page, m.url_page.replace(/^https?:\/\//, "").slice(0, 70))}` : ""}</p>
        <p class="small"><a href="${LANG === "nl" ? "nl/modellen" : "modeles"}/${slugModele(m.marque, m.modele)}.html">Page à partager de ce modèle (prix et offres)</a></p>
        <p><button class="btn small ${S.suivis[cle] ? "" : "ghost"}" data-suivre="${esc(cle)}">${S.suivis[cle] ? "★ Modèle suivi" : "☆ Suivre ce modèle"}</button> <span class="small">Vous verrez ses changements de prix et d'offres à votre prochaine visite.</span></p>
      </div>
    </div>
    <div class="table-wrap"><table class="data">
      <tr><th></th><th>Motorisation</th><th>Finition</th><th>Transmission</th><th class="n">Batterie</th><th class="n">Autonomie WLTP</th><th class="n">Prix TVAC</th><th class="n">HTVA</th><th class="n">Coût société</th><th>Tarif</th><th>Source</th><th>Évol.</th></tr>
      ${vs.map(v => `<tr>
        <td><button class="btn small ${S.cmp.has(v.id) ? "ghost" : ""}" data-cmp="${v.id}">${S.cmp.has(v.id) ? "✓ Comparé" : "+ Comparer"}</button>${v.prix_htva ? ` <button class="btn small ghost" data-devis="${v.id}" title="Rédiger une demande de devis">✉ Devis</button>` : ""}</td>
        <td>${esc(v.motorisation)}${v.ligne ? "" : ' <span class="badge warn" title="Version absente du classeur">nouveau</span>'}</td>
        <td>${esc(v.finition)}</td><td>${trans(v.transmission)}</td>
        <td class="n">${v.batterie_kwh ? nb(v.batterie_kwh, 1) + " kWh" : "—"}</td>
        <td class="n">${autonomie(v)}</td>
        <td class="n"><b>${eur(v.prix_tvac)}</b></td><td class="n">${eur(v.prix_htva)}</td><td class="n">${eur(v.prix_htva * COUT_SOC)}</td>
        <td class="small">${dateFr(v.date_tarif)}</td>
        <td class="small">${lien(v.url_source, SRC[v.type_source] || v.type_source)}<br>${info(v.remarque)}</td>
        <td>${tendance(v)}</td></tr>`).join("")}
    </table></div>
    <h2>Évolution</h2>${evolutionModele(cle)}
    ${offres.length ? `<h2>Offres de loyer publiées</h2>${tableOffres(offres)}` : `<p class="hint">Aucune offre de loyer publiée relevée pour ce modèle.</p>`}
    ${blocOccasion(m.marque)}
    <h2>Formules d'entretien (5 000 à 25 000 km/an)</h2>${tableEntretien(formulesPour(m.marque, m.modele), true)}
    <p><button class="btn small" data-tco="${esc(cle)}">Calculer le TCO de ce modèle</button></p>`;
  $$("#dlg-contenu [data-suivre]").forEach(b => b.addEventListener("click", () => { basculerSuivi(cle); ouvrirModele(cle); }));
  $$("#dlg-contenu [data-tco]").forEach(b => b.addEventListener("click", () => { $("#dlg-modele").close(); ouvrirTco(vs[0].id); }));
  $$("#dlg-contenu [data-devis]").forEach(b => b.addEventListener("click", () => { $("#dlg-modele").close(); ouvrirDemande({ version: +b.dataset.devis }); }));
  $$("#dlg-contenu [data-cmp]").forEach(b => b.addEventListener("click", () => { basculerCmp(+b.dataset.cmp); ouvrirModele(cle); }));
  brancherSimuler($("#dlg-contenu"));
  const d = $("#dlg-modele"); if (!d.open) d.showModal();
}

/* ---------------- Évolution, suivi des modèles, nouveautés ---------------- */
function courbe(points, fmt, titre) {
  const W = 330, H = 130, g = 36, d = 10, b = 22;
  const xs = points.map(p => Date.parse(p[0])), ys = points.map(p => p[1]);
  let y0 = Math.min(...ys), y1 = Math.max(...ys); if (y0 === y1) { y0 *= 0.95; y1 *= 1.05; }
  const pad = (y1 - y0) * 0.15; y0 -= pad; y1 += pad;
  const X = t => g + (xs.length > 1 ? (t - xs[0]) / (xs[xs.length - 1] - xs[0]) : 0.5) * (W - g - d);
  const Y = v => d + (1 - (v - y0) / (y1 - y0)) * (H - d - b);
  const grille = [y0 + (y1 - y0) * 0.2, y0 + (y1 - y0) * 0.8].map(v => `<line x1="${g}" x2="${W - d}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${g - 4}" y="${Y(v) + 3}" class="ax" text-anchor="end">${esc(fmt(v).replace(/\s?€/, ""))}</text>`).join("");
  const ligne = points.map((p, i) => `${X(xs[i])},${Y(p[1])}`).join(" ");
  const pts = points.map((p, i) => `<g class="pt"><circle cx="${X(xs[i])}" cy="${Y(p[1])}" r="4" class="mk"/><circle cx="${X(xs[i])}" cy="${Y(p[1])}" r="12" class="hit"><title>${dateFr(p[0])} : ${fmt(p[1])}</title></circle></g>`).join("");
  const dates = [points[0], points[points.length - 1]].map((p, i) => `<text x="${X(Date.parse(p[0]))}" y="${H - 6}" class="ax" text-anchor="${i ? "end" : "start"}">${dateFr(p[0])}</text>`).join("");
  const der = points[points.length - 1];
  return `<figure class="courbe"><figcaption>${esc(titre)} : <b>${esc(fmt(der[1]))}</b> au ${dateFr(der[0])}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titre)}">${grille}<polyline points="${ligne}" class="ln"/>${pts}${dates}</svg>
    <details><summary class="small">Valeurs</summary><table class="data">${points.map(p => `<tr><td>${dateFr(p[0])}</td><td class="n">${fmt(p[1])}</td></tr>`).join("")}</table></details></figure>`;
}
function evolutionModele(cle) {
  const e = (S.evolution.modeles || {})[cle], nr = (S.evolution.releves || []).length;
  if (!e || (e.prix.length < 2 && e.loyer.length < 2))
    return `<p class="hint">Un seul relevé pour l'instant (${dateFr((S.evolution.releves || [])[nr - 1])}). Les courbes du prix d'entrée et du loyer le plus bas apparaîtront après la prochaine mise à jour mensuelle.</p>`;
  return `<div class="courbes">${e.prix.length >= 2 ? courbe(e.prix, v => eur(v), "Prix d'entrée TVAC") : ""}${e.loyer.length >= 2 ? courbe(e.loyer, v => eur(v), "Renting financier le moins cher (HTVA/mois)") : ""}</div>`;
}
function etatModele(cle) {
  const [ma, mo] = cle.split("|");
  const prix = S.versions.filter(v => v.marque === ma && v.modele === mo).map(v => v.prix_tvac).filter(Boolean);
  const loy = S.offres.filter(o => o.marque === ma && o.modele === mo && o.type_contrat === "renting_financier" && o.loyer_htva).map(o => o.loyer_htva);
  return { prix: prix.length ? Math.min(...prix) : null, loyer: loy.length ? Math.min(...loy) : null, nbv: prix.length, date: AUJ };
}
function basculerSuivi(cle) {
  if (S.suivis[cle]) delete S.suivis[cle]; else S.suivis[cle] = etatModele(cle);
  localStorage.setItem("suivis", JSON.stringify(S.suivis));
  rendreSuivis(); rendreVoitures();
}
function rendreSuivis() {
  const box = $("#suivis-banner"); if (!box) return;
  const cles = Object.keys(S.suivis || {});
  if (!cles.length) { box.innerHTML = ""; return; }
  const diff = (a, b) => a == null || b == null || a === b ? "" : `<span class="${b > a ? "up" : "down"}">${b > a ? "▲" : "▼"} ${eur(Math.abs(b - a))}</span>`;
  const lignes = cles.map(cle => {
    const ref = S.suivis[cle], now = etatModele(cle), [ma, mo] = cle.split("|");
    const ch = [ref.prix !== now.prix ? `prix d'entrée ${eur(ref.prix)} → <b>${eur(now.prix)}</b> ${diff(ref.prix, now.prix)}` : "",
      ref.loyer !== now.loyer ? `renting ${ref.loyer ? eur(ref.loyer) : "aucune offre"} → <b>${now.loyer ? eur(now.loyer) : "aucune offre"}</b> ${diff(ref.loyer, now.loyer)}` : "",
      ref.nbv !== now.nbv ? `${now.nbv - ref.nbv > 0 ? "+" : ""}${now.nbv - ref.nbv} version(s)` : ""].filter(Boolean);
    return { cle, html: `<li><a href="#" data-ouvrir="${esc(cle)}">${esc(ma)} ${esc(mo)}</a> : ${ch.length ? ch.join(" · ") : `<span class="small">pas de changement depuis le ${dateFr(ref.date)}</span>`}</li>`, change: ch.length > 0 };
  });
  const n = lignes.filter(l => l.change).length;
  box.innerHTML = `<div class="suivis ${n ? "alerte" : ""}"><b>★ Modèles suivis</b> ${n ? `<span class="badge relance">${n} changement(s)</span>` : ""}<ul>${lignes.map(l => l.html).join("")}</ul>
    ${n ? `<button class="btn small ghost" id="suivis-vu">Marquer comme vu</button>` : ""}</div>`;
  $$("#suivis-banner [data-ouvrir]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); ouvrirModele(a.dataset.ouvrir); }));
  $("#suivis-vu")?.addEventListener("click", () => { cles.forEach(c => S.suivis[c] = etatModele(c)); localStorage.setItem("suivis", JSON.stringify(S.suivis)); rendreSuivis(); });
}
function rendreNouveautes() {
  const box = $("#nouveautes"); if (!box) return;
  const ch = S.evolution.changements || { liste: [] }, L = ch.liste || [];
  const LIB = { prix: "Prix modifiés", nouvelle_version: "Nouvelles versions", version_retiree: "Versions retirées", nouvelle_offre: "Nouvelles offres de loyer", loyer: "Loyers modifiés" };
  const flux = `<a href="flux.xml" target="_blank" rel="noopener">flux Atom</a>`;
  if (!ch.de) { box.innerHTML = `<summary>Nouveautés : premier relevé le ${dateFr(ch.a)} ; les changements apparaîtront après la prochaine mise à jour mensuelle (abonnez-vous au ${flux} pour être averti).</summary>`; return; }
  const groupes = Object.keys(LIB).map(t => [t, L.filter(c => c.type === t)]).filter(([, l]) => l.length);
  box.innerHTML = `<summary><b>Nouveautés du relevé du ${dateFr(ch.a)}</b> (par rapport au ${dateFr(ch.de)}) : ${L.length} changement(s) · ${flux}</summary>` +
    (groupes.map(([t, l]) => `<h4>${LIB[t]} (${l.length})</h4><ul>${l.slice(0, 60).map(c => `<li><a href="#" data-ouvrir="${esc(c.marque + "|" + c.modele)}">${esc(c.marque)} ${esc(c.modele)}</a> – ${esc(c.detail)} : ${c.avant != null && c.apres != null ? `${eur(c.avant)} → <b>${eur(c.apres)}</b>` : eur(c.apres ?? c.avant)}</li>`).join("")}${l.length > 60 ? `<li class="small">… et ${l.length - 60} autre(s)</li>` : ""}</ul>`).join("") || "<p>Aucun changement.</p>");
  $$("#nouveautes [data-ouvrir]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); if (modeles().some(m => m.cle === a.dataset.ouvrir)) ouvrirModele(a.dataset.ouvrir); }));
}

/* ---------------- Occasions (renting financier sur véhicules d'occasion) ---------------- */
const OCC_LIB = { oui: "Oui", non: "Non", non_indique: "Non indiqué", leasing_financier: "Leasing financier seulement" };
const OCC_CLS = { oui: "ok", non: "bad", non_indique: "", leasing_financier: "warn" };
const occasionMarque = marque => (S.occasions || []).find(o => o.type_acteur === "marque" && o.acteur.split("|").includes(marque));
const occBadge = v => `<span class="badge ${OCC_CLS[v] || ""}">${OCC_LIB[v] || esc(v || "—")}</span>`;
function blocOccasion(marque) {
  const o = occasionMarque(marque);
  if (!o) return "";
  return `<h2>Occasion</h2><p>${esc(o.programme)} · renting financier sur occasion : ${occBadge(o.renting_financier_occasion)}${o.organisme ? ` (${esc(o.organisme)})` : ""}
    ${o.url_stock ? ` · ${lien(o.url_stock, "voir le stock électrique d'occasion")}` : ""}</p>
    ${o.conditions ? `<p class="small">Conditions publiées : ${esc(o.conditions)}</p>` : ""}
    <p class="small">${o.citation ? `« ${esc(o.citation)} » – ` : ""}${lien(o.url_source, "source")}, relevé le ${dateFr(o.date_releve)}${o.remarque ? ` · ${esc(o.remarque)}` : ""}</p>`;
}
function rendreOccasions() {
  const oui = $("#oc-oui")?.checked;
  const L = (S.occasions || []).filter(o => !oui || o.renting_financier_occasion === "oui")
    .sort((a, b) => (a.type_acteur === b.type_acteur ? 0 : a.type_acteur === "marque" ? -1 : 1) || (a.renting_financier_occasion === "oui" ? 0 : 1) - (b.renting_financier_occasion === "oui" ? 0 : 1) || a.acteur.localeCompare(b.acteur));
  $("#t-occasions").innerHTML = L.length ? `<tr><th>Marque / organisme</th><th>Programme d'occasion</th><th>Renting ou leasing financier sur occasion</th><th>Leasing opérationnel sur occasion</th><th>Conditions publiées</th><th>Garanties</th><th>Stock</th><th>Source</th></tr>` +
    L.map(o => `<tr><td><b>${esc(o.acteur.split("|").join(", "))}</b><br><span class="small">${o.type_acteur === "marque" ? "marque" : "société de leasing / banque"}</span></td>
      <td>${esc(o.programme)}${o.organisme ? `<br><span class="small">${esc(o.organisme)}</span>` : ""}</td>
      <td>${occBadge(o.renting_financier_occasion)}${o.citation ? `<br><span class="small">« ${esc(o.citation)} »</span>` : ""}</td>
      <td>${occBadge(o.leasing_operationnel_occasion)}</td>
      <td class="small">${esc(o.conditions || "—")}${o.mensualite_affichee === "oui" ? "<br>mensualités affichées sur le stock" : ""}</td>
      <td class="small">${esc(o.garanties || "—")}</td>
      <td class="small">${o.url_stock ? lien(o.url_stock, o.stock_ev ? `${o.stock_ev} électriques` : "stock en ligne") : "—"}</td>
      <td class="small">${lien(o.url_source, "source")}<br>${dateFr(o.date_releve)}${o.remarque ? `<br>${info(o.remarque)}` : ""}</td></tr>`).join("")
    : `<tr><td>Aucun programme relevé.</td></tr>`;
}
function initOccasions() {
  if (!$("#t-occasions")) return;
  $("#oc-oui")?.addEventListener("input", rendreOccasions);
  rendreOccasions();
}

/* ---------------- Onglet Occasions : annonces des programmes officiels ---------------- */
let OCC_STOCK = null, OCC_LIMITE = 150;
async function chargerOccasionsStock() {
  if (OCC_STOCK) return;
  OCC_STOCK = [];
  try { OCC_STOCK = await fetch("data/occasions_stock.json", { cache: "no-cache" }).then(r => r.json()); } catch { OCC_STOCK = []; }
  const uniq = k => [...new Set(OCC_STOCK.map(v => v[k]).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b)));
  $("#oc-marque").insertAdjacentHTML("beforeend", uniq("marque").map(m => `<option>${esc(m)}</option>`).join(""));
  $("#oc-programme").insertAdjacentHTML("beforeend", uniq("programme").map(m => `<option>${esc(m)}</option>`).join(""));
  const dates = uniq("date_releve");
  $("#oc-date").textContent = dates.length ? dates.map(dateFr).join(", ") : "—";
  $$("#tab-occasions .filters input, #tab-occasions .filters select").forEach(e => e.addEventListener("input", () => { OCC_LIMITE = 150; rendreOccasionsStock(); }));
  $("#oc-plus").addEventListener("click", () => { OCC_LIMITE += 300; rendreOccasionsStock(); });
  rendreOccasionsStock();
}
const FIN_LIB = { oui: ["ok", "Renting financier possible"], programme: ["warn", "Renting financier (à confirmer)"], non: ["", "Hors conditions du renting du programme"],
  leasing_financier: ["warn", "Leasing financier"], operationnel: ["", "Location (leasing opérationnel)"], aucun: ["", "Vente"] };
const finOk = (v, f) => !f || (f === "renting" ? ["oui", "programme"].includes(v.renting) : f === "renting-ok" ? v.renting === "oui" : f === "aucun" ? ["aucun", "non"].includes(v.renting) : v.renting === f);
function rendreOccasionsStock() {
  if (!OCC_STOCK) return;
  const t = $("#oc-texte").value.trim().toLowerCase(), ma = $("#oc-marque").value, pr = $("#oc-programme").value;
  const px = +$("#oc-prix").value || 0, km = +$("#oc-km").value || 0, an = +$("#oc-annee").value || 0;
  const L = OCC_STOCK.filter(v => (!ma || v.marque === ma) && (!pr || v.programme === pr) && (!px || (v.prix_tvac || Infinity) <= px)
    && (!km || (v.km ?? Infinity) <= km) && (!an || +String(v.immatriculation).slice(0, 4) >= an)
    && (!$("#oc-vendeur").value || (v.type_vendeur || "marque") === $("#oc-vendeur").value)
    && finOk(v, $("#oc-fin").value) && (!$("#oc-tva").checked || v.tva === "récupérable")
    && (!t || `${v.marque} ${v.modele} ${v.version} ${v.vendeur} ${v.ville}`.toLowerCase().includes(t)));
  const tri = $("#oc-tri").value;
  L.sort((a, b) => tri === "prix-desc" ? (b.prix_tvac || 0) - (a.prix_tvac || 0) : tri === "km" ? (a.km ?? Infinity) - (b.km ?? Infinity)
    : tri === "recent" ? String(b.immatriculation).localeCompare(String(a.immatriculation)) : (a.prix_tvac || Infinity) - (b.prix_tvac || Infinity));
  $("#oc-res").textContent = `${L.length} voiture(s) sur ${OCC_STOCK.length}`;
  const immat = v => /^\d{4}-\d\d$/.test(v.immatriculation || "") ? `${v.immatriculation.slice(5)}/${v.immatriculation.slice(0, 4)}` : (v.immatriculation || "—");
  $("#t-occ-stock").innerHTML = L.length ? `<tr><th>Voiture</th><th>Programme</th><th class="n">1re immat.</th><th class="n">Km</th><th class="n">Prix TVAC</th><th class="n">HTVA</th><th>TVA</th><th>Financement</th><th>Vendeur</th></tr>` +
    L.slice(0, OCC_LIMITE).map(v => `<tr><td><a href="${esc(v.url)}" target="_blank" rel="noopener"><b>${esc(v.marque)} ${esc(v.modele)}</b></a><br><span class="small">${esc(v.version)}${v.kw ? ` · ${nb(v.kw)} kW` : ""}${v.etat_batterie ? ` · ${esc(v.etat_batterie)}` : ""}</span></td>
      <td class="small">${esc(v.programme)}${v.garantie_mois ? `<br>garantie ${nb(v.garantie_mois)} mois` : ""}</td>
      <td class="n">${immat(v)}</td><td class="n">${v.km != null ? nb(v.km) : "—"}</td>
      <td class="n"><b>${eur(v.prix_tvac)}</b></td><td class="n">${v.prix_htva ? eur(v.prix_htva) : "—"}</td>
      <td class="small">${esc(v.tva || "—")}</td>
      <td><span class="badge ${(FIN_LIB[v.renting] || ["", ""])[0]}" title="${esc(v.renting_motif || "")}">${esc((FIN_LIB[v.renting] || ["", v.renting || "—"])[1])}</span>${v.loyer_mois ? `<br><b>${eur(v.loyer_mois)}</b>/mois HTVA${v.loyer_info ? `<br><span class="small">${esc(v.loyer_info)}</span>` : ""}` : ""}</td>
      <td class="small">${esc(v.vendeur || "")}${v.ville ? `, ${esc(v.ville)}` : ""}</td></tr>`).join("")
    : `<tr><td>Aucune voiture ne correspond aux filtres.</td></tr>`;
  $("#oc-plus").hidden = L.length <= OCC_LIMITE;
}

/* ---------------- Comparateur ---------------- */
function basculerCmp(id) {
  if (S.cmp.has(id)) S.cmp.delete(id);
  else if (S.cmp.size < 4) S.cmp.add(id);
  else alerte("Le comparateur contient déjà 4 versions.");
  localStorage.setItem("cmp", JSON.stringify([...S.cmp]));
  majComparateur();
}
function alerte(msg) { const p = document.createElement("div"); p.textContent = msg; p.className = "badge warn"; p.style.cssText = "position:fixed;top:12px;right:12px;z-index:99;padding:8px 12px"; document.body.append(p); setTimeout(() => p.remove(), 2500); }
function majComparateur() {
  S.cmp = new Set([...S.cmp].filter(id => S.versions[id]));
  $("#cmp-n").textContent = S.cmp.size;
  $("#comparateur").hidden = S.cmp.size === 0;
}
$("#cmp-vider").addEventListener("click", () => { S.cmp.clear(); localStorage.setItem("cmp", "[]"); majComparateur(); });
$("#cmp-ouvrir").addEventListener("click", () => {
  const vs = [...S.cmp].map(id => S.versions[id]);
  const best = (f, min = true) => { const xs = vs.map(f).filter(x => x != null && !isNaN(x)); return xs.length ? (min ? Math.min(...xs) : Math.max(...xs)) : null; };
  const ligne = (lbl, f, fmt, min = true) => { const b = best(f, min); return `<tr><th>${lbl}</th>${vs.map(v => { const x = f(v); return `<td class="${x != null && x === b && vs.length > 1 ? "best" : ""}">${fmt(x, v)}</td>`; }).join("")}</tr>`; };
  const rfMin = v => { const o = S.offres.filter(o => o.type_contrat === "renting_financier" && o.loyer_htva && (o.ligne && o.ligne === v.ligne)); return o.length ? Math.min(...o.map(o => o.loyer_htva)) : null; };
  $("#cmp-contenu").innerHTML = `<h2>Comparaison</h2><div class="table-wrap"><table class="data cmp-table">
    <tr><th></th>${vs.map(v => `<td>${img(v.url_image, v.modele)}<br><b>${esc(v.marque)} ${esc(v.modele)}</b><br>${esc(v.finition)}<br><button class="btn small ghost" data-rm="${v.id}">Retirer</button></td>`).join("")}</tr>
    ${ligne("Motorisation", v => v.motorisation, x => esc(x))}
    ${ligne("Transmission", v => v.transmission, x => trans(x))}
    ${ligne("Batterie", v => v.batterie_kwh, x => x ? nb(x, 1) + " kWh" : "—", false)}
    ${ligne("Autonomie WLTP (max)", v => v.autonomie_max_km, (x, v) => autonomie(v), false)}
    ${ligne("Puissance", v => v.puissance_kw, x => x ? nb(x) + " kW" : "—", false)}
    ${ligne("Consommation WLTP", v => v.conso_kwh_100km, x => x ? nb(x, 1) + " kWh/100 km" : "—")}
    ${ligne("Recharge rapide DC max", v => v.charge_dc_max_kw, x => x ? nb(x) + " kW" : "—", false)}
    ${ligne("Recharge 10 → 80 %", v => v.recharge_10_80_min, x => x ? nb(x) + " min" : "—")}
    ${ligne("Chargeur embarqué AC", v => v.charge_ac_kw, x => x ? nb(x, 1) + " kW" : "—", false)}
    ${ligne("0 → 100 km/h", v => v.acceleration_0_100_s, x => x ? nb(x, 1) + " s" : "—")}
    ${ligne("Prix TVAC", v => v.prix_tvac, x => eur(x))}
    ${ligne("Prix HTVA", v => v.prix_htva, x => eur(x))}
    ${ligne("Coût société (TVA 50 %)", v => v.prix_htva * COUT_SOC, x => eur(x))}
    ${ligne("€ par kWh de batterie", v => v.batterie_kwh ? v.prix_tvac / v.batterie_kwh : null, x => x ? eur(x) : "—")}
    ${ligne("Renting financier publié (même version du classeur)", rfMin, x => x ? eur(x) + "/mois HTVA" : "—")}
    ${ligne(`Coût net mensuel de ce renting (${PROFIL_NOM[PROFIL.profil]})`, v => { const o = S.offres.filter(o => o.type_contrat === "renting_financier" && o.loyer_htva && o.ligne && o.ligne === v.ligne).sort((a, b) => a.loyer_htva - b.loyer_htva)[0]; return o ? netOffre(o).net : null; }, x => x ? eur(x) : "—")}
    ${ligne("Date du tarif", v => v.date_tarif, x => dateFr(x))}
    ${ligne("Source", v => v.url_source, (x, v) => lien(x, SRC[v.type_source] || "source"))}
    ${ligne("Page de référence", v => v.url_page, x => lien(x, "page modèle"))}
  </table></div>`;
  $$("#cmp-contenu [data-rm]").forEach(b => b.addEventListener("click", () => { basculerCmp(+b.dataset.rm); S.cmp.size ? $("#cmp-ouvrir").click() : $("#dlg-cmp").close(); }));
  const d = $("#dlg-cmp"); if (!d.open) d.showModal();
});

const info = (t, apercu = 0) => t ? `<details class="rem"><summary title="${esc(t)}" aria-label="Remarque">ⓘ${apercu ? " " + esc(t.slice(0, apercu)) + (t.length > apercu ? "…" : "") : ""}</summary><span class="small">${esc(t)}</span></details>` : "";
/* ---------------- Renting : offres publiées ---------------- */
function statutOffre(o) {
  if (!o.fin_validite) return `<span class="badge">validité ?</span>`;
  return o.fin_validite < AUJ ? `<span class="badge bad">expirée ${dateFr(o.fin_validite)}</span>` : `<span class="badge ok">jusqu'au ${dateFr(o.fin_validite)}</span>`;
}
function tableOffres(liste) {
  return `<div class="table-wrap"><table class="data">
    <tr><th>Marque / modèle</th><th>Version</th><th>Contrat</th><th class="n">Loyer HTVA</th><th class="n" title="${esc(titreNet())}">Coût net/mois<br><span class="small">${PROFIL_NOM[PROFIL.profil]}</span></th><th class="n">Durée</th><th class="n">Acompte</th><th class="n">OA</th><th class="n">km/an</th><th class="n">Total loyers + acompte</th><th>Organisme</th><th>Validité</th><th></th></tr>
    ${liste.map(o => `<tr>
      <td><b>${esc(o.marque)}</b> ${esc(o.modele)}</td>
      <td>${esc(o.version)} ${info(o.remarque)}</td>
      <td>${TYPES[o.type_contrat] || esc(o.type_contrat)}</td>
      <td class="n"><b>${eur(o.loyer_htva)}</b></td>
      <td class="n">${(n => n ? `<b>${eur(n.net)}</b>${servicesInclus(o).ent || servicesInclus(o).assur ? "" : PROFIL.svcEnt || PROFIL.svcAssur ? "" : '<br><span class="small">loyer seul</span>'}` : "—")(netOffre(o))}</td>
      <td class="n">${o.duree_mois ? nb(o.duree_mois) + " m" : "—"}</td>
      <td class="n">${eur(o.acompte_htva)}</td>
      <td class="n">${o.oa_pct != null ? nb(o.oa_pct, 1) + " %" : "—"}</td>
      <td class="n">${nb(o.km_an)}</td>
      <td class="n">${o.loyer_htva && o.duree_mois ? eur(o.loyer_htva * o.duree_mois + (o.acompte_htva || 0)) : "—"}</td>
      <td>${esc(o.organisme || "—")}</td>
      <td>${statutOffre(o)}</td>
      <td>${lien(o.url_source, "source")}${o.type_contrat !== "leasing_operationnel" ? `<br><button class="btn small" data-sim="${o.id}">+ Simuler</button>` : ""}</td></tr>`).join("")}
  </table></div>`;
}
function initRenting() {
  const orgs = [...new Set(S.offres.map(o => o.organisme).filter(Boolean))].sort();
  $("#o-organisme").insertAdjacentHTML("beforeend", orgs.map(o => `<option>${esc(o)}</option>`).join(""));
  $$("#tab-renting .filters input, #tab-renting .filters select").forEach(e => e.addEventListener("input", rendreOffres));
  rendreOffres();
}
function rendreOffres() {
  const t = $("#o-texte").value.trim().toLowerCase();
  const l = S.offres.filter(o =>
    (!$("#o-marque").value || o.marque === $("#o-marque").value) &&
    (!$("#o-type").value || o.type_contrat === $("#o-type").value) &&
    (!$("#o-organisme").value || o.organisme === $("#o-organisme").value) &&
    (!$("#o-valides").checked || !(o.fin_validite && o.fin_validite < AUJ)) &&
    (!t || `${o.marque} ${o.modele} ${o.version} ${o.organisme}`.toLowerCase().includes(t))
  );
  if ($("#o-tri")?.value === "loyer") l.sort((a, b) => (a.loyer_htva || 0) - (b.loyer_htva || 0));
  else { const nn = new Map(l.map(o => [o, netOffre(o)?.net ?? Infinity])); l.sort((a, b) => nn.get(a) - nn.get(b) || (a.loyer_htva || 0) - (b.loyer_htva || 0)); }
  $("#t-offres").outerHTML = tableOffres(l).replace('<div class="table-wrap"><table class="data">', '<table id="t-offres" class="data">').replace(/<\/table><\/div>$/, "</table>");
  brancherSimuler($("#tab-renting"));
}
function brancherSimuler(racine) {
  $$("[data-sim]", racine).forEach(b => b.onclick = () => {
    const o = S.offres[+b.dataset.sim];
    const prix = prixOffre(o);
    // Acompte publié seulement en % (ex. Renault) : converti sur le prix de référence.
    const acPct = (o.remarque || "").match(/acompte (\d+(?:[.,]\d+)?) ?%/i);
    const acompte = o.acompte_htva != null ? o.acompte_htva : acPct && prix ? Math.round(prix * parseFloat(acPct[1].replace(",", ".")) / 100) : "";
    ajouterDevis({
      organisme: o.organisme || o.marque, vehicule: `${o.marque} ${o.modele} – ${o.version}`, prix_htva: prix,
      duree: o.duree_mois || 60, acompte, loyer: o.loyer_htva || 0,
      oa_pct: o.oa_pct ?? "", oa_eur: "", frais: 0, source: o.url_source,
      note: [acPct && o.acompte_htva == null ? `acompte calculé (${acPct[1]} %)` : "", o.oa_pct == null ? "OA non publiée : à compléter" : "", acompte === "" ? "acompte inconnu" : ""].filter(Boolean).join(" ; "),
    });
    $("#dlg-modele").open && $("#dlg-modele").close();
    onglet("renting"); $("#simulateur").scrollIntoView({ behavior: "smooth" });
  });
}
function prixOffre(o) {
  // Prix de référence HTVA si présent dans la remarque de l'offre, sinon prix catalogue de la version du classeur.
  const m = (o.remarque || "").match(/prix (?:catalogue|net|d'action|de vente)[^0-9]{0,40}([\d.]+,\d{2}|[\d.]{4,})\s*€/i);
  if (m) {
    const s = m[1];
    return s.includes(",") ? +s.replace(/\./g, "").replace(",", ".") : /\.\d{2}$/.test(s) ? +s : +s.replace(/\./g, "");
  }
  const v = S.versions.filter(v => v.ligne && v.ligne === o.ligne).sort((a, b) => a.prix_htva - b.prix_htva)[0];
  return v ? v.prix_htva : "";
}

/* ---------------- Simulateur ---------------- */
const STATUTS = ["publiée", "demandé", "reçu", "refusé"];
const CHAMPS = [
  ["statut", "Statut", "statut"], ["organisme", "Organisme", "text"], ["vehicule", "Véhicule", "text"], ["prix_htva", "Prix véhicule HTVA", "number"],
  ["km_an", "Kilométrage annuel", "number"], ["entretien", "Entretien / services HTVA par mois (hors loyer)", "number"],
  ["duree", "Durée (mois)", "number"], ["acompte", "Acompte / 1er loyer majoré HTVA", "number"], ["loyer", "Loyer mensuel HTVA", "number"],
  ["oa_pct", "Option d'achat (% du prix)", "number"], ["oa_eur", "ou OA (€ HTVA)", "number"], ["frais", "Frais de dossier HTVA", "number"],
  ["validite", "Offre valable jusqu'au", "date"],
];
let DEVIS = [];
function sauverDevis() { localStorage.setItem("devis", JSON.stringify(DEVIS)); }
function ajouterDevis(d) { DEVIS.push({ statut: "reçu", organisme: "", vehicule: "", prix_htva: "", km_an: "", entretien: "", duree: 60, acompte: 0, loyer: "", oa_pct: 15, oa_eur: "", frais: 0, ...d }); sauverDevis(); rendreSim(); }
function initSimulateur() {
  try { DEVIS = JSON.parse(localStorage.getItem("devis") || "[]"); } catch { DEVIS = []; }
  $("#s-ajout").addEventListener("click", () => ajouterDevis({}));
  $("#s-vider").addEventListener("click", () => { if (confirm("Effacer tous les devis du simulateur ?")) { DEVIS = []; sauverDevis(); rendreSim(); } });
  $("#s-tva").addEventListener("input", rendreSim); $("#s-actu").addEventListener("input", rendreSim);
  rendreSim();
}
function joursDepuis(iso) { return iso ? Math.round((new Date(AUJ) - new Date(iso)) / 864e5) : null; }
function suiviDevis(d) {
  const out = [];
  if (d.statut === "demandé") { const j = joursDepuis(d.date_demande); out.push(j != null && j >= 7 ? `<span class="badge relance">à relancer (${j} j)</span>` : `<span class="badge">en attente${j != null ? ` depuis ${j} j` : ""}</span>`); }
  if (d.validite) { const j = -joursDepuis(d.validite); out.push(j < 0 ? `<span class="badge bad">expirée le ${dateFr(d.validite)}</span>` : j <= 7 ? `<span class="badge warn">expire dans ${j} j</span>` : `<span class="badge ok">valable jusqu'au ${dateFr(d.validite)}</span>`); }
  if (d.date_reponse) out.push(`réponse du ${dateFr(d.date_reponse)}`);
  return out.join("<br>") || "—";
}

function tauxImplicite(pv, acompte, loyer, n, oa) {
  // Loyers payables d'avance : pv = acompte + Σ_{t=0}^{n-1} loyer/(1+r)^t + oa/(1+r)^n
  if (!(pv > 0 && n > 0)) return null;
  const f = r => acompte + Array.from({ length: n }, (_, t) => loyer / (1 + r) ** t).reduce((a, b) => a + b, 0) + oa / (1 + r) ** n - pv;
  let lo = -0.05, hi = 0.1;
  if (f(lo) * f(hi) > 0) return null;
  for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; f(lo) * f(mid) <= 0 ? hi = mid : lo = mid; }
  return ((1 + (lo + hi) / 2) ** 12 - 1) * 100;
}
function calculDevis(d) {
  const prix = +d.prix_htva || 0, n = +d.duree || 0, ac = +d.acompte || 0, l = +d.loyer || 0, fr = +d.frais || 0;
  const oaConnue = (d.oa_eur !== "" && d.oa_eur != null) || (d.oa_pct !== "" && d.oa_pct != null);
  const oa = d.oa_eur !== "" && d.oa_eur != null ? +d.oa_eur : prix * (+d.oa_pct || 0) / 100;
  const rec = +$("#s-tva").value, coefTva = 1 + 0.21 * (1 - rec);
  const actu = (+$("#s-actu").value || 0) / 100, rm = (1 + actu) ** (1 / 12) - 1;
  const ent = +d.entretien || 0;
  const loyers = l * n, sansOA = ac + loyers + fr + ent * n, avecOA = sansOA + oa;
  const va = ac + fr + Array.from({ length: n }, (_, t) => (l + ent) / (1 + rm) ** t).reduce((a, b) => a + b, 0) + oa / (1 + rm) ** n;
  return {
    oa, loyers, sansOA, avecOA, netTva: avecOA * coefTva, va: va * coefTva,
    taux: tauxImplicite(prix - fr, ac, l, n, oa), surcout: prix ? avecOA - prix : null,
    oaPct: prix && oaConnue ? oa / prix * 100 : null, oaConnue,
  };
}
function rendreSim() {
  const res = DEVIS.map(calculDevis);
  const t = $("#t-sim");
  if (!DEVIS.length) { t.innerHTML = `<tr><td class="small">Aucun devis. Ajoutez-en un ou cliquez sur « + Simuler » dans le tableau des offres.</td></tr>`; $("#sim-synthese").innerHTML = ""; return; }
  const complet = i => +DEVIS[i].loyer > 0 && DEVIS[i].statut !== "demandé" && DEVIS[i].statut !== "refusé";
  const best = k => Math.min(...res.map((r, i) => complet(i) ? r[k] : null).filter(x => x != null && !isNaN(x) && x > 0));
  t.innerHTML = `<tr><th>Champ</th>${DEVIS.map((_, i) => `<th>Devis ${i + 1} <button class="btn small ghost" data-del="${i}">✕</button></th>`).join("")}</tr>
    ${CHAMPS.map(([k, lbl, type]) => `<tr><th>${lbl}</th>${DEVIS.map((d, i) => type === "statut"
       ? `<td><select data-i="${i}" data-k="${k}">${STATUTS.map(x => `<option ${d[k] === x ? "selected" : ""}>${x}</option>`).join("")}</select>${d.date_demande ? `<br><span class="small">demandé le ${dateFr(d.date_demande)}</span>` : ""}</td>`
       : `<td><input type="${type}" data-i="${i}" data-k="${k}" value="${esc(d[k] ?? "")}" step="any"></td>`).join("")}</tr>`).join("")}
    ${[["Option d'achat (€ HTVA)", "oa", eur], ["OA en % du prix", "oaPct", x => x == null ? "—" : nb(x, 1) + " %"],
       ["Total sans rachat, services compris (HTVA)", "sansOA", eur], ["Total avec rachat, services compris (HTVA)", "avecOA", eur],
       ["Total avec rachat, TVA non récupérée incluse", "netTva", eur], ["Coût actualisé (TVA non récupérée incluse)", "va", eur],
       ["Surcoût vs prix du véhicule", "surcout", eur], ["Taux implicite annuel", "taux", x => x == null ? "—" : nb(x, 2) + " %"]]
      .map(([lbl, k, f]) => { const b = best(k); return `<tr><th>${lbl}</th>${res.map(r => `<td class="n ${r[k] === b && res.length > 1 && ["netTva", "va", "taux", "surcout"].includes(k) ? "best" : ""}">${f(r[k])}</td>`).join("")}</tr>`; }).join("")}
    <tr><th>Suivi</th>${DEVIS.map(d => `<td class="small">${suiviDevis(d)}</td>`).join("")}</tr>
    <tr><th>Remarques</th>${res.map((r, i) => `<td class="small">${[
      !r.oaConnue ? "⚠ OA inconnue : saisissez-la pour un calcul juste." : r.oaPct != null && r.oaPct <= 15 ? "OA ≤ 15 % : plutôt un leasing financier." : "",
      r.surcout != null && r.surcout < 0 ? "⚠ Total inférieur au prix du véhicule : vérifiez acompte, OA et prix (données incomplètes ?)." : "",
      esc(DEVIS[i].note || ""), DEVIS[i].source ? lien(DEVIS[i].source, "offre source") : ""].filter(Boolean).join("<br>")}</td>`).join("")}</tr>`;
  $$("#t-sim input, #t-sim select").forEach(inp => inp.addEventListener("change", () => {
    const d = DEVIS[+inp.dataset.i]; d[inp.dataset.k] = inp.type === "number" ? (inp.value === "" ? "" : +inp.value) : inp.value;
    sauverDevis(); rendreSim();
  }));
  $$("#t-sim [data-del]").forEach(b => b.addEventListener("click", () => { DEVIS.splice(+b.dataset.del, 1); sauverDevis(); rendreSim(); }));
  const ok = res.map((r, i) => ({ r, i })).filter(x => x.r.va > 0 && complet(x.i)).sort((a, b) => a.r.va - b.r.va);
  if (typeof majReponseSelect === "function") majReponseSelect();
  $("#sim-synthese").innerHTML = ok.length > 1
    ? `<p>Le devis le moins cher en coût actualisé est le <b>devis ${ok[0].i + 1}</b> (${esc(DEVIS[ok[0].i].organisme || "sans nom")}) : ${eur(ok[0].r.va)}, soit ${eur(ok[1].r.va - ok[0].r.va)} de moins que le suivant.</p><p class="small">Les loyers sont supposés payables d'avance. Comparez des devis à durée, kilométrage et véhicule identiques.</p>`
    : `<p class="small">Les loyers sont supposés payables d'avance. Ajoutez au moins deux devis pour les classer.</p>`;
}

function budgetMobilite(c) {
  const f = S.fiscalite.budget_mobilite_formule;
  const mn = fiscAn("budget_mobilite_min"), mx = fiscAn("budget_mobilite_max");
  if (!c.fiscOk && !f) return "";
  // AR 10/09/2023, méthode forfaitaire : (1) voiture en leasing = coût annuel employeur (loyer, frais, TVA non déductible, impôt sur frais non admis, cotisation CO2) ;
  // (2) voiture achetée / leasing financier = valeur catalogue × 25 % + cotisation CO2. Part variable « carburant » non incluse.
  const an = c.n / 12, T = c.R.T;
  const m1 = (c.fiscOk ? T.tco2 : T.tco1) / an;
  const m2 = (+$("#t-catval").value || 0) * 0.25 + (T.co2 || 0) / an;
  const borne = x => Math.min(mx ?? Infinity, Math.max(mn ?? 0, x));
  return `<div class="kpi"><div class="v">${eur(borne(m1))}</div><div class="l">budget mobilité annuel indicatif (voiture en leasing/renting)</div><div class="small">coût annuel employeur ${eur(m1)} ; méthode « valeur catalogue × 25 % + CO2 » (achat, leasing financier) : ${eur(borne(m2))}${mn != null ? `. Borné entre ${eur(mn)} et ${eur(mx)} (${(fiscAnCle("budget_mobilite_min") || "").slice(-4)}), et au plus 1/5 de la rémunération brute annuelle` : ""}. Part variable carburant/recharge non incluse. ${f ? lien(f.url, "AR 10/09/2023") : ""} ${fiscAnCle("budget_mobilite_min") ? lien(S.fiscalite[fiscAnCle("budget_mobilite_min")].url, "ONSS") : ""}</div></div>`;
}

/* ---------------- Partage, export, impression ---------------- */
const b64e = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64d = t => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))));
function etatTco() { const o = {}; $$("#tab-tco .calc input, #tab-tco .calc select").forEach(e => { if (e.id) o[e.id] = e.type === "checkbox" ? e.checked : e.value; }); return o; }
async function copier(txt, msgSel) { try { await navigator.clipboard.writeText(txt); } catch { prompt("Copiez ce lien :", txt); } if (msgSel) { $(msgSel).textContent = "Lien copié."; setTimeout(() => $(msgSel).textContent = "", 3000); } }
function lienPartage(etat) { return `${location.origin}${location.pathname}#p=${b64e(etat)}`; }
function restaurerPartage() {
  const m = location.hash.match(/^#p=(.+)$/); if (!m) return false;
  try {
    const e = b64d(m[1]);
    if (e.d) { DEVIS = e.d.map(d => ({ ...d })); sauverDevis(); rendreSim(); }
    if (e.t) {
      if (e.t["t-version"] != null) { $("#t-version").value = e.t["t-version"]; preremplirTco(true); }
      Object.entries(e.t).forEach(([id, v]) => { const el = document.getElementById(id); if (el && id !== "t-version") { if (el.type === "checkbox") el.checked = v; else el.value = v; } });
      if (e.t["t-entretien"] != null) { preremplirTco(false); $("#t-entretien").value = e.t["t-entretien"]; }
      rendreTco();
    }
    onglet(e.t ? "tco" : "renting");
    alerte("Simulation partagée chargée.");
    return true;
  } catch (err) { console.error(err); alerte("Lien de partage illisible."); return false; }
}
function csvDe(lignes) { return "﻿" + lignes.map(l => l.map(x => { const t = String(x ?? "").replace(/ | /g, " "); return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }).join(";")).join("\r\n"); }
function tableEnLignes(t) { return [...t.querySelectorAll("tr")].map(tr => [...tr.children].map(td => td.innerText.replace(/\s+/g, " ").trim())); }
function telecharger(nom, contenu) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([contenu], { type: "text/csv;charset=utf-8" })); a.download = nom; document.body.append(a); a.click(); a.remove(); }
function initPartage() {
  $("#t-partage").addEventListener("click", () => copier(lienPartage({ t: etatTco() }), "#t-msg"));
  $("#s-partage").addEventListener("click", () => copier(lienPartage({ d: DEVIS }), "#s-msg"));
  $("#t-print").addEventListener("click", () => { onglet("tco"); setTimeout(() => window.print(), 100); });
  $("#t-dossier").addEventListener("click", ouvrirDossier);
  $("#t-csv").addEventListener("click", () => {
    const c = calculTco(); if (!c) return;
    const L = [[`Simulation TCO – ${c.v.marque} ${c.v.modele} ${c.v.motorisation} ${c.v.finition || ""}`], [`${c.n} mois ; ${c.km} km/an ; générée le ${dateFr(AUJ)}`], [],
      ["Année par année"], ...tableEnLignes($("#t-annees")), [], ["ATN"], ...tableEnLignes($("#t-atn")), [], ["Comparaison des durées"], ...tableEnLignes($("#t-durees")), [], ["Paramètres"], ...Object.entries(etatTco())];
    telecharger(`tco_${c.v.marque}_${c.v.modele}_${c.n}m.csv`.replace(/\s+/g, "_"), csvDe(L));
  });
  $("#s-csv").addEventListener("click", () => {
    const H = ["Statut", "Organisme", "Véhicule", "Prix HTVA", "km/an", "Durée", "Acompte", "Loyer", "Entretien/mois", "OA %", "OA €", "Frais", "Validité", "Total avec rachat (HTVA)", "Coût actualisé", "Taux implicite %", "Note"];
    const L = [H, ...DEVIS.map(d => { const r = calculDevis(d); return [d.statut, d.organisme, d.vehicule, d.prix_htva, d.km_an, d.duree, d.acompte, d.loyer, d.entretien, d.oa_pct, d.oa_eur, d.frais, d.validite, Math.round(r.avecOA), Math.round(r.va), r.taux == null ? "" : r.taux.toFixed(2), d.note]; })];
    telecharger(`devis_${AUJ}.csv`, csvDe(L));
  });
}

/* ---------------- Demande de devis ---------------- */
const LIB_ENT = { "": "", entretien: "entretien périodique", entretien_usure: "entretien périodique et pièces d'usure", entretien_pneus: "entretien, pièces d'usure et pneus (été/hiver)", full: "full service : entretien, pièces d'usure, pneus, assistance et véhicule de remplacement" };
const PERSO = ["d-societe", "d-bce", "d-contact", "d-tel"];
function initDemande() {
  const orgs = [...new Set([...S.organismes.map(o => o.fournisseur), ...S.offres.map(o => o.organisme).filter(Boolean)])].filter(x => x && !/^—|Plateformes/.test(x)).sort((a, b) => a.localeCompare(b));
  $("#d-org").innerHTML = `<option value="">— choisir —</option>` + orgs.map(o => `<option>${esc(o)}</option>`).join("");
  $("#d-version").innerHTML = $("#t-version").innerHTML;
  try { const p = JSON.parse(localStorage.getItem("devis_societe") || "{}"); PERSO.forEach(id => { if (p[id]) $("#" + id).value = p[id]; }); } catch {}
  $$("#devis-demande ~ .calc input, #devis-demande ~ .calc select").forEach(e => e.addEventListener("input", () => {
    if (PERSO.includes(e.id)) localStorage.setItem("devis_societe", JSON.stringify(Object.fromEntries(PERSO.map(id => [id, $("#" + id).value]))));
    composerDemande();
  }));
  $("#d-copier").addEventListener("click", async () => {
    const txt = `Objet : ${$("#d-objet").value}\n\n${$("#d-corps").value}`;
    try { await navigator.clipboard.writeText(txt); msgDemande("E-mail copié."); } catch { $("#d-corps").select(); document.execCommand("copy"); msgDemande("E-mail copié."); }
  });
  $("#d-mail").addEventListener("click", () => {
    const to = $("#d-email").value.trim();
    location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent($("#d-objet").value)}&body=${encodeURIComponent($("#d-corps").value)}`;
  });
  $("#d-sim").addEventListener("click", () => {
    const v = S.versions[+$("#d-version").value]; if (!v) return;
    const durees = $("#d-multi").checked ? [36, 48, 60, 72] : [+$("#d-duree").value];
    const org = $("#d-org-autre").value.trim() || $("#d-org").value || "Organisme à préciser";
    durees.forEach(n => ajouterDevis({ statut: "demandé", date_demande: AUJ, organisme: org, vehicule: `${v.marque} ${v.modele} – ${v.motorisation}${v.finition ? " – " + v.finition : ""}`,
      prix_htva: v.prix_htva, km_an: +$("#d-km").value, duree: n, acompte: $("#d-acompte").value === "" ? "" : +$("#d-acompte").value, loyer: "",
      oa_pct: $("#d-oa").value === "" ? "" : +$("#d-oa").value, oa_eur: "", entretien: "", frais: "",
      note: `Demande du ${dateFr(AUJ)} (${TYPES[$("#d-type").value]}${$("#d-ent").value ? ", " + LIB_ENT[$("#d-ent").value] : ""}) : à compléter avec la réponse.` }));
    msgDemande(`${durees.length} devis en attente ajouté(s) au simulateur.`);
    $("#simulateur").scrollIntoView({ behavior: "smooth" });
  });
  $("#t-devis").addEventListener("click", () => { const c = calculTco(); if (!c) return; ouvrirDemande({ version: c.v.id, km: c.km, duree: c.n, oa: +$("#t-oa").value || "", ent: $("#t-entretien").value !== "" || $("#t-ent-manuel").value !== "" ? "entretien_usure" : "" }); });
  composerDemande();
}
function msgDemande(t) { $("#d-msg").textContent = t; setTimeout(() => { $("#d-msg").textContent = ""; }, 3000); }
function ouvrirDemande(opts = {}) {
  onglet("renting");
  if (opts.version != null) $("#d-version").value = opts.version;
  if (opts.org) { const ok = [...$("#d-org").options].some(o => o.value === opts.org); if (ok) $("#d-org").value = opts.org; else $("#d-org-autre").value = opts.org; }
  if (opts.km) $("#d-km").value = opts.km;
  if (opts.duree) $("#d-duree").value = opts.duree;
  if (opts.oa != null) $("#d-oa").value = opts.oa;
  if (opts.ent != null) $("#d-ent").value = opts.ent;
  composerDemande();
  $("#devis-demande").scrollIntoView({ behavior: "smooth" });
}
const TYPES_NL = { renting_financier: "financiële renting", leasing_financier: "financiële leasing", leasing_operationnel: "operationele leasing (full service)" };
const LIB_ENT_NL = { "": "", entretien: "periodiek onderhoud", entretien_usure: "periodiek onderhoud en slijtageonderdelen", entretien_pneus: "onderhoud, slijtageonderdelen en banden (zomer/winter)", full: "full service: onderhoud, slijtageonderdelen, banden, pechhulp en vervangwagen" };
const SERV_NL = { "assurance omnium": "omniumverzekering", "assistance": "pechhulp", "véhicule de remplacement": "vervangwagen", "carte de recharge": "laadkaart", "borne de recharge à domicile installée": "geïnstalleerde laadpaal thuis" };
const eurNl = v => v == null || isNaN(v) ? "—" : new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
const nbNl = v => new Intl.NumberFormat("nl-BE").format(v);
function composerDemandeNl(v) {
  const t = $("#d-type").value, n = +$("#d-duree").value, km = +$("#d-km").value;
  const org = $("#d-org-autre").value.trim() || $("#d-org").value;
  const soc = $("#d-societe").value.trim(), bce = $("#d-bce").value.trim(), contact = $("#d-contact").value.trim(), tel = $("#d-tel").value.trim();
  const ac = $("#d-acompte").value, oa = $("#d-oa").value, ent = $("#d-ent").value;
  const servs = $$(".d-serv").filter(c => c.checked).map(c => SERV_NL[c.value] || c.value);
  const nomV = `${v.marque} ${v.modele} – ${v.motorisation}${v.finition ? " – " + v.finition : ""}`;
  $("#d-objet").value = `Offerteaanvraag ${TYPES_NL[t]} – ${v.marque} ${v.modele}${v.finition ? " " + v.finition : ""} – ${n} maanden / ${nbNl(km)} km per jaar`;
  const L = [org ? `Geachte mevrouw, geachte heer (${org}),` : "Geachte mevrouw, geachte heer,", "",
    `${soc ? `Onze onderneming ${soc}${bce ? ` (ondernemingsnummer ${bce})` : ""}` : "Onze onderneming"} wenst een offerte te ontvangen voor ${TYPES_NL[t]} van het volgende voertuig:`, "",
    `- Voertuig: ${nomV}${$("#d-options").value.trim() ? ` (${$("#d-options").value.trim()})` : ""}`,
    `- Referentiecatalogusprijs: ${eurNl(v.prix_tvac)} incl. btw / ${eurNl(v.prix_htva)} excl. btw${v.url_source ? ` (${v.url_source})` : ""}`,
    `- Looptijd: ${n} maanden${$("#d-multi").checked ? "; graag ook de voorwaarden voor 36, 48, 60 en 72 maanden" : ""}`,
    `- Kilometrage: ${nbNl(km)} km per jaar, of ${nbNl(km * n / 12)} km in totaal`,
    `- Voorschot / verhoogde eerste huur: ${ac !== "" ? eurNl(+ac) + " excl. btw" : "volgens uw beste voorstel (graag ook een offerte zonder voorschot)"}`];
  if (t !== "leasing_operationnel") L.push(`- Aankoopoptie op het einde van het contract: ${oa !== "" ? `${oa} % van de prijs excl. btw` : "te bepalen"}${t === "renting_financier" ? " (financiële renting: optie hoger dan 15 %)" : ""}`);
  L.push(`- Onderhoud: ${ent ? LIB_ENT_NL[ent] + "; graag de maandelijkse kost excl. btw apart van de huurprijs vermelden" : "niet gewenst"}`);
  if (servs.length) L.push(`- Gewenste diensten: ${servs.join(", ")} (maandelijkse kost excl. btw per dienst apart, a.u.b.)`);
  if ($("#d-livraison").value.trim()) L.push(`- Gewenste levering: ${$("#d-livraison").value.trim()}`);
  L.push("", "Om de offertes te kunnen vergelijken, vragen wij u te vermelden:",
    "1. de maandelijkse huurprijs excl. btw en of die vooraf of achteraf betaalbaar is;",
    "2. het voorschot of de verhoogde eerste huur excl. btw;",
    "3. het bedrag van de aankoopoptie (of restwaarde) excl. btw;",
    "4. de voertuigprijs excl. btw die voor de berekening gebruikt wordt (kortingen afgetrokken);",
    "5. de dossierkosten en alle andere kosten;",
    "6. de maandelijkse kost excl. btw van elke dienst (onderhoud, banden, verzekering…) en wat die omvat;",
    "7. de toegepaste rentevoet, het contractuele kilometrage en de prijs per extra kilometer;",
    "8. de geldigheidsduur van de offerte en de leveringstermijn.");
  if ($("#d-remarques").value.trim()) L.push("", $("#d-remarques").value.trim());
  L.push("", "Alvast bedankt voor uw antwoord.", "", "Met vriendelijke groeten,", "", [contact, soc, tel].filter(Boolean).join("\n") || "[Naam, onderneming, telefoon]");
  $("#d-corps").value = L.join("\n");
}
function composerDemande() {
  const v = S.versions[+$("#d-version").value]; if (!v) return;
  if ($("#d-lang") && $("#d-lang").value === "nl") return composerDemandeNl(v);
  const type = TYPES[$("#d-type").value], n = +$("#d-duree").value, km = +$("#d-km").value;
  const org = $("#d-org-autre").value.trim() || $("#d-org").value;
  const soc = $("#d-societe").value.trim(), bce = $("#d-bce").value.trim(), contact = $("#d-contact").value.trim(), tel = $("#d-tel").value.trim();
  const ac = $("#d-acompte").value, oa = $("#d-oa").value, ent = $("#d-ent").value;
  const servs = $$(".d-serv").filter(c => c.checked).map(c => c.value);
  const nomV = `${v.marque} ${v.modele} – ${v.motorisation}${v.finition ? " – " + v.finition : ""}`;
  $("#d-objet").value = `Demande d'offre de ${type.toLowerCase()} – ${v.marque} ${v.modele}${v.finition ? " " + v.finition : ""} – ${n} mois / ${nb(km)} km par an`;
  const L = [];
  L.push(org ? `Madame, Monsieur (${org}),` : "Madame, Monsieur,", "");
  L.push(`${soc ? `Notre société ${soc}${bce ? ` (n° d'entreprise ${bce})` : ""}` : "Notre société"} souhaite recevoir une offre de ${type.toLowerCase()} pour le véhicule suivant :`, "");
  L.push(`- Véhicule : ${nomV}${$("#d-options").value.trim() ? ` (${$("#d-options").value.trim()})` : ""}`);
  L.push(`- Prix catalogue de référence : ${eur(v.prix_tvac)} TVAC / ${eur(v.prix_htva)} HTVA${v.url_source ? ` (${v.url_source})` : ""}`);
  L.push(`- Durée : ${n} mois${$("#d-multi").checked ? " ; merci d'indiquer également les conditions pour 36, 48, 60 et 72 mois" : ""}`);
  L.push(`- Kilométrage : ${nb(km)} km par an, soit ${nb(km * n / 12)} km au total`);
  L.push(`- Acompte / premier loyer majoré : ${ac !== "" ? eur(+ac) + " HTVA" : "à votre meilleure proposition (merci de chiffrer aussi l'offre sans acompte)"}`);
  if ($("#d-type").value !== "leasing_operationnel") L.push(`- Option d'achat en fin de contrat : ${oa !== "" ? `${nb(+oa)} % du prix HTVA` : "à préciser"}${$("#d-type").value === "renting_financier" ? " (renting financier : option supérieure à 15 %)" : ""}`);
  L.push(`- Entretien : ${ent ? LIB_ENT[ent] + " ; merci d'en indiquer le coût mensuel HTVA séparément du loyer" : "non souhaité"}`);
  if (servs.length) L.push(`- Services souhaités : ${servs.join(", ")} (coût mensuel HTVA de chaque service séparément, svp)`);
  if ($("#d-livraison").value.trim()) L.push(`- Livraison souhaitée : ${$("#d-livraison").value.trim()}`);
  L.push("", "Afin de pouvoir comparer les offres, merci de préciser :",
    "1. le loyer mensuel HTVA et s'il est payable d'avance ou à terme échu ;",
    "2. l'acompte ou le premier loyer majoré HTVA ;",
    "3. le montant HTVA de l'option d'achat (ou de la valeur résiduelle) ;",
    "4. le prix HTVA du véhicule retenu pour le calcul (remises déduites) ;",
    "5. les frais de dossier et tout autre frais ;",
    "6. le coût mensuel HTVA de chaque service (entretien, pneus, assurance…) et ce qu'il comprend ;",
    "7. le taux appliqué, le kilométrage contractuel et le prix du kilomètre supplémentaire éventuel ;",
    "8. la durée de validité de l'offre et le délai de livraison.");
  if ($("#d-remarques").value.trim()) L.push("", $("#d-remarques").value.trim());
  L.push("", "D'avance merci pour votre retour.", "", "Bien cordialement,", "", [contact, soc, tel].filter(Boolean).join("\n") || "[Nom, société, téléphone]");
  $("#d-corps").value = L.join("\n");
}

/* ---------------- Saisie de la réponse ---------------- */
function majReponseSelect() {
  const sel = $("#r-devis"); if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = DEVIS.length ? DEVIS.map((d, i) => `<option value="${i}">Devis ${i + 1} – ${esc(d.organisme || "?")} – ${esc((d.vehicule || "").slice(0, 40))} – ${d.duree || "?"} mois (${esc(d.statut || "")})</option>`).join("") : `<option value="">Aucun devis : générez une demande ou ajoutez un devis vide</option>`;
  if (cur && +cur < DEVIS.length) sel.value = cur;
  else { const i = DEVIS.findIndex(d => d.statut === "demandé"); if (i >= 0) sel.value = i; }
}
function montant(t) {
  if (!t) return null;
  let x = t.replace(/[€\s  ]|EUR/gi, "");
  if (/,\d{1,2}$/.test(x)) x = x.replace(/\./g, "").replace(",", ".");
  else if (/\.\d{3}(\.|$)/.test(x) && !/\.\d{1,2}$/.test(x)) x = x.replace(/\./g, "");
  else x = x.replace(/,/g, "");
  const v = parseFloat(x); return isNaN(v) ? null : v;
}
function extraireReponse(txt) {
  const T = txt.replace(/\s+/g, " ");
  const NUM = "([0-9][0-9 .\\u00a0\\u202f]*(?:,[0-9]{1,2})?)";
  const cherche = (mots, suffixe = "\\s?(?:€|EUR|euros?)") => { const m = T.match(new RegExp(`(?:${mots})[^0-9€]{0,60}?${NUM}${suffixe}`, "i")); return m ? montant(m[1]) : null; };
  const r = {};
  r.loyer = cherche("loyer(?: mensuel)?|mensualit[ée]s?|redevance|huurprijs|maandelijkse huur|maandhuur");
  r.acompte = cherche("acompte|premier loyer major[ée]|1er loyer major[ée]|loyer major[ée]|voorschot|eerste (?:verhoogde )?huur");
  const oaPct = T.match(/(?:option d['’]achat|valeur r[ée]siduelle|aankoopoptie|restwaarde)[^0-9%]{0,40}?([0-9]{1,2}(?:[.,][0-9]{1,2})?)\s?%/i);
  const oaE = T.match(new RegExp(`(?:option d['’]achat|valeur r[ée]siduelle|aankoopoptie|restwaarde)[^€,;]{0,60}?${NUM}\\s?(?:€|EUR|euros?)`, "i"));
  r.oa_eur = oaE ? montant(oaE[1]) : null;
  r.oa_pct = oaPct ? parseFloat(oaPct[1].replace(",", ".")) : null;
  const dur = T.match(/([0-9]{2})\s?(?:mois|maanden|months)/i); r.duree = dur ? +dur[1] : null;
  const km = T.match(/([0-9][0-9 .]{2,7})\s?km\s?(?:\/|par|per)\s?(?:an|jaar|année)/i); r.km_an = km ? montant(km[1]) : null;
  r.frais = cherche("frais de dossier|frais d['’]ouverture|dossierkosten|administratieve kosten");
  r.entretien = cherche("entretien|onderhoud|full service|services");
  r.prix_htva = cherche("prix (?:du v[ée]hicule|catalogue|d['’]achat|net)?[^0-9]{0,15}(?:HTVA|hors TVA)|montant financ[ée]|aankoopprijs|prijs (?:excl|exclusief)");
  const val = T.match(/(?:valable|validit[ée]|geldig)[^0-9]{0,40}?([0-3]?[0-9])[\/.\-]([01]?[0-9])[\/.\-]((?:20)?[0-9]{2})/i);
  r.validite = val ? `${val[3].length === 2 ? "20" + val[3] : val[3]}-${val[2].padStart(2, "0")}-${val[1].padStart(2, "0")}` : null;
  if (r.entretien != null && r.loyer != null && r.entretien === r.loyer) r.entretien = null;
  if (r.oa_eur != null && r.oa_pct != null && r.oa_eur === r.oa_pct) r.oa_eur = null;
  return r;
}
const R_CHAMPS = [["validite", "Offre valable jusqu'au"], ["loyer", "Loyer mensuel HTVA"], ["acompte", "Acompte / 1er loyer majoré HTVA"], ["oa_eur", "Option d'achat (€ HTVA)"], ["oa_pct", "Option d'achat (%)"], ["duree", "Durée (mois)"], ["km_an", "Kilométrage annuel"], ["frais", "Frais de dossier HTVA"], ["entretien", "Entretien / services €/mois HTVA"], ["prix_htva", "Prix véhicule HTVA"]];
function initReponse() {
  majReponseSelect();
  $("#r-extraire").addEventListener("click", () => {
    const r = extraireReponse($("#r-texte").value);
    const d = DEVIS[+$("#r-devis").value] || {};
    $("#r-table").innerHTML = `<tr><th>Champ</th><th>Valeur actuelle du devis</th><th>Trouvé dans la réponse (modifiable)</th><th>Appliquer</th></tr>` +
      R_CHAMPS.map(([k, lbl]) => `<tr><th>${lbl}</th><td class="n">${esc(d[k] ?? "")}</td><td><input type="${k === "validite" ? "date" : "number"}" step="any" data-rk="${k}" value="${r[k] ?? ""}"></td><td><input type="checkbox" data-rc="${k}" ${r[k] != null ? "checked" : ""}></td></tr>`).join("");
    $("#r-actions").hidden = false;
    $("#r-msg").textContent = Object.values(r).some(x => x != null) ? "Vérifiez chaque valeur : l'extraction est automatique et peut se tromper." : "Rien n'a été reconnu : saisissez les valeurs à la main.";
  });
  $("#r-appliquer").addEventListener("click", () => {
    const i = +$("#r-devis").value, d = DEVIS[i]; if (!d) return;
    $$("#r-table [data-rc]").forEach(c => { if (!c.checked) return; const k = c.dataset.rc, v = $(`#r-table [data-rk="${k}"]`).value; if (v !== "") d[k] = k === "validite" ? v : +v; });
    if ($$("#r-table [data-rc]").some(c => c.checked && c.dataset.rc === "oa_eur")) d.oa_pct = "";
    d.statut = "reçu"; d.date_reponse = AUJ;
    d.note = [d.note, `Réponse saisie le ${dateFr(AUJ)}.`].filter(Boolean).join(" ");
    sauverDevis(); rendreSim();
    $("#r-msg").textContent = `Devis ${i + 1} mis à jour.`;
    $("#simulateur").scrollIntoView({ behavior: "smooth" });
  });
}

/* ---------------- TCO & entretien ---------------- */
const KMS = [5000, 10000, 15000, 20000, 25000];
const TYPES_F = { constructeur: "Constructeur", leasing: "Société de leasing", banque: "Banque", plateforme: "Plateforme", captive: "Financière de marque" };
const fisc = (k, def = null) => { const f = S.fiscalite[k]; return f && typeof f.valeur === "number" ? f.valeur : def; };
// Paramètre annuel : prend la clé <prefixe>_AAAA la plus récente qui ne dépasse pas l'année en cours (2027 s'applique dès qu'elle est ajoutée).
function fiscAn(prefixe, def) {
  const an = new Date().getFullYear();
  const ks = Object.keys(S.fiscalite).map(k => k.match(new RegExp(`^${prefixe}_(\\d{4})$`))).filter(Boolean).map(m => +m[1]).filter(y => y <= an).sort((a, b) => b - a);
  return ks.length ? fisc(`${prefixe}_${ks[0]}`, def) : def;
}
function fiscAnCle(prefixe) { const an = new Date().getFullYear(); const ks = Object.keys(S.fiscalite).filter(k => k.startsWith(prefixe + "_")).map(k => +k.slice(-4)).filter(y => y <= an).sort((a, b) => b - a); return ks.length ? `${prefixe}_${ks[0]}` : null; }
function formulesPour(marque, modele) {
  return S.entretien.filter(e => !e.marque || e.marque === "*" || e.marque === marque).filter(e => !e.modeles || e.modeles === "*" || !modele || e.modeles.split("|").some(x => modele.toLowerCase().includes(x.trim().toLowerCase())));
}
function entretienMensuelHtva(e, duree) {
  if (!e || e.prix == null) return null;
  let m = e.periodicite === "an" ? e.prix / 12 : e.periodicite === "total" ? e.prix / (e.duree_mois || duree || 60) : e.prix;
  return e.base_prix === "TVAC" ? m / TVA : m;
}
function mailEntretien(e) {
  const v = S.versions[+($("#t-version")?.value)] || null;
  const veh = v && (!e.marque || e.marque === "*" || e.marque === v.marque) ? `${v.marque} ${v.modele} – ${v.motorisation}${v.finition ? " – " + v.finition : ""}` : `${e.marque || ""} (modèle à préciser)`;
  const km = +($("#t-km")?.value) || 15000, n = +($("#t-duree")?.value) || 60;
  const nl = document.documentElement.lang === "nl";
  const objet = nl ? `Prijsaanvraag onderhoudsformule ${e.produit} – ${veh}` : `Demande de prix – formule d'entretien ${e.produit} – ${veh}`;
  const corps = nl ? [`Geachte mevrouw, geachte heer,`, ``, `Voor een bedrijfswagen ${veh} wensen wij de prijs van uw formule "${e.produit}" te kennen:`,
      `- kilometrage: ${km.toLocaleString("nl-BE")} km per jaar (graag ook voor 10.000, 15.000, 20.000 en 25.000 km);`, `- looptijd: ${n} maanden (graag ook 36, 48 en 72 maanden);`,
      `- maandprijs excl. btw en wat inbegrepen is (onderhoud, slijtageonderdelen, banden, pechhulp, vervangwagen).`, ``, `Met vriendelijke groeten,`]
    : [`Madame, Monsieur,`, ``, `Pour une voiture de société ${veh}, nous souhaitons connaître le prix de votre formule « ${e.produit} » :`,
      `- kilométrage : ${km.toLocaleString("fr-BE")} km par an (si possible aussi pour 10 000, 15 000, 20 000 et 25 000 km) ;`, `- durée : ${n} mois (si possible aussi 36, 48 et 72 mois) ;`,
      `- prix mensuel HTVA et contenu (entretien, pièces d'usure, pneus, assistance, véhicule de remplacement).`, ``, `Avec nos remerciements,`];
  return `mailto:?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps.join("\n"))}`;
}
function tableEntretien(liste, compact = false) {
  if (!liste.length) return `<p class="hint">Aucune formule d'entretien publiée relevée${compact ? " pour cette marque" : ""}. Demandez-la avec le devis de renting (voir « Organismes »).</p>`;
  return `<div class="table-wrap"><table class="data"><tr><th>Fournisseur</th><th>Formule</th><th>Marque / modèles</th><th class="n">km/an</th><th class="n">Durée</th><th class="n">Prix publié</th><th class="n">≈ €/mois HTVA</th><th>Inclus</th><th>Source</th></tr>` +
    [...liste].sort((a, b) => (a.km_an || 0) - (b.km_an || 0)).map(e => `<tr><td><b>${esc(e.fournisseur)}</b><br><span class="small">${esc(TYPES_F[e.type_fournisseur] || e.type_fournisseur)}</span></td>
      <td>${esc(e.produit)}</td><td>${esc(e.marque || "toutes")}${e.modeles && e.modeles !== "*" ? `<br><span class="small">${esc(e.modeles.replace(/\|/g, ", "))}</span>` : ""}</td>
      <td class="n">${e.km_an ? nb(e.km_an) : "—"}</td><td class="n">${e.duree_mois ? nb(e.duree_mois) + " mois" : "—"}</td>
      <td class="n">${e.prix != null ? eur(e.prix, 2) + " " + esc(e.base_prix) + " / " + esc(e.periodicite) : `<span class="badge">non publié</span><br><a class="small" href="${mailEntretien(e)}">✉ demander le prix</a>`}</td>
      <td class="n">${eur(entretienMensuelHtva(e), 2)}</td><td class="small">${esc(e.inclus)}</td>
      <td class="small">${lien(e.url, "source")}<br>${dateFr(e.date_releve)}${e.remarque ? `<br>${info(e.remarque, 70)}` : ""}</td></tr>`).join("") + `</table></div>`;
}
function initTco() {
  const vs = S.versions.filter(v => v.prix_htva).sort((a, b) => `${a.marque} ${a.modele}`.localeCompare(`${b.marque} ${b.modele}`) || a.prix_htva - b.prix_htva);
  const parMarque = {};
  vs.forEach(v => (parMarque[v.marque] ||= []).push(v));
  $("#t-version").innerHTML = Object.entries(parMarque).map(([m, l]) => `<optgroup label="${esc(m)}">${l.map(v => `<option value="${v.id}">${esc(v.modele)} – ${esc(v.motorisation)}${v.finition ? " – " + esc(v.finition) : ""} (${eur(v.prix_htva)} HTVA)</option>`).join("")}</optgroup>`).join("");
  const marques = [...new Set(S.entretien.map(e => e.marque).filter(x => x && x !== "*"))].sort();
  $("#e-marque").insertAdjacentHTML("beforeend", marques.map(m => `<option>${esc(m)}</option>`).join(""));
  // Valeurs fiscales sourcées
  { const an = String(new Date().getFullYear()); if ([...$("#t-annee").options].some(o => o.value === an)) $("#t-annee").value = an; }
  $("#t-deduc").value = fisc(`deductibilite_ev_${$("#t-annee").value}_pct`, "");
  $("#t-annee").addEventListener("change", () => { $("#t-deduc").value = fisc(`deductibilite_ev_${$("#t-annee").value}_pct`, ""); rendreTco(); });
  $("#t-isoc").value = fisc("isoc_taux_pct", "");
  $("#t-co2").value = fiscAn("co2_solidarite_min_mois", "");
  const majBur = () => { $("#t-pbur").value = Math.max(0, 100 - (+$("#t-pdom").value || 0) - (+$("#t-ppub").value || 0)); };
  ["#t-pdom", "#t-ppub"].forEach(x => $(x).addEventListener("input", majBur)); majBur();
  $("#t-version").addEventListener("change", () => preremplirTco(true));
  ["#t-km", "#t-duree"].forEach(s => $(s).addEventListener("change", () => preremplirTco(false)));
  const remplirRegion = () => { const r = $("#t-region").value; const t = fisc(`taxe_circulation_ev_${r}_an`); if (t != null) $("#t-taxes").value = t; const m = fisc(`tmc_ev_${r}`); $("#t-tmc").value = m != null ? m : 0;
    const c = S.fiscalite[`creg_tarif_kwh_tvac_${r}`]; $("#t-creg").value = c ? fisc(`creg_tarif_kwh_tvac_${r}`) : 0.30;
    $("#t-creg").title = c ? `${c.libelle} – ${c.periode} – ${c.remarque}` : "hypothèse : tarif CREG non chargé"; };
  $("#t-region").addEventListener("change", () => { remplirRegion(); rendreTco(); });
  $$("#tab-tco .calc input, #tab-tco .calc select").forEach(e => e.addEventListener("input", rendreTco));
  ["#e-km", "#e-marque", "#e-type"].forEach(s => $(s).addEventListener("input", rendreEntretien));
  $("#t-ajout").addEventListener("click", () => { SCEN.push(scenarioCourant()); localStorage.setItem("tco", JSON.stringify(SCEN)); rendreScen(); });
  $("#t-vider").addEventListener("click", () => { SCEN = []; localStorage.setItem("tco", "[]"); rendreScen(); });
  try { SCEN = JSON.parse(localStorage.getItem("tco") || "[]"); } catch { SCEN = []; }
  $("#tco-defs").innerHTML = S.tco.length ? `<table class="data"><tr><th>Niveau</th><th>Contenu</th><th>Source</th></tr>${S.tco.map(d => `<tr><th>${esc(d.niveau)}</th><td><b>${esc(d.libelle)}</b><br>${esc(d.contenu)}${d.remarque ? `<br><span class="small">${esc(d.remarque)}</span>` : ""}</td><td class="small">${lien(d.url, "source")}</td></tr>`).join("")}</table>` : `<p class="hint">Définitions en cours de relevé.</p>`;
  $("#t-fisc-src").innerHTML = Object.values(S.fiscalite).length ? `<b>Paramètres fiscaux utilisés</b><ul>${Object.values(S.fiscalite).map(f => `<li>${esc(f.libelle)} : <b>${esc(String(f.valeur))} ${esc(f.unite)}</b> (${esc(f.periode)}) ${lien(f.url, "source")}${f.remarque ? ` – <span class="small">${esc(f.remarque)}</span>` : ""}</li>`).join("")}</ul>` : "";
  remplirRegion();
  preremplirTco(true); rendreEntretien(); rendreScen(); rendreRegions();
}
function ouvrirTco(id) { onglet("tco"); $("#t-version").value = id; preremplirTco(true); $("#tab-tco").scrollIntoView(); }
function offrePour(v) {
  const rf = S.offres.filter(o => o.type_contrat === "renting_financier" && o.loyer_htva && o.marque === v.marque && o.modele === v.modele);
  return rf.find(o => o.ligne && o.ligne === v.ligne) || rf.sort((a, b) => a.loyer_htva - b.loyer_htva)[0] || null;
}
function preremplirTco(nouveau) {
  const v = S.versions[+$("#t-version").value]; if (!v) return;
  const km = +$("#t-km").value;
  if (nouveau) {
    const o = offrePour(v);
    if (o) { $("#t-mode").value = "loyer"; $("#t-loyer").value = o.loyer_htva; $("#t-acompte").value = o.acompte_htva || 0; if (o.oa_pct) $("#t-oa").value = o.oa_pct; if (o.duree_mois && [36, 48, 60, 72].includes(o.duree_mois)) $("#t-duree").value = o.duree_mois; S.tcoOffre = o; }
    else { $("#t-mode").value = "taux"; $("#t-loyer").value = ""; $("#t-acompte").value = 0; S.tcoOffre = null; }
    $("#t-catval").value = Math.round(v.prix_tvac || v.prix_htva * TVA);
    const op = offreOperationnelle(v); S.opOffre = op;
    if (op && $("#f-op-assur")) { // services inclus d'après le texte publié de l'offre
      const r = `${op.remarque || ""} ${op.version || ""}`.toLowerCase();
      $("#f-op-ent").checked = /entretien/.test(r); $("#f-op-pneus").checked = /pneu/.test(r);
      $("#f-op-assur").checked = /assurance|\brc\b|perfecta/.test(r) && !/assurance (non comprise|en option)/.test(r); $("#f-op-taxes").checked = /tax|tmc/.test(r);
    }
    if ($("#f-op-loyer")) { $("#f-op-loyer").value = op ? op.loyer_htva : ""; $("#f-op-loyer").title = op ? `offre publiée : ${op.organisme || op.marque} – ${op.version_offre || op.version || ""} (${op.duree_mois || "?"} mois)` : "aucune offre de leasing opérationnel publiée pour ce modèle"; }
    $("#t-conso").value = v.conso_kwh_100km || 17;
    $("#t-conso").title = v.conso_kwh_100km ? "consommation WLTP officielle" : "consommation non publiée : 17 kWh/100 km (hypothèse)";
  }
  const n = +$("#t-duree").value;
  const chiffre = e => e.prix != null && (!e.km_an || e.km_an === km) && (!e.duree_mois || e.periodicite !== "total" || e.duree_mois === n);
  const fs = formulesPour(v.marque, v.modele).filter(chiffre);
  const autres = S.entretien.filter(chiffre).filter(e => !fs.includes(e));
  const opt = e => `<option value="${e.id}">${esc(e.fournisseur)} – ${esc(e.produit)}${e.modeles && e.modeles !== "*" ? " (" + esc(e.modeles.replace(/\|/g, ", ")) + ")" : ""}${e.km_an ? " – " + nb(e.km_an) + " km/an" : ""}${e.duree_mois ? " – " + e.duree_mois + " mois" : ""} : ${eur(entretienMensuelHtva(e, n), 2)}/mois HTVA</option>`;
  $("#t-entretien").innerHTML = `<option value="">— saisie manuelle / aucune —</option>` +
    (fs.length ? `<optgroup label="Formules publiées pour ${esc(v.marque)}">${fs.map(opt).join("")}</optgroup>` : "") +
    (autres.length ? `<optgroup label="Autres marques (pour comparaison)">${autres.map(opt).join("")}</optgroup>` : "");
  $("#t-entretien").value = fs.length ? fs[0].id : "";
  rendreTco();
}
const COEF_AGE = () => String(S.fiscalite.atn_coef_age?.valeur || "100|94|88|82|76|70").split("|").map(Number);
function parametresTco() {
  const v = S.versions[+$("#t-version").value]; if (!v) return null;
  const val = id => $(id).value === "" ? null : +$(id).value;
  return {
    v, km: +$("#t-km").value, n: +$("#t-duree").value, mode: $("#t-mode").value,
    loyer: val("#t-loyer") || 0, ac: val("#t-acompte") || 0, oaPct: val("#t-oa") || 0, taux: val("#t-taux") || 0,
    entSel: $("#t-entretien").value === "" ? null : S.entretien[+$("#t-entretien").value], entManuel: val("#t-ent-manuel"),
    pneus: val("#t-pneus") || 0, assur: val("#t-assur") || 0, taxes: val("#t-taxes") || 0, tmc: val("#t-tmc") || 0,
    conso: val("#t-conso") || 0, kwh: val("#t-kwh") || 0, rec: Math.min(100, Math.max(0, val("#t-tvarec") || 0)) / 100,
    pdom: Math.max(0, val("#t-pdom") || 0) / 100, ppub: Math.max(0, val("#t-ppub") || 0) / 100, creg: val("#t-creg") || 0, kwhpub: val("#t-kwhpub") || 0,
    revente: val("#t-revente"),
    deduc: val("#t-deduc") == null ? null : Math.min(100, Math.max(0, val("#t-deduc"))) / 100, isoc: val("#t-isoc") == null ? null : val("#t-isoc") / 100,
    co2: val("#t-co2") || 0, atnRej: (val("#t-atnrej") || 0) / 100,
    catval: val("#t-catval") || v.prix_tvac || v.prix_htva * TVA, contrib: val("#t-contrib") || 0, marginal: (val("#t-marginal") || 0) / 100,
  };
}
function loyerCalcule(prix, ac, oa, n, taux) {
  const r = (1 + taux / 100) ** (1 / 12) - 1;
  const annu = Array.from({ length: n }, (_, t) => (1 + r) ** -t).reduce((a, b) => a + b, 0);
  return (prix - ac - oa * (1 + r) ** -n) / annu;
}
function entretienPourDuree(e, n) {
  if (!e || e.periodicite !== "total" || e.duree_mois === n) return e;
  return S.entretien.find(x => x.fournisseur === e.fournisseur && x.produit === e.produit && x.modeles === e.modeles && x.km_an === e.km_an && x.duree_mois === n) || null;
}
function simuler(P, n = P.n, forcerTaux = false, autoEntretien = false) {
  const prix = P.v.prix_htva, oa = prix * P.oaPct / 100;
  const calc = forcerTaux || P.mode === "taux";
  const loyer = calc ? loyerCalcule(prix, P.ac, oa, n, P.taux) : P.loyer;
  let e = P.entManuel != null ? null : entretienPourDuree(P.entSel, n);
  if (!e && P.entManuel == null && autoEntretien) e = formulesPour(P.v.marque, P.v.modele).find(x => x.prix != null && (!x.km_an || x.km_an === P.km) && (x.periodicite !== "total" || x.duree_mois === n)) || null;
  const entM = P.entManuel != null ? P.entManuel : e ? entretienMensuelHtva(e, n) || 0 : ((P.entSel && n !== P.n) || autoEntretien ? null : 0);
  const coefs = COEF_AGE(), atnMin = fiscAn("atn_min_an", 0), atnPct = fisc("atn_pct_ev", 4) / 100;
  const fiscOk = P.deduc != null && P.isoc != null;
  const annees = [];
  for (let y = 1; y <= Math.ceil(n / 12); y++) {
    const m = Math.min(12, n - 12 * (y - 1));
    const fin = loyer * m + (y === 1 ? P.ac : 0);
    const ent = (entM || 0) * m, pneus = P.pneus * m / 12, assur = P.assur * m / 12, taxes = P.taxes * m / 12 + (y === 1 ? P.tmc : 0);
    const kwhTot = P.km * m / 12 * P.conso / 100, pbur = Math.max(0, 1 - P.pdom - P.ppub);
    const eDom = kwhTot * P.pdom * P.creg;              // remboursement au conducteur : pas de TVA récupérable
    const ePub = kwhTot * P.ppub * P.kwhpub / TVA, eBur = kwhTot * pbur * P.kwh;
    const energie = eDom + ePub + eBur;
    const tvaNr = (fin + ent + pneus + ePub + eBur) * 0.21 * (1 - P.rec);
    const co2 = P.co2 * m;
    const tco1 = fin + ent + pneus + assur + taxes + energie + tvaNr + co2;
    const coef = coefs[Math.min(y - 1, coefs.length - 1)] / 100;
    const atnCalc = P.catval * 6 / 7 * atnPct * coef;
    const atnBrut = Math.max(atnMin, atnCalc) * m / 12;
    const atn = Math.max(0, atnBrut - P.contrib * m);
    const nonDeduc = fiscOk ? P.isoc * (1 - P.deduc) * (tco1 - co2) : null;
    const atnTax = fiscOk ? P.isoc * P.atnRej * atn : null;
    const tco2 = fiscOk ? tco1 + nonDeduc + atnTax : null;
    const tco3 = fiscOk ? tco2 - P.isoc * tco1 : null;
    annees.push({ y, m, fin, ent, pneus, assur, taxes, energie, eDom, ePub, eBur, tvaNr, co2, tco1, coef, atnCalc: atnCalc * m / 12, atnBrut, atnMinApplique: atnMin > atnCalc, atn, impotConducteur: atn * P.marginal, contrib: P.contrib * m, nonDeduc, atnTax, tco2, tco3 });
  }
  const tot = k => annees.reduce((a, x) => a + (x[k] || 0), 0);
  const T = {}; ["fin", "ent", "pneus", "assur", "taxes", "energie", "eDom", "ePub", "eBur", "tvaNr", "co2", "tco1", "atnCalc", "atnBrut", "atn", "impotConducteur", "contrib", "nonDeduc", "atnTax", "tco2", "tco3"].forEach(k => T[k] = tot(k));
  return { n, loyer, calc, oa, entM, entForm: e, entIncomplet: entM == null, annees, T, fiscOk };
}
function calculTco() {
  const P = parametresTco(); if (!P) return null;
  const R = simuler(P);
  const n = R.n, T = R.T;
  return { v: P.v, n, km: P.km, loyer: R.loyer, loyerCalc: R.calc, oa: R.oa, fiscOk: R.fiscOk, ent: (R.entM || 0),
    fin: T.fin / n, pneus: T.pneus / n, assur: T.assur / n, taxes: T.taxes / n, energie: T.energie / n, tvaNr: T.tvaNr / n, co2: T.co2 / n,
    tco1: T.tco1 / n, nonDeduc: R.fiscOk ? T.nonDeduc / n : null, atnTax: R.fiscOk ? T.atnTax / n : null, tco2: R.fiscOk ? T.tco2 / n : null, tco3: R.fiscOk ? T.tco3 / n : null,
    atnAn: R.annees[0].atnBrut / R.annees[0].m * 12, R, P };
}
function rendreTco() {
  const c = calculTco(); if (!c) return;
  if (typeof exempleGuide === "function") exempleGuide();
  const kmMois = c.km / 12, R = c.R, P = c.P;
  const k = (v, l, s = "") => `<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div>${s ? `<div class="small">${s}</div>` : ""}</div>`;
  const o = S.tcoOffre;
  $("#t-resultat").innerHTML =
    k(eur(c.tco1), "<b>TCO1</b> par mois (moyenne)", `financement ${eur(c.fin)} + entretien ${eur(c.ent)} + pneus ${eur(c.pneus)} + assurance ${eur(c.assur)} + taxes ${eur(c.taxes)} + énergie ${eur(c.energie)} + TVA non récupérable ${eur(c.tvaNr)} + cotisation CO2 ${eur(c.co2, 2)}`) +
    k(c.fiscOk ? eur(c.tco2) : "—", "<b>TCO2</b> par mois", c.fiscOk ? `TCO1 + impôt sur frais non déductibles ${eur(c.nonDeduc)} + impôt sur ATN rejeté ${eur(c.atnTax)}` : "Renseignez la déductibilité et le taux d'impôt.") +
    k(c.fiscOk ? eur(c.tco3) : "—", "<b>TCO3</b> par mois", "TCO2 moins l'économie d'impôt sur les frais déductibles et la cotisation CO2") +
    k(eur(c.tco1 / kmMois, 3), "TCO1 par km") +
    k(eur(R.T.tco1), `TCO1 sur ${c.n / 12} ans`, c.fiscOk ? `TCO2 ${eur(R.T.tco2)} · TCO3 ${eur(R.T.tco3)} · + option d'achat ${eur(c.oa)} HTVA en fin de contrat` : "") +
    k(eur(c.atnAn), "ATN annuel du conducteur (1re année)", `impôt estimé du conducteur : ${eur(R.annees[0].impotConducteur / R.annees[0].m)}/mois`) +
    k(eur(c.loyer), c.loyerCalc ? "loyer calculé (hypothèse de taux)" : "loyer saisi", o && !c.loyerCalc ? `offre : ${esc(o.organisme || o.marque)} – ${esc(o.version)} ${lien(o.url_source, "source")}` : "");
  const L = (lbl, key, f = x => eur(x)) => `<tr><th>${lbl}</th>${R.annees.map(a => `<td class="n">${a[key] == null ? "—" : f(a[key])}</td>`).join("")}<td class="n"><b>${R.T[key] == null ? "—" : f(R.T[key])}</b></td></tr>`;
  $("#t-annees").innerHTML = `<tr><th></th>${R.annees.map(a => `<th class="n">Année ${a.y}${a.m < 12 ? ` (${a.m} mois)` : ""}</th>`).join("")}<th class="n">Total</th></tr>` +
    L("Financement (loyers + acompte)", "fin") + L("Entretien", "ent") + L("Pneus", "pneus") + L("Assurance", "assur") + L("Taxes (circulation + TMC/BIV)", "taxes") +
    L("Énergie", "energie") + L("&nbsp;&nbsp;dont domicile (tarif CREG)", "eDom") + L("&nbsp;&nbsp;dont bornes publiques (HTVA)", "ePub") + L("&nbsp;&nbsp;dont bureau (HTVA)", "eBur") +
    L("TVA non récupérable", "tvaNr") + L("Cotisation CO2", "co2") +
    `<tr class="total"><th>TCO1</th>${R.annees.map(a => `<td class="n">${eur(a.tco1)}</td>`).join("")}<td class="n">${eur(R.T.tco1)}</td></tr>` +
    (R.fiscOk ? L("Impôt sur frais non déductibles", "nonDeduc") + L("Impôt sur ATN rejeté", "atnTax") +
      `<tr class="total"><th>TCO2</th>${R.annees.map(a => `<td class="n">${eur(a.tco2)}</td>`).join("")}<td class="n">${eur(R.T.tco2)}</td></tr>` +
      `<tr class="total"><th>TCO3</th>${R.annees.map(a => `<td class="n">${eur(a.tco3)}</td>`).join("")}<td class="n">${eur(R.T.tco3)}</td></tr>` : "") +
    `<tr><th>Option d'achat (fin de contrat, HTVA)</th>${R.annees.map((a, i) => `<td class="n">${i === R.annees.length - 1 ? eur(R.oa) : ""}</td>`).join("")}<td class="n">${eur(R.oa)}</td></tr>`;
  $("#t-atn").innerHTML = `<tr><th></th>${R.annees.map(a => `<th class="n">Année ${a.y}</th>`).join("")}<th class="n">Total</th></tr>` +
    `<tr><th>Coefficient d'âge</th>${R.annees.map(a => `<td class="n">${nb(a.coef * 100)} %</td>`).join("")}<td></td></tr>` +
    L("ATN calculé (catalogue × 6/7 × 4 % × âge)", "atnCalc") +
    `<tr><th>ATN retenu (minimum légal appliqué ?)</th>${R.annees.map(a => `<td class="n">${eur(a.atnBrut)}${a.atnMinApplique ? " <span class='badge'>min.</span>" : ""}</td>`).join("")}<td class="n"><b>${eur(R.T.atnBrut)}</b></td></tr>` +
    L("− contribution personnelle", "contrib") + L("ATN imposable du conducteur", "atn") + L(`Impôt estimé du conducteur (${nb(P.marginal * 100)} %)`, "impotConducteur") +
    (R.fiscOk ? L(`Employeur : impôt sur la part rejetée (${nb(P.atnRej * 100)} %)`, "atnTax") : "");
  $("#t-atn-note").innerHTML = `ATN = valeur catalogue (TVAC, options comprises, remises non déduites) × 6/7 × ${nb(fisc("atn_pct_ev", 4))} % (électrique) × coefficient d'âge ; minimum légal ${eur(fiscAn("atn_min_an", 0))}/an en ${(fiscAnCle("atn_min_an") || "").slice(-4)} (appliqué aussi aux années suivantes tant que la valeur suivante n'est pas publiée dans data/fiscalite.csv). La contribution personnelle du conducteur est déduite de l'ATN. L'impôt du conducteur est une estimation au taux marginal saisi (cotisations sociales non comprises).`;
  // Fin de contrat et budget mobilité
  const gain = P.revente != null ? P.revente - R.oa : null;
  const budget = budgetMobilite(c);
  $("#t-fin").innerHTML =
    k(eur(R.oa), "option d'achat à payer en fin de contrat (HTVA)") +
    (P.revente != null ? k(eur(gain), gain >= 0 ? "gain si vous levez l'option puis revendez" : "perte si vous levez l'option puis revendez", `revente ${eur(P.revente)} − option ${eur(R.oa)}`) +
      k(eur(R.T.tco1 + R.oa - P.revente), "coût net du contrat (TCO1 + option − revente)", `soit ${eur((R.T.tco1 + R.oa - P.revente) / c.n)}/mois`)
      : k("—", "lever l'option ou restituer ?", "saisissez une valeur de revente (votre estimation ou une offre de reprise) pour comparer")) +
    budget;
  // Comparaison 3-4-5-6 ans
  const D = [36, 48, 60, 72].map(n => ({ n, R: simuler(P, n, n !== P.n || P.mode === "taux", true) }));
  const best = f => Math.min(...D.map(d => f(d)).filter(x => x != null && isFinite(x)));
  const ligne = (lbl, f, fmt = x => eur(x)) => { const b = best(f); return `<tr><th>${lbl}</th>${D.map(d => { const x = f(d); return `<td class="n ${x === b ? "best" : ""}">${x == null || !isFinite(x) ? "—" : fmt(x)}</td>`; }).join("")}</tr>`; };
  $("#t-durees").innerHTML = `<tr><th></th>${D.map(d => `<th class="n">${d.n / 12} ans</th>`).join("")}</tr>` +
    `<tr><th>Loyer mensuel HTVA</th>${D.map(d => `<td class="n">${eur(d.R.loyer)}${d.R.calc ? "" : " <span class='badge'>devis</span>"}</td>`).join("")}</tr>` +
    `<tr><th>Entretien €/mois</th>${D.map(d => `<td class="n">${d.R.entIncomplet ? "<span class='small'>pas de prix publié pour cette durée et ce kilométrage</span>" : eur(d.R.entM, 2) + (d.R.entForm ? `<br><span class="small">${esc(d.R.entForm.produit)}</span>` : "")}</td>`).join("")}</tr>` +
    ligne("TCO1 par mois", d => d.R.T.tco1 / d.n) + ligne("TCO2 par mois", d => d.R.fiscOk ? d.R.T.tco2 / d.n : null) + ligne("TCO3 par mois", d => d.R.fiscOk ? d.R.T.tco3 / d.n : null) +
    ligne("TCO1 par km", d => d.R.T.tco1 / (P.km * d.n / 12), x => eur(x, 3)) +
    ligne("TCO1 total", d => d.R.T.tco1) + `<tr><th>Option d'achat en fin de contrat</th>${D.map(d => `<td class="n">${eur(d.R.oa)}</td>`).join("")}</tr>` +
    ligne("ATN total du conducteur", d => d.R.T.atn) + ligne("Impôt estimé du conducteur", d => d.R.T.impotConducteur);
  rendreFinancement(c);
  rendreProfils(c);
}

/* ---------------- Comparaison des formules de financement ---------------- */
function offreOperationnelle(v) {
  return S.offres.filter(o => o.type_contrat === "leasing_operationnel" && o.loyer_htva && o.marque === v.marque && o.modele === v.modele)
    .sort((a, b) => (a.ligne === v.ligne ? -1 : 0) - (b.ligne === v.ligne ? -1 : 0) || a.loyer_htva - b.loyer_htva)[0] || null;
}
function comparerFinancements(c) {
  const P = c.P, R = c.R, n = c.n, T = R.T;
  const val = id => $(id).value === "" ? null : +$(id).value;
  const vnr = 0.21 * (1 - P.rec), fiscOk = R.fiscOk, isoc = fiscOk ? P.isoc : 0, deduc = P.deduc ?? 1;
  const dM = (1 + (val("#f-actu") || 0) / 100) ** (1 / 12) - 1;
  const rev = P.revente, prix = P.v.prix_htva;
  const tvaServ = (T.ent + T.pneus + T.ePub + T.eBur) * vnr;
  const commun = T.ent + T.pneus + T.assur + T.taxes + T.energie + T.co2 + tvaServ;
  const mk = (cle, nom) => ({ cle, nom, cash: Array(n + 1).fill(0), ded: Array(n + 1).fill(0), fin: 0, autres: 0, fin_lbl: "", fin_mt: null, impotFin: 0, sansRevente: false, ok: true });
  const frais = (f, exclu = 0) => { // frais communs, répartis sur la durée ; la cotisation CO2 est déductible à 100 %
    const tot = commun - exclu; f.autres = tot;
    for (let t = 1; t <= n; t++) { f.cash[t] += tot / n; f.ded[t] += ((tot - T.co2) * deduc + T.co2) / n; }
  };
  const revente = (f, base) => { // fin de période pour une voiture détenue (base = valeur comptable ou option payée)
    if (rev == null) return;
    f.cash[n] -= rev; const pv = rev - base; f.impotFin = isoc * pv * deduc; f.cash[n] += f.impotFin;
  };
  const F = [];
  // 1. Renting financier
  const rf = mk("rf", "Renting financier");
  rf.cash[0] += P.ac * (1 + vnr); rf.ded[0] += P.ac * (1 + vnr) * deduc;
  for (let t = 1; t <= n; t++) { rf.cash[t] += R.loyer * (1 + vnr); rf.ded[t] += R.loyer * (1 + vnr) * deduc; }
  rf.fin = (P.ac + R.loyer * n) * (1 + vnr); frais(rf);
  if (rev == null) { rf.fin_lbl = `option d'achat ${eur(R.oa)} : lever ou restituer`; rf.sansRevente = true; }
  else if (rev > R.oa) { rf.cash[n] += R.oa; revente(rf, R.oa); rf.fin_lbl = `option levée (${eur(R.oa)}) puis revente ${eur(rev)}`; rf.fin_mt = R.oa - rev; }
  else { rf.fin_lbl = "restitution (revente estimée inférieure à l'option)"; rf.fin_mt = 0; }
  F.push(rf);
  // 2. Leasing opérationnel
  const lo = mk("lo", "Leasing opérationnel"), lop = val("#f-op-loyer");
  if (lop == null) { lo.ok = false; lo.fin_lbl = "saisissez le loyer d'un devis"; }
  else {
    const incE = $("#f-op-ent").checked, incP = $("#f-op-pneus").checked, incA = !!$("#f-op-assur")?.checked, incT = !!$("#f-op-taxes")?.checked;
    const exclTva = ((incE ? T.ent : 0) + (incP ? T.pneus : 0)) * vnr; // l'assurance et les taxes ne portent pas de TVA
    const exclu = (incE ? T.ent : 0) + (incP ? T.pneus : 0) + (incA ? T.assur : 0) + (incT ? T.taxes : 0);
    lo.manque = [incE && !T.ent ? "l'entretien" : "", incP && !T.pneus ? "les pneus" : ""].filter(Boolean);
    for (let t = 1; t <= n; t++) { lo.cash[t] += lop * (1 + vnr); lo.ded[t] += lop * (1 + vnr) * deduc; }
    lo.fin = lop * n * (1 + vnr); frais(lo, exclu + exclTva); lo.fin_lbl = "restitution de la voiture"; lo.fin_mt = 0;
  }
  F.push(lo);
  // 3 et 4. Crédit et achat comptant : la société est propriétaire
  const base = prix * (1 + vnr), amM = Math.max(1, val("#f-amort") || 5) * 12, dep = base / amM, depN = dep * Math.min(n, amM), vc = Math.max(0, base - depN);
  const proprio = (f) => {
    for (let t = 1; t <= Math.min(n, amM); t++) f.ded[t] += dep * deduc;
    frais(f);
    if (rev == null) { f.sansRevente = true; f.fin_lbl = `voiture conservée, valeur comptable ${eur(vc)}`; }
    else { revente(f, vc); f.fin_lbl = `revente ${eur(rev)} (valeur comptable ${eur(vc)})`; f.fin_mt = -rev; }
  };
  const cr = mk("cr", "Crédit"), apport = Math.min(base, val("#f-cr-apport") || 0), L = base - apport;
  const r = (1 + (val("#f-cr-taux") || 0) / 100) ** (1 / 12) - 1, pay = r ? L * r / (1 - (1 + r) ** -n) : L / n;
  let bal = L, interets = 0; const int100 = $("#f-int-100").checked;
  cr.cash[0] += apport;
  for (let t = 1; t <= n; t++) { const it = bal * r; bal -= pay - it; interets += it; cr.cash[t] += pay; cr.ded[t] += it * (int100 ? 1 : deduc); }
  cr.fin = apport + pay * n; cr.interets = interets; cr.mensualite = pay; proprio(cr); F.push(cr);
  const ac = mk("ac", "Achat comptant"); ac.cash[0] += base; ac.fin = base; proprio(ac); F.push(ac);
  // Synthèse par formule
  for (const f of F) {
    if (!f.ok) continue;
    f.decaisse = f.cash.reduce((a, b) => a + b, 0);
    f.ecoImpot = isoc * f.ded.reduce((a, b) => a + b, 0);
    f.net = f.decaisse - f.ecoImpot;
    f.va = f.cash.reduce((a, x, t) => a + (x - isoc * f.ded[t]) / (1 + dM) ** t, 0);
    f.pm = f.net / n;
  }
  return { F, n, fiscOk, rev, vc, base, dep, amM };
}
function rendreFinancement(c) {
  if (!$("#f-table")) return;
  const X = comparerFinancements(c), F = X.F, ok = F.filter(f => f.ok);
  const compar = ok.filter(f => !f.sansRevente);
  const best = k => compar.length > 1 ? Math.min(...compar.map(f => f[k])) : null;
  const cell = (f, k, fmt = x => eur(x)) => `<td class="n ${f.ok && !f.sansRevente && f[k] === best(k) ? "best" : ""}">${f.ok && f[k] != null ? fmt(f[k]) : "—"}</td>`;
  const row = (lbl, k, fmt, surligner = true) => `<tr><th>${lbl}</th>${F.map(f => surligner ? cell(f, k, fmt) : `<td class="n">${f.ok && f[k] != null ? (fmt || eur)(f[k]) : "—"}</td>`).join("")}</tr>`;
  $("#f-table").innerHTML = `<tr><th>Sur ${X.n} mois</th>${F.map(f => `<th class="n">${f.nom}</th>`).join("")}</tr>` +
    `<tr><th>Financement (TVA non récupérable comprise)</th>${F.map(f => `<td class="n">${f.ok ? eur(f.fin) : "—"}${f.cle === "cr" ? `<br><span class="small">${eur(f.mensualite)}/mois, dont intérêts ${eur(f.interets)}</span>` : ""}${f.cle === "ac" ? `<br><span class="small">payé à la commande</span>` : ""}</td>`).join("")}</tr>` +
    `<tr><th>Autres frais (énergie, taxes, assurance, CO2, entretien et pneus s'ils ne sont pas inclus)</th>${F.map(f => `<td class="n">${f.ok ? eur(f.autres) : "—"}</td>`).join("")}</tr>` +
    `<tr><th>Fin de période</th>${F.map(f => `<td class="n small">${esc(f.fin_lbl)}</td>`).join("")}</tr>` +
    row("Total décaissé (après revente éventuelle)", "decaisse") +
    (X.fiscOk ? row("Économie d'impôt des sociétés", "ecoImpot", null, false) : "") +
    row(X.fiscOk ? "<b>Coût net après impôt</b>" : "<b>Coût net</b> (avant impôt)", "net") +
    row(`Coût net actualisé (${nb(+$("#f-actu").value || 0)} %/an)`, "va") +
    row("Soit par mois (coût net)", "pm");
  const libres = F.filter(f => f.ok && f.sansRevente).map(f => f.nom);
  const b = compar.length > 1 ? compar.reduce((a, f) => f.va < a.va ? f : a) : null;
  $("#f-synthese").innerHTML = (b ? `<p>Avec ces hypothèses, la formule la moins chère en coût net actualisé est <b>${b.nom}</b>${compar.length > 1 ? ` (${eur(b.va)}, soit ${eur(Math.min(...compar.filter(f => f !== b).map(f => f.va)) - b.va)} de moins que la suivante)` : ""}.</p>` : "") +
    (X.rev == null ? `<p class="small">Saisissez une <a href="#t-revente">valeur de revente</a> pour comparer le crédit, l'achat comptant et la levée d'option : sans elle, la valeur de la voiture que vous gardez n'est pas comptée${libres.length ? ` (${libres.join(", ")})` : ""}.</p>` : "") +
    (F.find(f => f.cle === "lo" && !f.ok) ? `<p class="small">Leasing opérationnel : aucun loyer publié pour ce modèle ; saisissez celui d'un devis (bouton « ✉ Demander un devis » ci-dessous, type « leasing opérationnel »).</p>` : "") +
    (F.find(f => f.cle === "lo" && f.manque && f.manque.length) ? `<p><span class="badge relance">attention</span> Le loyer opérationnel inclut ${F.find(f => f.cle === "lo").manque.join(" et ")}, mais ${F.find(f => f.cle === "lo").manque.length > 1 ? "ces frais ne sont" : "ce frais n'est"} pas chiffré${F.find(f => f.cle === "lo").manque.length > 1 ? "s" : ""} pour les autres formules (0 € dans le calculateur ci-dessus). Saisissez une formule d'entretien et un budget pneus, sinon la comparaison avantage le renting, le crédit et l'achat.</p>` : "") +
    (X.fiscOk ? "" : `<p class="small">Renseignez la déductibilité et le taux d'ISOC ci-dessus pour obtenir le coût après impôt.</p>`) +
    `<p class="small">Crédit et achat comptant : prix ${eur(X.base)} (HTVA + TVA non récupérable), amortissement ${eur(X.dep * 12)}/an sur ${X.amM / 12} ans.</p>`;
}
function rendreRegions() {
  const R = S.regions || [];
  if (!R.length) { $("#t-regions").innerHTML = `<tr><td class="small">Relevé en cours.</td></tr>`; return; }
  const regs = [["bru", "Bruxelles-Capitale"], ["wal", "Wallonie"], ["fla", "Flandre"]];
  const rubs = [...new Set(R.map(r => r.rubrique))];
  $("#t-regions").innerHTML = `<tr><th>Rubrique (voiture 100 % électrique)</th>${regs.map(([, n]) => `<th>${n}</th>`).join("")}</tr>` +
    rubs.map(rub => `<tr><th>${esc(rub)}</th>${regs.map(([c]) => { const x = R.find(r => r.code === c && r.rubrique === rub); return `<td class="small">${x ? `<b>${typeof x.valeur === "number" ? nb(x.valeur, 2) : esc(x.valeur)}</b> ${esc(x.unite)}${x.periode ? `<br>${esc(x.periode)}` : ""}${x.regime_societe_leasing ? `<br><i>Sociétés / leasing :</i> ${esc(x.regime_societe_leasing)}` : ""}${x.remarque ? `<br>${esc(x.remarque)}` : ""}<br>${lien(x.url, "source")}` : "—"}</td>`; }).join("")}</tr>`).join("");
}
let SCEN = [];
function scenarioCourant() {
  const c = calculTco();
  return { nom: `${c.v.marque} ${c.v.modele} ${c.v.finition || c.v.motorisation}`, km: c.km, n: c.n, tco1: c.tco1, tco2: c.tco2, tco3: c.tco3, parKm: c.tco1 / (c.km / 12), ent: c.ent, loyer: c.loyer };
}
function rendreScen() {
  const t = $("#t-scen");
  if (!SCEN.length) { t.innerHTML = `<tr><td class="small">Aucun scénario gardé. Réglez le calculateur puis cliquez « + Garder ce scénario ».</td></tr>`; return; }
  const best = k => Math.min(...SCEN.map(x => x[k]).filter(x => x != null));
  const tot = k => SCEN.reduce((a, x) => a + (x[k] || 0) * (x.qte || 1), 0), nbv = SCEN.reduce((a, x) => a + (x.qte || 1), 0);
  t.innerHTML = `<tr><th>Scénario</th><th class="n">Véhicules</th><th class="n">km/an</th><th class="n">Durée</th><th class="n">Loyer</th><th class="n">Entretien</th><th class="n">TCO1</th><th class="n">TCO2</th><th class="n">TCO3</th><th class="n">TCO1 / km</th><th></th></tr>` +
    SCEN.map((x, i) => `<tr><td>${esc(x.nom)}</td><td class="n"><input type="number" min="1" step="1" value="${x.qte || 1}" data-sqte="${i}" class="qte" aria-label="Nombre de véhicules"></td><td class="n">${nb(x.km)}</td><td class="n">${x.n} mois</td><td class="n">${eur(x.loyer)}</td><td class="n">${eur(x.ent)}</td>
      ${["tco1", "tco2", "tco3"].map(kk => `<td class="n ${x[kk] === best(kk) && SCEN.length > 1 ? "best" : ""}">${eur(x[kk])}</td>`).join("")}
      <td class="n">${eur(x.parKm, 3)}</td><td><button class="btn small ghost" data-sdel="${i}">✕</button></td></tr>`).join("") +
    `<tr class="total"><th>Flotte : ${nbv} véhicule(s), par mois</th><td></td><td></td><td></td><td class="n">${eur(tot("loyer"))}</td><td class="n">${eur(tot("ent"))}</td><td class="n">${eur(tot("tco1"))}</td><td class="n">${SCEN.every(x => x.tco2 != null) ? eur(tot("tco2")) : "—"}</td><td class="n">${SCEN.every(x => x.tco3 != null) ? eur(tot("tco3")) : "—"}</td><td></td><td></td></tr>` +
    `<tr class="total"><th>Flotte, par an</th><td></td><td></td><td></td><td class="n">${eur(tot("loyer") * 12)}</td><td class="n">${eur(tot("ent") * 12)}</td><td class="n">${eur(tot("tco1") * 12)}</td><td class="n">${SCEN.every(x => x.tco2 != null) ? eur(tot("tco2") * 12) : "—"}</td><td class="n">${SCEN.every(x => x.tco3 != null) ? eur(tot("tco3") * 12) : "—"}</td><td></td><td></td></tr>`;
  $$("#t-scen [data-sqte]").forEach(inp => inp.addEventListener("change", () => { SCEN[+inp.dataset.sqte].qte = Math.max(1, Math.round(+inp.value || 1)); localStorage.setItem("tco", JSON.stringify(SCEN)); rendreScen(); }));
  $$("#t-scen [data-sdel]").forEach(b => b.addEventListener("click", () => { SCEN.splice(+b.dataset.sdel, 1); localStorage.setItem("tco", JSON.stringify(SCEN)); rendreScen(); }));
}
function rendreEntretien() {
  const km = +$("#e-km").value || 0, m = $("#e-marque").value, ty = $("#e-type").value;
  $("#t-ent-liste").innerHTML = tableEntretien(S.entretien.filter(e => (!km || !e.km_an || e.km_an === km) && (!m || e.marque === m) && (!ty || e.type_fournisseur === ty)));
  $("#t-org").innerHTML = S.organismes.length ? `<tr><th>Organisme</th><th>Produit</th><th>Contrat</th><th>Conditions publiées</th><th>Entretien</th><th>Exemple / prix publié</th><th>Source</th></tr>` +
    S.organismes.map(o => `<tr><td><b>${esc(o.fournisseur)}</b><br><span class="small">${esc(TYPES_F[o.type_fournisseur] || o.type_fournisseur)}</span></td><td>${esc(o.produit)}</td>
      <td>${esc(TYPES[o.type_contrat] || o.type_contrat)}</td><td class="small">${esc(o.conditions)}</td>
      <td class="small">${esc(o.entretien_possible)}${o.contenu_entretien ? " : " + esc(o.contenu_entretien) : ""}${o.prix_entretien ? `<br><b>${esc(o.prix_entretien)}</b>` : ""}</td>
      <td class="small">${esc(o.exemple_offre)}${o.validite ? `<br>${esc(o.validite)}` : ""}</td>
      <td class="small">${lien(o.url, "source")}<br>${dateFr(o.date_releve)}${o.remarque ? `<br>${info(o.remarque)}` : ""}${/^—|Plateformes/.test(o.fournisseur) ? "" : `<br><button class="btn small ghost" data-dorg="${esc(o.fournisseur)}">✉ Demander un devis</button>`}</td></tr>`).join("") : `<tr><td class="small">Relevé en cours.</td></tr>`;
  $$("#t-org [data-dorg]").forEach(b => b.addEventListener("click", () => { const c = calculTco(); ouvrirDemande({ org: b.dataset.dorg, version: c ? c.v.id : undefined, km: c ? c.km : undefined, duree: c ? c.n : undefined }); }));
}

/* ---------------- Bornes ---------------- */
function initBornes() {
  const vs = modeles().filter(m => m.batt).sort((a, b) => a.cle.localeCompare(b.cle));
  $("#b-voiture").innerHTML = `<option value="60">Batterie de 60 kWh (générique)</option>` + vs.map(m => `<option value="${m.batt}">${esc(m.marque)} ${esc(m.modele)} – ${nb(m.batt, 1)} kWh</option>`).join("");
  $$("#tab-bornes .calc input, #tab-bornes .calc select").forEach(e => e.addEventListener("input", rendreBornes));
  rendreBornes();
}
function rendreBornes() {
  const racc = $("#b-racc").value, pRacc = parseFloat(racc);
  const batt = +$("#b-voiture").value, ac = +$("#b-ac").value || 11;
  const p = Math.min(pRacc, ac), km = +$("#b-km").value || 0, conso = +$("#b-conso").value || 0, kwh = +$("#b-kwh").value || 0;
  const eAn = km * conso / 100, coutAn = eAn * kwh, tva = +$("#b-tva").value;
  const h = batt * 0.9 / p; // 10 → 100 %
  $("#b-resultat").innerHTML = `
    <div class="kpi"><div class="v">${nb(p, 1)} kW</div><div class="l">puissance utile (min. raccordement / chargeur AC)</div></div>
    <div class="kpi"><div class="v">${nb(Math.floor(h))} h ${nb(Math.round((h % 1) * 60))}</div><div class="l">recharge 10 → 100 % (${nb(batt, 1)} kWh, approx.)</div></div>
    <div class="kpi"><div class="v">${nb(p * 1, 1)} kWh/h ≈ ${nb(p / (conso || 17) * 100)} km/h</div><div class="l">autonomie récupérée par heure</div></div>
    <div class="kpi"><div class="v">${nb(eAn)} kWh</div><div class="l">énergie par an</div></div>
    <div class="kpi"><div class="v">${eur(coutAn)}</div><div class="l">coût annuel de l'électricité (TVAC)</div></div>
    ${racc === "7.4t" ? `<div class="kpi"><div class="l">En 230 V triphasé, la puissance dépend de la borne : demandez la confirmation à l'électricien.</div></div>` : ""}`;
  $("#t-bornes").innerHTML = `<tr><th>Fournisseur</th><th>Offre / borne</th><th>Catégorie</th><th class="n">Puissance max</th><th class="n">Prix publié</th><th class="n">Prix TVAC (estim.)</th><th>Installation</th><th>Inclus</th><th>Remb. employeur</th><th>Source</th></tr>` +
    [...S.bornes].sort((a, b) => (a.prix ?? 1e9) - (b.prix ?? 1e9)).map(b => {
      const ttc = b.prix == null ? null : b.base_prix === "HTVA" ? b.prix * tva : b.prix;
      const lim = b.puissance_max_kw && b.puissance_max_kw > pRacc ? ` <span class="small">(limitée à ${nb(pRacc, 1)} kW ici)</span>` : "";
      return `<tr><td><b>${esc(b.fournisseur)}</b></td><td>${esc(b.offre)}<br><span class="small">${esc(b.borne)}</span></td>
        <td>${{ marque: "Marque", energeticien: "Énergéticien", installateur: "Installateur", leasing: "Société de leasing" }[b.categorie] || esc(b.categorie)}</td>
        <td class="n">${b.puissance_max_kw ? nb(b.puissance_max_kw) + " kW" + lim : "—"}</td>
        <td class="n">${b.prix != null ? eur(b.prix) + " " + esc(b.base_prix) : '<span class="badge">sur devis</span>'}</td>
        <td class="n">${eur(ttc)}</td><td>${esc(b.installation_incluse)}</td><td class="small">${esc(b.inclus)}</td>
        <td class="small">${esc(b.remboursement_employeur)}</td>
        <td class="small">${lien(b.url, "source")}<br>${dateFr(b.date_releve)}<br>${info(b.remarque, 60)}</td></tr>`;
    }).join("");
}

/* ---------------- Dossier de décision (document imprimable) ---------------- */
function ouvrirDossier() {
  const c = calculTco(); if (!c) return;
  rendreTco();
  const v = c.v, P = c.P, R = c.R, n = c.n;
  const tab = sel => { const e = $(sel); return e && e.innerHTML.trim() ? `<table class="data">${e.innerHTML}</table>` : ""; };
  const kpis = sel => { const e = $(sel); return e ? `<div class="kpis">${e.innerHTML}</div>` : ""; };
  const reg = { bru: "Bruxelles", wal: "Wallonie", fla: "Flandre" }[$("#t-region").value] || "";
  const ent = $("#t-entretien").selectedOptions[0]?.textContent || "";
  const hyp = [
    ["Véhicule", `${v.marque} ${v.modele} – ${v.motorisation}${v.finition ? " – " + v.finition : ""}`],
    ["Prix catalogue", `${eur(v.prix_tvac)} TVAC · ${eur(v.prix_htva)} HTVA · valeur catalogue ATN ${eur(P.catval)}`],
    ["Source du prix", `${SRC[v.type_source] || v.type_source || ""} ${v.date_tarif ? "du " + dateFr(v.date_tarif) : ""} ${v.url_source || ""}`],
    ["Durée et kilométrage", `${n} mois · ${nb(P.km)} km/an`],
    ["Financement", R.calc ? `loyer calculé à ${nb(P.taux, 1)} % (hypothèse) : ${eur(R.loyer)}/mois HTVA` : `loyer de l'offre ou du devis : ${eur(R.loyer)}/mois HTVA${S.tcoOffre ? ` (${S.tcoOffre.organisme || S.tcoOffre.marque}, ${S.tcoOffre.url_source || ""})` : ""}`],
    ["Acompte et option d'achat", `${eur(P.ac)} · option ${nb(P.oaPct, 1)} % = ${eur(R.oa)} HTVA`],
    ["Entretien", P.entManuel != null ? `${eur(P.entManuel, 2)}/mois (saisi)` : ent],
    ["Pneus, assurance, taxes", `${eur(P.pneus)}/an · ${eur(P.assur)}/an · ${eur(P.taxes)}/an + TMC/BIV ${eur(P.tmc)} (${reg})`],
    ["Énergie", `${nb(P.conso, 1)} kWh/100 km · domicile ${nb(P.pdom * 100)} % au forfait ${nb(P.creg, 4)} €/kWh · public ${nb(P.ppub * 100)} % à ${nb(P.kwhpub, 2)} €/kWh · bureau à ${nb(P.kwh, 2)} €/kWh`],
    ["Fiscalité", `TVA récupérée ${nb(P.rec * 100)} % · déductibilité ${P.deduc == null ? "—" : nb(P.deduc * 100, 1) + " %"} · ISOC ${P.isoc == null ? "—" : nb(P.isoc * 100) + " %"} · ATN rejeté ${nb(P.atnRej * 100)} % · cotisation CO2 ${eur(P.co2, 2)}/mois · taux marginal du conducteur ${nb(P.marginal * 100)} %`],
    ["Valeur de revente estimée", P.revente != null ? eur(P.revente) + " HTVA" : "non saisie"],
  ];
  const devis = (typeof DEVIS !== "undefined" ? DEVIS : []).filter(d => +d.loyer);
  const tDevis = devis.length ? `<table class="data"><tr><th>Organisme</th><th>Véhicule</th><th>Statut</th><th class="n">Durée</th><th class="n">Acompte</th><th class="n">Loyer HTVA</th><th class="n">Option d'achat</th><th class="n">Entretien/mois</th><th class="n">Coût actualisé</th><th>Validité</th></tr>${devis.map(d => { const r = calculDevis(d); return `<tr><td>${esc(d.organisme)}</td><td>${esc(d.vehicule)}</td><td>${esc(d.statut)}</td><td class="n">${esc(d.duree)} mois</td><td class="n">${eur(+d.acompte)}</td><td class="n">${eur(+d.loyer)}</td><td class="n">${eur(r.oa)}</td><td class="n">${eur(+d.entretien || 0)}</td><td class="n">${eur(r.va)}</td><td>${esc(d.validite || "")}</td></tr>`; }).join("")}</table>` : "<p class='small'>Aucun devis saisi dans le simulateur.</p>";
  const lienSim = lienPartage({ t: etatTco() });
  const css = new URL($("link[rel=stylesheet]").getAttribute("href"), location.href).href;
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dossier de décision – ${esc(v.marque)} ${esc(v.modele)}</title><link rel="stylesheet" href="${css}">
<style>body{background:#fff;color:#1c2330;padding:24px;max-width:1100px;margin:auto;font-size:13px}.dossier h1{font-size:22px;margin:0 0 4px}.dossier h2{font-size:16px;margin:22px 0 6px;border-bottom:1px solid #ccd;padding-bottom:3px}
.dossier table.data{width:100%;border-collapse:collapse;margin:4px 0}.dossier table.data th,.dossier table.data td{border-bottom:1px solid #e2e6ec;padding:3px 6px;text-align:left}.dossier .n{text-align:right}
.dossier .kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}.dossier .kpi{border:1px solid #e2e6ec;border-radius:8px;padding:8px}.dossier .kpi .v{font-size:18px;font-weight:700}
.dossier .hyp th{width:220px;vertical-align:top}.noprint{margin-bottom:12px}@media print{.noprint{display:none}body{padding:0}}</style></head>
<body class="dossier"><div class="noprint"><button onclick="print()">🖨 Imprimer / enregistrer en PDF</button></div>
<h1>Dossier de décision – ${esc(v.marque)} ${esc(v.modele)}</h1>
<p class="small">Établi le ${dateFr(AUJ)} avec le comparatif « Voitures électriques · renting financier · Belgique ». Rouvrir et modifier cette simulation : <a href="${esc(lienSim)}">lien</a>.</p>
<h2>1. Synthèse</h2>${kpis("#t-resultat")}
<h2>2. Hypothèses</h2><table class="data hyp">${hyp.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</table>
<h2>3. Coût année par année</h2>${tab("#t-annees")}
<h2>4. Comparaison des durées</h2>${tab("#t-durees")}
<h2>5. Renting, leasing opérationnel, crédit ou achat comptant</h2>${tab("#f-table")}<div>${$("#f-synthese")?.innerHTML || ""}</div>
<h2>6. Fin de contrat et budget mobilité</h2>${kpis("#t-fin")}
<h2>7. Avantage de toute nature du conducteur</h2>${tab("#t-atn")}<p class="small">${$("#t-atn-note")?.innerHTML || ""}</p>
<h2>8. Devis reçus et demandés</h2>${tDevis}
<h2>9. Paramètres fiscaux et sources</h2><div class="small">${$("#t-fisc-src")?.innerHTML || ""}</div>
<p class="small" style="margin-top:20px">Document d'aide à la décision : les prix et offres viennent des sites officiels belges des marques à la date indiquée ; les paramètres fiscaux des sources citées. Il ne constitue ni une offre ni un conseil fiscal ; à valider avec votre comptable.</p>
</body></html>`;
  const w = window.open("", "_blank");
  if (!w) { alerte("Autorisez les fenêtres pop-up pour ouvrir le dossier."); return; }
  w.document.open(); w.document.write(html); w.document.close();
}

/* ---------------- Guide ---------------- */
function remplirGuide() {
  const F = S.fiscalite || {};
  $$("[data-f]").forEach(e => { const f = F[e.dataset.f]; e.textContent = f ? (typeof f.valeur === "number" ? nb(f.valeur, f.valeur % 1 ? 2 : 0) : f.valeur) : "?"; if (f) e.title = `${f.libelle} (${f.periode})`; });
  $$("[data-fsrc]").forEach(e => { const f = F[e.dataset.fsrc]; e.innerHTML = f && f.url ? `(${lien(f.url, "source")})` : ""; });
  $$("[data-frem]").forEach(e => { const f = F[e.dataset.frem]; e.textContent = f ? (f.remarque || "").split(";").slice(0, 1).join("") : ""; });
  const pct = fisc("atn_pct_ev", 4) / 100, mini = fiscAn("atn_min_an", 0), coefs = COEF_AGE();
  $$("#g-seuil, .g-seuil").forEach(e => e.textContent = eur(mini / (6 / 7 * pct)));
  const ex = [35000, 45000, 55000, 70000, 90000];
  const atn = (v, y) => Math.max(mini, v * 6 / 7 * pct * coefs[Math.min(y - 1, coefs.length - 1)] / 100);
  const tableAtn = L => `<tr><th>${L[0]}</th>${ex.map(v => `<th class="n">${eur(v)}</th>`).join("")}</tr>` +
    `<tr><th>${L[1]}</th>${ex.map(v => `<td class="n">${eur(atn(v, 1))}${atn(v, 1) === mini ? " <span class='badge'>min.</span>" : ""}</td>`).join("")}</tr>` +
    `<tr><th>${L[2]}</th>${ex.map(v => `<td class="n">${eur(atn(v, 1) / 12)}</td>`).join("")}</tr>` +
    `<tr><th>${L[3]}</th>${ex.map(v => `<td class="n">${eur(atn(v, 5))}${atn(v, 5) === mini ? " <span class='badge'>min.</span>" : ""}</td>`).join("")}</tr>`;
  if ($("#g-atn-ex")) $("#g-atn-ex").innerHTML = tableAtn(["Valeur catalogue TVAC", "ATN 1<sup>re</sup> année (par an)", "soit par mois", "ATN 5<sup>e</sup> année (par an)"]);
  if ($("#g-atn-ex-nl")) $("#g-atn-ex-nl").innerHTML = tableAtn(["Cataloguswaarde incl. btw", "VAA 1<sup>e</sup> jaar (per jaar)", "per maand", "VAA 5<sup>e</sup> jaar (per jaar)"]);
  const langue = l => { if (!$("#guide-nl")) return; $("#guide-fr").hidden = l !== "fr"; $("#guide-nl").hidden = l !== "nl"; $$(".lang-toggle [data-lang]").forEach(b => b.classList.toggle("ghost", b.dataset.lang !== l)); localStorage.setItem("guide_lang", l); };
  $$(".lang-toggle [data-lang]").forEach(b => b.addEventListener("click", () => langue(b.dataset.lang)));
  langue(localStorage.getItem("guide_lang") || ((navigator.language || "").startsWith("nl") ? "nl" : "fr"));
  $$("[data-goto]").forEach(a => a.addEventListener("click", ev => {
    ev.preventDefault(); onglet(a.dataset.goto);
    const id = (a.getAttribute("href") || "").slice(1);
    const cible = id && !["voitures", "renting", "tco", "bornes", "guide"].includes(id) ? document.getElementById(id) : null;
    (cible || document.getElementById("tab-" + a.dataset.goto)).scrollIntoView();
  }));
  ["#g-rc-conso", "#g-rc-reg", "#g-rc-bur", "#g-rc-pub"].forEach(id => $(id)?.addEventListener("input", rendreRechargeGuide));
  ["#g-th-ev-cat", "#g-th-ev-cout", "#g-th-th-cat", "#g-th-th-cout", "#g-th-co2", "#g-th-carb", "#g-th-marg", "#g-th-carbu"].forEach(id => $(id)?.addEventListener("input", rendreThermiqueGuide));
  $$("[data-fper]").forEach(e => { const f = F[e.dataset.fper]; e.textContent = f ? f.periode : ""; });
  ["#gd-brut", "#gd-cat", "#gd-cout", "#gd-priv", "#gd-km", "#gd-comm", "#gd-isoc"].forEach(id => $(id)?.addEventListener("input", rendreDirigeant));
  ["#gi-rev", "#gi-ht", "#gi-sans", "#gi-lieu", "#gi-km", "#gi-kmpro", "#gi-dist", "#gi-jours", "#gi-meth", "#gi-an", "#gi-assuj", "#gi-comm"].forEach(id => $(id)?.addEventListener("input", rendreIndependant));
  ["#sol-reg", "#sol-km", "#sol-conso", "#sol-dom", "#sol-pv", "#sol-reseau", "#sol-regime", "#sol-inj", "#sol-abo"].forEach(id => $(id)?.addEventListener("input", rendreSolaire));
  rendreRechargeGuide(); rendreThermiqueGuide(); rendreDirigeant(); rendreIndependant(); rendreSolaire(); exempleGuide();
  $$(".sommaire a").forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); document.getElementById(a.getAttribute("href").slice(1))?.scrollIntoView(); }));
}

// Électrique ou thermique (voiture commandée en 2026) : effets fiscaux sur 4 ans. Fonction pure, testée.
function comparerThermique(q) {
  const ref = q.carb === "diesel" ? fisc("atn_ref_co2_diesel_2026", 58) : fisc("atn_ref_co2_essence_2026", 70);
  const pctTh = Math.min(18, Math.max(4, 5.5 + (q.co2 - ref) * 0.1)), pctEv = fisc("atn_pct_ev", 4);
  const mini = fiscAn("atn_min_an", 0), coefs = COEF_AGE(), isoc = fisc("isoc_taux_pct", 25) / 100;
  const K = q.carb === "diesel" ? 600 : 768, idx = fisc("co2_coef_index_2026", 1.6291);
  const minCo2 = fisc("co2_solidarite_min_mois_2026", 42.34);
  const rej = q.carbuPrive ? fisc("atn_rejete_pct", 40) / 100 : 0.17;
  const ans = [1, 2, 3, 4].map(y => {
    const c = coefs[y - 1] / 100, mult = y === 1 ? fisc("co2_multiplicateur_2026", 4) : fisc("co2_multiplicateur_2027", 5.5);
    const atnEv = Math.max(mini, q.evCat * 6 / 7 * pctEv / 100 * c), atnTh = Math.max(mini, q.thCat * 6 / 7 * pctTh / 100 * c);
    const co2Ev = minCo2 * 12, co2Th = Math.max(minCo2, (q.co2 * 9 - K) / 12 * idx * mult) * 12;
    const dedEv = fisc("deductibilite_ev_2026_pct", 100) / 100, dedTh = fisc("deductibilite_thermique_2026_pct", 0) / 100;
    const netEv = q.evCout + co2Ev - isoc * dedEv * q.evCout + isoc * rej * atnEv;
    const netTh = q.thCout + co2Th - isoc * dedTh * q.thCout + isoc * rej * atnTh;
    return { y, atnEv, atnTh, impEv: atnEv * q.marg, impTh: atnTh * q.marg, co2Ev, co2Th, ecoEv: isoc * dedEv * q.evCout, ecoTh: isoc * dedTh * q.thCout, dnaEv: isoc * rej * atnEv, dnaTh: isoc * rej * atnTh, netEv, netTh };
  });
  return { pctTh, pctEv, ans };
}
function rendreThermiqueGuide() {
  if (!$("#g-th-table")) return;
  const q = { evCat: +$("#g-th-ev-cat").value || 0, evCout: +$("#g-th-ev-cout").value || 0, thCat: +$("#g-th-th-cat").value || 0, thCout: +$("#g-th-th-cout").value || 0,
    co2: +$("#g-th-co2").value || 0, carb: $("#g-th-carb").value, marg: (+$("#g-th-marg").value || 0) / 100, carbuPrive: $("#g-th-carbu").checked };
  const X = comparerThermique(q), A = X.ans, sum = k => A.reduce((a, x) => a + x[k], 0);
  const L = (lbl, ke, kt) => `<tr><th>${lbl}</th><td class="n">${eur(A[0][ke])}</td><td class="n">${eur(A[0][kt])}</td><td class="n">${eur(sum(ke))}</td><td class="n">${eur(sum(kt))}</td></tr>`;
  $("#g-th-table").innerHTML = `<tr><th></th><th class="n">Électrique, 1<sup>re</sup> année</th><th class="n">Thermique, 1<sup>re</sup> année</th><th class="n">Électrique, 4 ans</th><th class="n">Thermique, 4 ans</th></tr>` +
    `<tr><th>Pourcentage ATN</th><td class="n">${nb(X.pctEv, 1)} %</td><td class="n">${nb(X.pctTh, 1)} %</td><td></td><td></td></tr>` +
    L("ATN du conducteur", "atnEv", "atnTh") + L("Impôt estimé du conducteur", "impEv", "impTh") +
    L("Cotisation CO2 (employeur)", "co2Ev", "co2Th") + L("Économie d'impôt sur le coût de la voiture", "ecoEv", "ecoTh") + L("Impôt sur la part rejetée de l'ATN", "dnaEv", "dnaTh") +
    `<tr class="total"><th>Coût net pour la société (coût + CO2 − économie + impôt ATN)</th><td class="n">${eur(A[0].netEv)}</td><td class="n">${eur(A[0].netTh)}</td><td class="n">${eur(sum("netEv"))}</td><td class="n">${eur(sum("netTh"))}</td></tr>` +
    `<tr><th>Écart sur 4 ans (thermique − électrique)</th><td></td><td></td><td colspan="2" class="n"><b>société ${eur(sum("netTh") - sum("netEv"))} · conducteur ${eur(sum("impTh") - sum("impEv"))}</b></td></tr>`;
}
// Panneaux solaires et recharge remboursée par l'employeur (fonction pure, testée)
function calculSolaire(q) {
  const forfait = fisc(`creg_tarif_kwh_tvac_${q.reg}`, 0), isoc = fisc("isoc_taux_pct", 25) / 100, ded = fisc("deductibilite_ev_2026_pct", 100) / 100;
  const kwh = q.km * q.conso / 100 * q.dom, kPv = kwh * q.pv, kRes = kwh - kPv;
  const valPv = q.regime === "zero" ? 0 : q.regime === "reseau" ? q.reseau : q.inj;
  const rembourse = kwh * forfait, coutReel = kRes * q.reseau + kPv * valPv;
  const coutEntreprise = rembourse + q.abo * 12, netEntreprise = coutEntreprise * (1 - isoc * ded);
  return { forfait, kwh, kPv, kRes, valPv, rembourse, coutReel, gain: rembourse - coutReel, gainSansPv: kwh * (forfait - q.reseau), coutEntreprise, netEntreprise };
}
function rendreSolaire() {
  if (!$("#sol-table")) return;
  const q = { reg: $("#sol-reg").value, km: +$("#sol-km").value || 0, conso: +$("#sol-conso").value || 0, dom: (+$("#sol-dom").value || 0) / 100, pv: (+$("#sol-pv").value || 0) / 100,
    reseau: +$("#sol-reseau").value || 0, regime: $("#sol-regime").value, inj: +$("#sol-inj").value || 0, abo: +$("#sol-abo").value || 0 };
  const X = calculSolaire(q);
  $("#sol-table").innerHTML = `<tr><th>Par an</th><th class="n">Montant</th><th>Détail</th></tr>` +
    `<tr><th>kWh rechargés à domicile</th><td class="n">${nb(X.kwh)} kWh</td><td class="small">dont ${nb(X.kPv)} kWh solaires et ${nb(X.kRes)} kWh du réseau</td></tr>` +
    `<tr><th>Remboursement versé par l'employeur (exonéré)</th><td class="n">${eur(X.rembourse)}</td><td class="small">${nb(X.kwh)} kWh × ${nb(X.forfait, 4)} €/kWh (forfait maximal de la région)</td></tr>` +
    `<tr><th>Coût réel de cette électricité pour le ménage</th><td class="n">${eur(X.coutReel)}</td><td class="small">réseau ${nb(X.kRes)} × ${nb(q.reseau, 3)} € + solaire ${nb(X.kPv)} × ${nb(X.valPv, 3)} € (valeur du kWh non injecté)</td></tr>` +
    `<tr class="total"><th>Gain net du conducteur</th><td class="n">${eur(X.gain)}</td><td class="small">dont ${eur(X.gain - X.gainSansPv)} grâce aux panneaux (sans solaire : ${eur(X.gainSansPv)})</td></tr>` +
    `<tr><th>Coût pour l'entreprise</th><td class="n">${eur(X.coutEntreprise)}</td><td class="small">remboursement + abonnement ; après impôt des sociétés : ${eur(X.netEntreprise)}</td></tr>` +
    `<tr><th>Soit pour 100 km</th><td class="n">${eur(X.coutEntreprise / (q.km * q.dom) * 100, 2)}</td><td class="small">coût entreprise des km parcourus avec l'électricité du domicile</td></tr>`;
}
// Dirigeant indépendant : net après IPP et cotisations sociales (fonction pure, testée)
function netDirigeant(brut, comm = 0.07, avecForfait = true) {
  const tr = String(fiscValeur("ipp_tranches_2026", "16720|29510|51070")).split("|").map(Number), tx = String(fiscValeur("ipp_taux", "25|40|45|50")).split("|").map(x => +x / 100);
  const qe = fisc("quotite_exemptee_2026", 11550), fmax = fisc("forfait_dirigeant_max_2026", 3200), fpct = fisc("forfait_dirigeant_pct", 3) / 100;
  const [s1, s2] = String(fiscValeur("inasti_seuils_2026", "75024.54|110562.42")).split("|").map(Number), [t1, t2] = String(fiscValeur("inasti_taux", "20.5|14.16")).split("|").map(x => +x / 100);
  const mini = fisc("inasti_min_trim_2026", 890.42) * 4, gest = 1 + fisc("inasti_frais_gestion_pct", 3.05) / 100;
  const forfait = avecForfait ? Math.min(fmax, brut * fpct) : 0;
  const cotis = R => Math.max(mini, t1 * Math.min(R, s1) + t2 * Math.max(0, Math.min(R, s2) - s1)) * gest;
  let c = 0; for (let i = 0; i < 60; i++) c = cotis(Math.max(0, brut - forfait - c));
  const imposable = Math.max(0, brut - forfait - c);
  const bareme = x => { let imp = 0, bas = 0; [...tr, Infinity].forEach((haut, i) => { if (x > bas) imp += (Math.min(x, haut) - bas) * tx[i]; bas = haut; }); return imp; };
  const ipp = Math.max(0, bareme(imposable) - bareme(qe)) * (1 + comm);
  return { brut, forfait, cotisations: c, imposable, ipp, net: brut - c - ipp };
}
const fiscValeur = (k, def) => (S.fiscalite[k] ? S.fiscalite[k].valeur : def);
function comparerDirigeant(q) {
  const isoc = q.isoc, ded = fisc("deductibilite_ev_2026_pct", 100) / 100, km = fiscAn("indemnite_km_annuelle", 0) || fisc("indemnite_km_annuelle", 0.4761);
  const atn = Math.max(fiscAn("atn_min_an", 0), q.cat * 6 / 7 * fisc("atn_pct_ev", 4) / 100);
  const base = netDirigeant(q.brut, q.comm), avecAtn = netDirigeant(q.brut + atn, q.comm);
  const impotsAtn = (base.ipp + base.cotisations) - 0 - ((avecAtn.ipp + avecAtn.cotisations) - 0) ; // négatif : surcoût
  const surcoutDir = -impotsAtn;
  const A = { societe: q.cout * (1 - isoc * ded) + isoc * 0.17 * atn, dirigeant: surcoutDir };
  const indemn = q.km * km, besoin = Math.max(0, q.priv - indemn);
  let lo = 0, hi = besoin * 4 + 1000;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; (netDirigeant(q.brut + m, q.comm).net - base.net < besoin ? lo = m : hi = m); }
  const G = hi;
  const B = { societe: (G + indemn) * (1 - isoc), brutSupp: G, indemn, dirigeant: 0 };
  return { atn, A, B, totalA: A.societe + A.dirigeant, totalB: B.societe, ratioAtn: atn / (q.brut + atn), base, avecAtn };
}
function rendreDirigeant() {
  if (!$("#gd-table")) return;
  const q = { brut: +$("#gd-brut").value || 0, cat: +$("#gd-cat").value || 0, cout: +$("#gd-cout").value || 0, priv: +$("#gd-priv").value || 0, km: +$("#gd-km").value || 0,
    comm: (+$("#gd-comm").value || 0) / 100, isoc: (+$("#gd-isoc").value || 25) / 100 };
  const X = comparerDirigeant(q);
  $("#gd-table").innerHTML = `<tr><th>Par an</th><th class="n">A. Voiture de société</th><th class="n">B. Rémunération + voiture privée</th></tr>` +
    `<tr><th>ATN du dirigeant</th><td class="n">${eur(X.atn)}</td><td class="n">—</td></tr>` +
    `<tr><th>Coût pour la société, après ISOC</th><td class="n">${eur(X.A.societe)}</td><td class="n">${eur(X.B.societe)}</td></tr>` +
    `<tr><th>&nbsp;&nbsp;dont rémunération brute supplémentaire</th><td class="n">—</td><td class="n">${eur(X.B.brutSupp)}</td></tr>` +
    `<tr><th>&nbsp;&nbsp;dont indemnités kilométriques exonérées</th><td class="n">—</td><td class="n">${eur(X.B.indemn)}</td></tr>` +
    `<tr><th>Impôt et cotisations du dirigeant sur l'ATN</th><td class="n">${eur(X.A.dirigeant)}</td><td class="n">— (le net supplémentaire paie la voiture)</td></tr>` +
    `<tr class="total"><th>Coût total (société + dirigeant)</th><td class="n ${X.totalA <= X.totalB ? "best" : ""}">${eur(X.totalA)}</td><td class="n ${X.totalB < X.totalA ? "best" : ""}">${eur(X.totalB)}</td></tr>`;
  $("#gd-note").innerHTML = `Écart : ${eur(Math.abs(X.totalB - X.totalA))} par an en faveur de <b>${X.totalA <= X.totalB ? "la voiture de société" : "la rémunération"}</b>. ` +
    (q.isoc === 0.2 && X.ratioAtn > 0.2 ? `<span class="badge relance">attention</span> L'ATN représente ${nb(X.ratioAtn * 100, 1)} % de la rémunération imposable totale : au-delà de 20 %, la société perd le taux réduit de 20 % (règle applicable dès l'exercice 2027, secondaire). ` : "") +
    (q.isoc === 0.2 && q.brut + X.atn < 50000 ? `<span class="badge relance">attention</span> Le taux réduit exige aussi une rémunération du dirigeant d'environ 50 000 € au moins (ou égale au bénéfice). ` : "");
}
// Indépendant en personne physique : coût net de la voiture (fonction pure, testée)
// km : total ; kmPro : professionnels hors domicile-lieu de travail ; dist × 2 × jours : domicile-lieu de travail
function calculIndependant(q) {
  const ded = fisc(`deductibilite_ev_${q.an}_pct`, 100) / 100, plafond = fisc("tva_max_pct", 50) / 100, fDt = fisc("forfait_domicile_travail_km", 0.15);
  // lieu : « aucun » (domicile → clients), « fixe » (bureau, atelier, cabinet) ou « client » (même client au moins 40 jours par an)
  const lieu = q.lieu || "fixe", km = Math.max(0, q.km), kmPro = Math.min(Math.max(0, q.kmPro), km), kmDt = lieu === "aucun" ? 0 : Math.max(0, q.dist * 2 * q.jours), kmPriv = Math.max(0, km - kmPro - kmDt);
  const proIpp = km ? kmPro / km : 0;
  // TVA (circulaire 36/2015) : le domicile-lieu de travail est un usage privé, mais l'établissement d'un client n'est pas un lieu de travail (n° 100)
  const distTva = lieu === "fixe" ? q.dist : 0, kmProTva = kmPro + (lieu === "client" ? kmDt : 0);
  const proTva = q.meth === "forfait" ? 0.35 : q.meth === "semi" ? (km ? Math.min(1, Math.max(0, 1 - (distTva * 2 * 200 + 6000) / km)) : 0) : (km ? Math.min(1, kmProTva / km) : 0);
  const tva = q.ht * 0.21, recPct = q.assuj ? Math.min(proTva, plafond) : 0, tvaRec = tva * recPct;
  const cout = q.ht + tva + q.sans, apresTva = cout - tvaRec;
  // impôt : frais réels pour les km professionnels, forfait par km pour le domicile-lieu de travail (art. 66, § 4)
  const reels = apresTva * proIpp * ded, forfaitDt = kmDt * fDt, deductible = reels + forfaitDt;
  const base = netDirigeant(q.rev, q.comm, false), apres = netDirigeant(Math.max(0, q.rev - deductible), q.comm, false);
  const ecoIpp = base.ipp - apres.ipp, ecoCotis = base.cotisations - apres.cotisations, eco = ecoIpp + ecoCotis;
  return { ded, fDt, lieu, kmDt, kmPriv, depasse: q.kmPro + kmDt > km, proIpp, proTva, tva, recPct, tvaRec, cout, apresTva, reels, forfaitDt, deductible,
    nonDed: apresTva - reels, ecoIpp, ecoCotis, eco, net: apresTva - eco, pour100: deductible ? eco / deductible * 100 : 0 };
}
function rendreIndependant() {
  if (!$("#gi-table")) return;
  const v = id => +$(id).value || 0;
  const q = { rev: v("#gi-rev"), ht: v("#gi-ht"), sans: v("#gi-sans"), km: v("#gi-km"), kmPro: v("#gi-kmpro"), dist: v("#gi-dist"), jours: v("#gi-jours"),
    lieu: $("#gi-lieu").value, meth: $("#gi-meth").value, an: $("#gi-an").value, assuj: $("#gi-assuj").value === "1", comm: v("#gi-comm") / 100 };
  ["#gi-dist", "#gi-jours"].forEach(id => { $(id).disabled = q.lieu === "aucun"; });
  const X = calculIndependant(q);
  const l = (t, m, d, cls = "") => `<tr${cls}><th>${t}</th><td class="n">${m < 0 ? "− " + eur(-m) : eur(m)}</td><td class="n">${m < 0 ? "− " + eur(-m / 12) : eur(m / 12)}</td><td class="small">${d}</td></tr>`;
  $("#gi-table").innerHTML = `<tr><th>Par an</th><th class="n">Montant</th><th class="n">Par mois</th><th>Détail</th></tr>` +
    l("Coût payé (TVAC)", X.cout, `${eur(q.ht)} + TVA ${eur(X.tva)} + ${eur(q.sans)}`) +
    l("TVA récupérée", -X.tvaRec, `${nb(X.recPct * 100)} % de la TVA`) +
    l("Frais réels déductibles", X.reels, `part professionnelle ${nb(X.proIpp * 100)} % × déductibilité ${nb(X.ded * 100, 1)} %`) +
    (X.kmDt ? l("Forfait domicile-lieu de travail", X.forfaitDt, `${nb(X.kmDt)} km × ${nb(X.fDt, 2)} €`) : "") +
    l("Frais réels non déductibles", X.nonDed, X.kmDt ? "usage privé et trajets domicile-lieu de travail" : "usage privé") +
    l("Économie d'impôt des personnes physiques", -X.ecoIpp, "centimes additionnels compris") +
    l("Économie de cotisations sociales", -X.ecoCotis, "frais de gestion compris") +
    l("Coût net de la voiture", X.net, "après TVA récupérée, impôt et cotisations", ' class="total"');
  $("#gi-note").innerHTML = `Kilomètres par an : <b>${nb(q.kmPro)}</b> professionnels, <b>${nb(X.kmDt)}</b> domicile-lieu de travail, <b>${nb(X.kmPriv)}</b> privés.<br>` +
    `Part professionnelle pour la TVA : <b>${nb(X.proTva * 100)} %</b> ; pour les frais réels à l'impôt : <b>${nb(X.proIpp * 100)} %</b>.<br>` +
    (X.depasse ? `<span class="badge relance">attention</span> Les km professionnels et domicile-lieu de travail dépassent le total.<br>` : "") +
    (q.lieu !== "aucun" && q.jours < 40 ? `<span class="badge relance">attention</span> Moins de 40 jours par an au même endroit : ce n'est pas un lieu de travail fixe. Choisissez « aucun » et comptez ces trajets dans les km professionnels.<br>` : "") +
    (q.lieu !== "aucun" && q.dist > 100 ? `<span class="badge relance">attention</span> Plus de 100 km (aller simple) : au-delà, le forfait n'est en principe pas admis (OECCBB). À vérifier avec votre comptable.<br>` : "") +
    (X.deductible ? `Pour 100 € de frais déductibles, l'indépendant économise <b>${eur(X.pour100, 2)}</b> d'impôt et de cotisations (contre 20 ou 25 € pour une société).` : "");
}
function rendreRechargeGuide() {
  if (!$("#g-rc-table")) return;
  const c = (+$("#g-rc-conso").value || 0) / 100, reg = $("#g-rc-reg").value;
  const creg = fisc(`creg_tarif_kwh_tvac_${reg}`), bur = +$("#g-rc-bur").value || 0, pub = +$("#g-rc-pub").value || 0;
  const L = [["Domicile (remboursé au forfait, TVAC, sans TVA récupérable)", creg, creg, "forfait max. du trimestre"],
    ["Bureau (tarif de la société, HTVA)", bur, bur, "TVA partiellement récupérable"],
    ["Borne publique (TVAC payé, coût société HTVA)", pub, pub / TVA, "TVA partiellement récupérable"]];
  $("#g-rc-table").innerHTML = `<tr><th>Où</th><th class="n">€/kWh</th><th class="n">Coût pour 100 km</th><th class="n">20 000 km/an</th><th>Remarque</th></tr>` +
    L.map(([o, aff, cout, r]) => `<tr><th>${o}</th><td class="n">${aff == null ? "—" : nb(aff, 4)}</td><td class="n">${cout == null ? "—" : eur(cout * c * 100, 2)}</td><td class="n">${cout == null ? "—" : eur(cout * c * 20000)}</td><td class="small">${r}</td></tr>`).join("");
}
function exempleGuide() {
  const ol = $("#g-ex"); if (!ol) return;
  const c = calculTco(); if (!c) { ol.innerHTML = "<li>Choisissez une voiture dans le calculateur TCO.</li>"; return; }
  const v = c.v, R = c.R, P = c.P, n = c.n;
  ol.innerHTML = [
    `<b>La voiture</b> : ${esc(v.marque)} ${esc(v.modele)} ${esc(v.finition || v.motorisation)}, prix catalogue ${eur(v.prix_tvac)} TVAC, soit ${eur(v.prix_htva)} HTVA.`,
    `<b>Le financement</b> : ${R.calc ? "loyer calculé avec un taux de " + nb(P.taux, 1) + " %" : "loyer de l'offre ou du devis"} de <b>${eur(R.loyer)}/mois HTVA</b> sur ${n} mois${P.ac ? `, après un 1<sup>er</sup> loyer majoré de ${eur(P.ac)}` : ""} ; option d'achat ${eur(R.oa)} HTVA à la fin.`,
    `<b>La TVA</b> : ${nb(P.rec * 100)} % de la TVA est récupérée ; le reste, ${eur(R.T.tvaNr / n)}/mois en moyenne, est un coût.`,
    `<b>Les autres frais</b> par mois : entretien ${eur(R.T.ent / n)}, pneus ${eur(R.T.pneus / n)}, assurance ${eur(R.T.assur / n)}, taxes ${eur(R.T.taxes / n)}, énergie ${eur(R.T.energie / n)}, cotisation CO2 ${eur(R.T.co2 / n, 2)}.`,
    `<b>TCO1</b> (tout ce que la société paie) : <b>${eur(R.T.tco1 / n)}/mois</b>, soit ${eur(R.T.tco1 / (P.km * n / 12), 3)} par km.`,
    R.fiscOk ? `<b>TCO2</b> : on ajoute l'impôt sur ce que le fisc refuse (frais non déductibles et part rejetée de l'ATN) : <b>${eur(R.T.tco2 / n)}/mois</b>.` : `<b>TCO2 et TCO3</b> : renseignez la déductibilité et le taux d'impôt dans le calculateur.`,
    R.fiscOk ? `<b>TCO3</b> : on retire l'économie d'impôt sur tout ce qui est déductible (${nb(P.isoc * 100)} % d'ISOC) : <b>${eur(R.T.tco3 / n)}/mois</b>, le coût net réel pour la société.` : "",
    `<b>L'ATN du conducteur</b> : ${eur(R.annees[0].atnBrut / R.annees[0].m * 12)} la 1<sup>re</sup> année (${eur(R.annees[0].atnBrut / R.annees[0].m)}/mois imposable), soit un impôt estimé de ${eur(R.annees[0].impotConducteur / R.annees[0].m)}/mois au taux marginal de ${nb(P.marginal * 100)} %.`,
  ].filter(Boolean).map(x => `<li>${x}</li>`).join("");
}

/* ---------------- Profil fiscal : société ou indépendant, coût net mensuel ---------------- */
const PROFIL_DEF = { profil: "societe", isoc: 20, marginal: 50, rev: 60000, pro: 70, assuj: true, comm: 7, svcEnt: 0, svcAssur: 0 };
let PROFIL = (() => { try { return { ...PROFIL_DEF, ...JSON.parse(localStorage.getItem("profil") || "{}") }; } catch { return { ...PROFIL_DEF }; } })();
const PROFIL_NOM = { societe: "Société", independant: "Indépendant" };
const anContrat = () => { const an = String(new Date().getFullYear()); return S.fiscalite && S.fiscalite[`deductibilite_ev_${an}_pct`] ? an : "2026"; };
// Coût net mensuel après TVA récupérée et impôts (fonction pure, testée).
// c : { ht, sans, catval } — par mois : frais soumis à la TVA (HTVA), frais sans TVA, valeur catalogue TVAC (ATN).
// Société : voiture du dirigeant (impôt des sociétés, 17 % de l'ATN rejeté, impôt du dirigeant sur l'ATN).
// Indépendant : même calcul que le calculateur du guide (part professionnelle des km, IPP et cotisations sociales).
// R : valeurs du calculateur TCO qui remplacent les hypothèses (rec, isoc, ded, marginal).
function coutNetMensuel(c, H = PROFIL, R = {}) {
  const an = H.an || anContrat();
  if (H.profil === "independant") {
    const X = calculIndependant({ rev: H.rev, ht: c.ht * 12, sans: c.sans * 12, km: 100, kmPro: H.pro, dist: 0, jours: 0, meth: "registre", lieu: "aucun", an, assuj: !!H.assuj, comm: H.comm / 100 });
    return { profil: "independant", paye: X.cout / 12, tvaRec: X.tvaRec / 12, eco: X.eco / 12, atn: 0, net: X.net / 12 };
  }
  const rec = R.rec ?? fisc("tva_max_pct", 50) / 100, isoc = R.isoc ?? H.isoc / 100, ded = R.ded ?? fisc(`deductibilite_ev_${an}_pct`, 100) / 100;
  const marginal = R.marginal ?? H.marginal / 100;
  const tva = c.ht * 0.21, tvaRec = tva * rec, cout = c.ht + tva - tvaRec + c.sans;
  const atnMois = c.catval ? Math.max(fiscAn("atn_min_an", 0), c.catval * 6 / 7 * fisc("atn_pct_ev", 4) / 100) / 12 : 0;
  const eco = cout * isoc * ded, atn = atnMois * (isoc * 0.17 + marginal);
  return { profil: "societe", paye: c.ht + tva + c.sans, tvaRec, eco, atn, net: cout - eco + atn };
}
// Services compris dans une offre (d'après le texte publié) : seuls les leasings opérationnels en comprennent.
function servicesInclus(o) {
  if (o.type_contrat !== "leasing_operationnel") return { ent: false, assur: false };
  const r = `${o.remarque || ""} ${o.version || ""}`.toLowerCase();
  return { ent: /entretien/.test(r), assur: /assurance|\brc\b|perfecta|omnium/.test(r) && !/assurance (non comprise|en option)/.test(r) };
}
const CATVAL = new Map();
function catvalOffre(o) {
  const k = `${o.marque}|${o.modele}|${o.ligne || ""}`;
  if (!CATVAL.has(k)) {
    const vs = S.versions.filter(v => v.marque === o.marque && v.modele === o.modele && v.prix_tvac);
    const meme = vs.filter(v => o.ligne && v.ligne === o.ligne), l = meme.length ? meme : vs;
    CATVAL.set(k, l.length ? Math.min(...l.map(v => v.prix_tvac)) : null);
  }
  return CATVAL.get(k);
}
// Coût net mensuel d'une offre publiée : loyer + acompte étalé + services non compris (hypothèses du profil). Option d'achat non comprise.
function netOffre(o, H = PROFIL) {
  if (!o || !o.loyer_htva) return null;
  const inc = servicesInclus(o);
  const ht = o.loyer_htva + (o.acompte_htva && o.duree_mois ? o.acompte_htva / o.duree_mois : 0) + (inc.ent ? 0 : +H.svcEnt || 0);
  return coutNetMensuel({ ht, sans: inc.assur ? 0 : +H.svcAssur || 0, catval: catvalOffre(o) }, H);
}
const titreNet = () => LANG === "nl"
  ? (PROFIL.profil === "independant" ? `Zelfstandige: inkomen ${eur(PROFIL.rev)}, beroepsgedeelte ${nb(PROFIL.pro)} %, ${PROFIL.assuj ? "btw aftrekbaar" : "geen recht op btw-aftrek"}` : `Vennootschap: vennootschapsbelasting ${nb(PROFIL.isoc)} %, 50 % btw gerecupereerd, VAA van de bedrijfsleider belast aan ${nb(PROFIL.marginal)} %`)
  : (PROFIL.profil === "independant" ? `Indépendant : revenu ${eur(PROFIL.rev)}, part professionnelle ${nb(PROFIL.pro)} %, ${PROFIL.assuj ? "TVA déductible" : "sans droit à déduction de TVA"}` : `Société : impôt des sociétés ${nb(PROFIL.isoc)} %, TVA récupérée 50 %, ATN du dirigeant imposé à ${nb(PROFIL.marginal)} %`);
function majProfilBtn() {
  const b = $("#profil-btn"); if (!b) return;
  $(".profil-nom", b).textContent = PROFIL_NOM[PROFIL.profil];
  b.title = titreNet();
  document.documentElement.dataset.profil = PROFIL.profil;
}
function initProfil() {
  const d = $("#dlg-profil"); if (!d || !$("#profil-btn")) return;
  const champs = { "#h-isoc": "isoc", "#h-marginal": "marginal", "#h-rev": "rev", "#h-pro": "pro", "#h-comm": "comm", "#h-svcent": "svcEnt", "#h-svcassur": "svcAssur" };
  const remplir = () => {
    $$('input[name="profil"]', d).forEach(r => { r.checked = r.value === PROFIL.profil; });
    Object.entries(champs).forEach(([s, k]) => { $(s).value = PROFIL[k]; });
    $("#h-assuj").value = PROFIL.assuj ? "1" : "0";
    $("#profil-societe").hidden = PROFIL.profil !== "societe"; $("#profil-independant").hidden = PROFIL.profil !== "independant";
  };
  const lire = () => {
    PROFIL.profil = ($('input[name="profil"]:checked', d) || {}).value || "societe";
    Object.entries(champs).forEach(([s, k]) => { const x = +$(s).value; PROFIL[k] = isFinite(x) ? x : PROFIL_DEF[k]; });
    PROFIL.pro = Math.min(100, Math.max(0, PROFIL.pro)); PROFIL.assuj = $("#h-assuj").value === "1";
    localStorage.setItem("profil", JSON.stringify(PROFIL));
    $("#profil-societe").hidden = PROFIL.profil !== "societe"; $("#profil-independant").hidden = PROFIL.profil !== "independant";
    majProfil();
  };
  $("#profil-btn").addEventListener("click", () => { remplir(); d.showModal(); });
  d.addEventListener("input", lire);
  $("#profil-ok")?.addEventListener("click", () => d.close());
  majProfilBtn();
}
function majProfil() {
  majProfilBtn();
  rendreVoitures(); rendreOffres(); rendreTco();
  if ($("#dlg-cmp")?.open) $("#cmp-ouvrir").click();
}
// Tableau « société ou indépendant » du calculateur TCO, pour la voiture choisie
function rendreProfils(c) {
  if (!$("#t-profils")) return;
  const T = c.R.T, n = c.n, P = c.P;
  const base = { ht: (T.fin + T.ent + T.pneus + T.ePub + T.eBur) / n, sans: (T.assur + T.taxes + T.eDom) / n, catval: P.catval };
  const so = coutNetMensuel(base, { ...PROFIL, profil: "societe" }, { rec: P.rec, isoc: P.isoc ?? undefined, ded: P.deduc ?? undefined, marginal: P.marginal });
  const ind = coutNetMensuel(base, { ...PROFIL, profil: "independant" });
  const best = Math.min(so.net, ind.net);
  const l = (t, a, b, cls = "") => `<tr${cls}><th>${t}</th><td class="n">${a}</td><td class="n">${b}</td></tr>`;
  $("#t-profils").innerHTML = `<tr><th>Par mois (moyenne)</th><th class="n">Société (dirigeant)</th><th class="n">Indépendant en personne physique</th></tr>` +
    l("Coût payé (TVAC)", eur(so.paye), eur(ind.paye)) +
    l("TVA récupérée", "− " + eur(so.tvaRec), "− " + eur(ind.tvaRec)) +
    l("Économie d'impôt (et de cotisations sociales)", "− " + eur(so.eco), "− " + eur(ind.eco)) +
    l("Coût de l'ATN (17 % rejeté et impôt du dirigeant)", eur(so.atn), "—") +
    `<tr class="total"><th>Coût net</th><td class="n ${so.net === best ? "best" : ""}">${eur(so.net)}</td><td class="n ${ind.net === best ? "best" : ""}">${eur(ind.net)}</td></tr>`;
  $("#t-profils-note").textContent = "Mêmes loyers et frais que ci-dessus. Société : TVA récupérée, impôt des sociétés et déductibilité du calculateur ; ATN de la 1re année, imposé chez le dirigeant au taux marginal saisi ; cotisation CO2 non comprise (dirigeant indépendant). Indépendant : hypothèses de votre profil (bouton en haut de page) ; électricité à domicile comptée sans TVA. Option d'achat non comprise.";
}

/* ---------------- Fraîcheur et fiabilité des données (onglet Méthode) ---------------- */
function rendreRelecture() {
  const r = S.meta.relecture || {};
  const html = r.relu_par
    ? `<span class="badge ok">relu</span> Partie fiscale relue par <b>${esc(r.relu_par)}</b>${r.qualite ? ` (${esc(r.qualite)})` : ""}${r.date ? ` le ${dateFr(r.date)}` : ""}${r.perimetre ? ` : ${esc(r.perimetre)}` : ""}.`
    : `<span class="badge warn">non relu</span> La partie fiscale n'a pas encore été relue par un comptable ou un conseiller fiscal. Les règles sont tirées des textes officiels cités ; vérifiez votre cas avec votre comptable.`;
  ["#relecture-guide", "#relecture-infos"].forEach(s => { if ($(s)) $(s).innerHTML = html; });
}
function rendreFraicheur() {
  const F = S.meta.fraicheur, L = S.meta.liens; if (!F || !$("#fr-table")) return;
  const k = (v, l, s = "") => `<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div>${s ? `<div class="small">${s}</div>` : ""}</div>`;
  const tot = c => F.reduce((x, f) => x + f[c], 0);
  const vieux = iso => iso && joursDepuis(iso) > 180;
  $("#fr-kpis").innerHTML = k(dateFr(S.meta.genere_le), "données générées le") +
    k(`${nb(tot("valides"))} / ${nb(tot("offres"))}`, "offres de loyer encore valables", `${nb(tot("expirees"))} expirée(s), ${nb(tot("sans_date"))} sans date de fin publiée`) +
    (L ? k(`${nb(L.ok)} / ${nb(L.testes)}`, "liens sources vérifiés sans erreur", `vérifiés le ${dateFr(L.date)} ; ${nb(L.erreurs)} en erreur, ${nb(L.bloques)} bloqué(s) pour les robots`) : "");
  $("#fr-table").innerHTML = `<tr><th>Marque</th><th class="n">Versions</th><th>Tarifs</th><th class="n">Offres valables</th><th class="n">Expirées</th><th class="n">Sans date de fin</th></tr>` +
    F.map(f => `<tr><td><b>${esc(f.marque)}</b></td><td class="n">${nb(f.versions)}</td><td>${f.du ? (f.du === f.au ? dateFr(f.au) : `${dateFr(f.du)} → ${dateFr(f.au)}`) : "—"}${vieux(f.au) ? ' <span class="badge warn">plus de 6 mois</span>' : ""}</td><td class="n">${nb(f.valides)}</td><td class="n">${f.expirees ? `<span class="badge bad">${nb(f.expirees)}</span>` : "0"}</td><td class="n">${nb(f.sans_date)}</td></tr>`).join("") +
    (L && L.liste_erreurs && L.liste_erreurs.length ? `<tr><td colspan="6" class="small">Liens en erreur : ${L.liste_erreurs.map(e => `${esc(e.statut)} ${lien(e.url, e.url.replace(/^https?:\/\//, "").slice(0, 60))}`).join(" · ")}</td></tr>` : "");
}

/* ---------------- Navigation et ergonomie ---------------- */
const UX = LANG === "nl"
  ? { filtres: "Filters", plus: "Lees meer", moins: "Minder", haut: "Naar boven", page: "Op deze pagina", res: (n, v) => `${n} model(len) · ${v} versie(s)` }
  : { filtres: "Filtres", plus: "Lire la suite", moins: "Réduire", haut: "Haut de page", page: "Sur cette page", res: (n, v) => `${n} modèle(s) · ${v} version(s)` };
function initUX() {
  const top = $(".top"), racine = document.documentElement;
  // hauteur de l'en-tête collant (barre « sur cette page » et ancres)
  const hauteur = () => racine.style.setProperty("--hdr", `${top.offsetHeight}px`);
  new ResizeObserver(hauteur).observe(top); hauteur();
  // en-tête compact en défilant, bouton « haut de page »
  const haut = document.createElement("button");
  haut.id = "haut"; haut.className = "notr"; haut.type = "button"; haut.title = UX.haut; haut.setAttribute("aria-label", UX.haut); haut.textContent = "↑"; haut.hidden = true;
  haut.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.append(haut);
  let compact = false;
  const defile = () => {
    if (!compact && scrollY > 120) { compact = true; top.classList.add("compact"); }
    else if (compact && scrollY < 30) { compact = false; top.classList.toggle("compact", false); }
    haut.hidden = scrollY < 700;
    const cmp = $("#comparateur"); haut.style.bottom = `${(cmp && !cmp.hidden ? cmp.offsetHeight + 16 : 0) + 16}px`;
  };
  addEventListener("scroll", defile, { passive: true }); defile();
  construireSousNav(); filtresRepliables(); hintsRepliables(); etiqueterTables();
  // tableaux régénérés : étiquettes de colonnes pour l'affichage en cartes sur mobile
  let att = 0;
  new MutationObserver(() => { cancelAnimationFrame(att); att = requestAnimationFrame(etiqueterTables); }).observe($("main"), { childList: true, subtree: true });
}
function construireSousNav() {
  for (const sec of $$(".tab")) {
    const titres = $$("h2", sec).filter(h => !h.closest("dialog, .subnav"));
    if (titres.length < 3) continue;
    titres.forEach((h, i) => { if (!h.id) h.id = `${sec.id}-s${i}`; });
    const nav = document.createElement("nav");
    nav.className = "subnav notr"; nav.setAttribute("aria-label", UX.page);
    const court = h => h.textContent.replace(/^\d+\.\s*/, "").replace(/\s*[:(].*$/, "").replace(/\s*\?$/, "").trim();
    nav.innerHTML = titres.map(h => `<a href="#${h.id}" data-cible="${h.id}" title="${esc(h.textContent.trim())}">${esc(court(h))}</a>`).join("");
    sec.prepend(nav);
    nav.addEventListener("click", e => {
      const a = e.target.closest("a"); if (!a) return;
      e.preventDefault(); e.stopPropagation();
      document.getElementById(a.dataset.cible)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    const liens = new Map($$("a", nav).map(a => [a.dataset.cible, a]));
    const io = new IntersectionObserver(es => {
      const vu = es.filter(x => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!vu) return;
      liens.forEach(a => a.classList.toggle("actif", a.dataset.cible === vu.target.id));
      const a = liens.get(vu.target.id);
      nav.scrollTo({ left: a.offsetLeft - 24, behavior: "smooth" });
    }, { rootMargin: "-120px 0px -65% 0px" });
    titres.forEach(h => io.observe(h));
  }
  $$(".guide .sommaire").forEach(s => s.classList.add("doublon"));
}
function filtresRepliables() {
  for (const f of $$(".filters")) {
    const champs = $$("select, input:not([type=search])", f);
    if (champs.length < 2) continue;
    f.classList.add("repliable");
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn ghost filtres-toggle notr"; b.setAttribute("aria-expanded", "false");
    const maj = () => {
      const n = champs.filter(c => c.type === "checkbox" ? c.checked : c.tagName === "SELECT" ? c.selectedIndex > 0 && !/tri$/.test(c.id) : c.value !== "").length;
      const ouvert = f.classList.contains("ouvert");
      b.textContent = `${UX.filtres}${n ? ` (${n})` : ""} ${ouvert ? "▴" : "▾"}`; b.setAttribute("aria-expanded", ouvert);
    };
    b.addEventListener("click", () => { f.classList.toggle("ouvert"); maj(); });
    f.addEventListener("input", maj);
    const rech = $("input[type=search]", f);
    if (rech) rech.after(b); else f.prepend(b);
    maj();
  }
}
function hintsRepliables() {
  for (const p of $$("main p.hint")) {
    if (p.dataset.rep || p.textContent.length < 260) continue;
    p.dataset.rep = "1"; p.classList.add("replie");
    const b = document.createElement("button");
    b.type = "button"; b.className = "lire notr"; b.textContent = UX.plus;
    b.addEventListener("click", () => { b.textContent = p.classList.toggle("replie") ? UX.plus : UX.moins; });
    p.after(b);
  }
}
const CARTES = "#t-offres, #t-bornes, #t-org, #t-ent-liste table";
function etiqueterTables() {
  for (const t of $$(CARTES)) {
    const rangs = $$("tr", t); if (!rangs.length) continue;
    const ent = rangs[0].querySelector("th") ? rangs[0] : null;
    const noms = ent ? [...ent.children].map(x => x.textContent.trim()) : [];
    if (!t.classList.contains("cartes")) t.classList.add("cartes");
    if (ent && !ent.classList.contains("entete")) ent.classList.add("entete");
    for (const tr of rangs) {
      if (tr === ent) continue;
      [...tr.children].forEach((td, j) => {
        if (noms[j] && td.dataset.l !== noms[j]) td.dataset.l = noms[j];
        const x = td.textContent.trim(), vide = !td.querySelector("input, select, button, a") && (x === "" || x === "—"), large = x.length > 26 || !!td.querySelector("button, ul");
        if (td.classList.contains("vide") !== vide) td.classList.toggle("vide", vide);
        if (td.classList.contains("large") !== large) td.classList.toggle("large", large);
      });
    }
  }
}

/* ---------------- Démarrage ---------------- */
const HASH_INITIAL = location.hash; // onglet() remplace l'ancre : on garde celle d'arrivée (#modele=…)
const h = location.hash.slice(1);
if (["guide", "voitures", "occasions", "renting", "tco", "bornes", "infos"].includes(h)) onglet(h);
else if (h.startsWith("modele=")) onglet("voitures");
else if (!h && !localStorage.getItem("guide_vu")) onglet("guide");
localStorage.setItem("guide_vu", "1");
charger().catch(e => { $("#meta").textContent = "Erreur de chargement des données : " + e.message; console.error(e); });

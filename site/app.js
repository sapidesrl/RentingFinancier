/* Comparatif voitures électriques – renting financier Belgique. Aucune dépendance. */
"use strict";

const TVA = 1.21;
const COUT_SOC = 1.105; // HTVA + 50 % de TVA non récupérable
const AUJ = new Date().toISOString().slice(0, 10);
const S = { versions: [], offres: [], bornes: [], historique: {}, meta: {}, cmp: new Set() };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = (v, d = 0) => v == null || isNaN(v) ? "—" : new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: d, minimumFractionDigits: d }).format(v);
const nb = (v, d = 0) => v == null || isNaN(v) ? "—" : new Intl.NumberFormat("fr-BE", { maximumFractionDigits: d }).format(v);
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
const SRC = { liste_pdf: "Liste de prix PDF", configurateur: "Configurateur", page_modele: "Page modèle", page_offre: "Page d'offre" };

/* ---------------- Chargement ---------------- */
async function charger() {
  const get = n => fetch(`data/${n}.json`, { cache: "no-cache" }).then(r => r.json());
  [S.versions, S.offres, S.bornes, S.historique, S.meta] = await Promise.all(["versions", "offres", "bornes", "historique", "meta"].map(get));
  const dates = S.meta.dates_tarif || [];
  $("#meta").textContent = `${S.meta.nb_versions} versions · ${S.meta.nb_offres} offres de loyer · ${S.meta.nb_bornes} offres de bornes · tarifs du ${dateFr(dates[0])} au ${dateFr(dates[dates.length - 1])} · données générées le ${dateFr(S.meta.genere_le)}`;
  try { S.cmp = new Set(JSON.parse(localStorage.getItem("cmp") || "[]")); } catch { S.cmp = new Set(); }
  initVoitures(); initRenting(); initSimulateur(); initBornes(); majComparateur();
}

/* ---------------- Onglets ---------------- */
function onglet(id) {
  $$(".tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === id));
  $$(".tab").forEach(s => s.hidden = s.id !== `tab-${id}`);
  history.replaceState(null, "", `#${id}`);
}
$$(".tabs button").forEach(b => b.addEventListener("click", () => onglet(b.dataset.tab)));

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
  liste.forEach(m => { m.vmin = Math.min(...m.vis.map(v => v.prix_tvac || Infinity)); m.vauto = Math.max(0, ...m.vis.map(v => v.autonomie_max_km || 0)); });
  const tri = $("#f-tri").value;
  liste.sort((a, b) => tri === "prix-desc" ? b.vmin - a.vmin : tri === "marque" ? a.cle.localeCompare(b.cle) : tri === "batt" ? b.batt - a.batt : tri === "auto" ? b.vauto - a.vauto : a.vmin - b.vmin);
  $("#grid-modeles").innerHTML = liste.map(m => {
    const rf = m.offres.filter(o => o.type_contrat === "renting_financier" && o.loyer_htva);
    const minRf = rf.length ? Math.min(...rf.map(o => o.loyer_htva)) : null;
    return `<article class="card" data-cle="${esc(m.cle)}" tabindex="0">
      <div class="img">${img(m.url_image, `${m.marque} ${m.modele}`)}</div>
      <div class="body">
        <span class="marque">${esc(m.marque)}</span>
        <span class="nom">${esc(m.modele)}</span>
        <span class="prix">dès <b>${eur(m.vmin)}</b> TVAC</span>
        <span class="meta">${eur(m.vmin / TVA)} HTVA · coût société ${eur(m.vmin / TVA * COUT_SOC)}</span>
        <span class="meta">${m.vis.length} version(s) · ${m.trans.map(t => trans(t, true)).join(" / ") || "—"}${m.batt ? ` · jusqu'à ${nb(m.batt, 1)} kWh` : ""}</span>
        <span class="meta">Autonomie WLTP : ${m.vauto ? `jusqu'à <b>${nb(m.vauto)} km</b>` : "non relevée"}</span>
        <span>${minRf ? `<span class="badge ok">Renting dès ${eur(minRf)}/mois HTVA</span>` : m.offres.length ? `<span class="badge">${m.offres.length} offre(s) de loyer</span>` : ""}</span>
      </div></article>`;
  }).join("") || `<p>Aucun modèle ne correspond aux filtres.</p>`;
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
      </div>
    </div>
    <div class="table-wrap"><table class="data">
      <tr><th></th><th>Motorisation</th><th>Finition</th><th>Transmission</th><th class="n">Batterie</th><th class="n">Autonomie WLTP</th><th class="n">Prix TVAC</th><th class="n">HTVA</th><th class="n">Coût société</th><th>Tarif</th><th>Source</th><th>Évol.</th></tr>
      ${vs.map(v => `<tr>
        <td><button class="btn small ${S.cmp.has(v.id) ? "ghost" : ""}" data-cmp="${v.id}">${S.cmp.has(v.id) ? "✓ Comparé" : "+ Comparer"}</button></td>
        <td>${esc(v.motorisation)}${v.ligne ? "" : ' <span class="badge warn" title="Version absente du classeur">nouveau</span>'}</td>
        <td>${esc(v.finition)}</td><td>${trans(v.transmission)}</td>
        <td class="n">${v.batterie_kwh ? nb(v.batterie_kwh, 1) + " kWh" : "—"}</td>
        <td class="n">${autonomie(v)}</td>
        <td class="n"><b>${eur(v.prix_tvac)}</b></td><td class="n">${eur(v.prix_htva)}</td><td class="n">${eur(v.prix_htva * COUT_SOC)}</td>
        <td class="small">${dateFr(v.date_tarif)}</td>
        <td class="small">${lien(v.url_source, SRC[v.type_source] || v.type_source)}<br><span title="${esc(v.remarque)}">ⓘ</span></td>
        <td>${tendance(v)}</td></tr>`).join("")}
    </table></div>
    ${offres.length ? `<h2>Offres de loyer publiées</h2>${tableOffres(offres)}` : `<p class="hint">Aucune offre de loyer publiée relevée pour ce modèle.</p>`}`;
  $$("#dlg-contenu [data-cmp]").forEach(b => b.addEventListener("click", () => { basculerCmp(+b.dataset.cmp); ouvrirModele(cle); }));
  brancherSimuler($("#dlg-contenu"));
  const d = $("#dlg-modele"); if (!d.open) d.showModal();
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
    ${ligne("Date du tarif", v => v.date_tarif, x => dateFr(x))}
    ${ligne("Source", v => v.url_source, (x, v) => lien(x, SRC[v.type_source] || "source"))}
    ${ligne("Page de référence", v => v.url_page, x => lien(x, "page modèle"))}
  </table></div>`;
  $$("#cmp-contenu [data-rm]").forEach(b => b.addEventListener("click", () => { basculerCmp(+b.dataset.rm); S.cmp.size ? $("#cmp-ouvrir").click() : $("#dlg-cmp").close(); }));
  const d = $("#dlg-cmp"); if (!d.open) d.showModal();
});

/* ---------------- Renting : offres publiées ---------------- */
function statutOffre(o) {
  if (!o.fin_validite) return `<span class="badge">validité ?</span>`;
  return o.fin_validite < AUJ ? `<span class="badge bad">expirée ${dateFr(o.fin_validite)}</span>` : `<span class="badge ok">jusqu'au ${dateFr(o.fin_validite)}</span>`;
}
function tableOffres(liste) {
  return `<div class="table-wrap"><table class="data">
    <tr><th>Marque / modèle</th><th>Version</th><th>Contrat</th><th class="n">Loyer HTVA</th><th class="n">Durée</th><th class="n">Acompte</th><th class="n">OA</th><th class="n">km/an</th><th class="n">Total loyers + acompte</th><th>Organisme</th><th>Validité</th><th></th></tr>
    ${liste.map(o => `<tr>
      <td><b>${esc(o.marque)}</b> ${esc(o.modele)}</td>
      <td>${esc(o.version)} <span title="${esc(o.remarque)}">ⓘ</span></td>
      <td>${TYPES[o.type_contrat] || esc(o.type_contrat)}</td>
      <td class="n"><b>${eur(o.loyer_htva)}</b></td>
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
    (!$("#o-valides").checked || (o.fin_validite && o.fin_validite >= AUJ)) &&
    (!t || `${o.marque} ${o.modele} ${o.version} ${o.organisme}`.toLowerCase().includes(t))
  ).sort((a, b) => (a.loyer_htva || 0) - (b.loyer_htva || 0));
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
const CHAMPS = [
  ["organisme", "Organisme", "text"], ["vehicule", "Véhicule", "text"], ["prix_htva", "Prix véhicule HTVA", "number"],
  ["duree", "Durée (mois)", "number"], ["acompte", "Acompte / 1er loyer majoré HTVA", "number"], ["loyer", "Loyer mensuel HTVA", "number"],
  ["oa_pct", "Option d'achat (% du prix)", "number"], ["oa_eur", "ou OA (€ HTVA)", "number"], ["frais", "Frais de dossier HTVA", "number"],
];
let DEVIS = [];
function sauverDevis() { localStorage.setItem("devis", JSON.stringify(DEVIS)); }
function ajouterDevis(d) { DEVIS.push({ organisme: "", vehicule: "", prix_htva: "", duree: 60, acompte: 0, loyer: "", oa_pct: 15, oa_eur: "", frais: 0, ...d }); sauverDevis(); rendreSim(); }
function initSimulateur() {
  try { DEVIS = JSON.parse(localStorage.getItem("devis") || "[]"); } catch { DEVIS = []; }
  $("#s-ajout").addEventListener("click", () => ajouterDevis({}));
  $("#s-vider").addEventListener("click", () => { if (confirm("Effacer tous les devis du simulateur ?")) { DEVIS = []; sauverDevis(); rendreSim(); } });
  $("#s-tva").addEventListener("input", rendreSim); $("#s-actu").addEventListener("input", rendreSim);
  rendreSim();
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
  const loyers = l * n, sansOA = ac + loyers + fr, avecOA = sansOA + oa;
  const va = ac + fr + Array.from({ length: n }, (_, t) => l / (1 + rm) ** t).reduce((a, b) => a + b, 0) + oa / (1 + rm) ** n;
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
  const best = k => Math.min(...res.map(r => r[k]).filter(x => x != null && !isNaN(x) && x > 0));
  t.innerHTML = `<tr><th>Champ</th>${DEVIS.map((_, i) => `<th>Devis ${i + 1} <button class="btn small ghost" data-del="${i}">✕</button></th>`).join("")}</tr>
    ${CHAMPS.map(([k, lbl, type]) => `<tr><th>${lbl}</th>${DEVIS.map((d, i) => `<td><input type="${type}" data-i="${i}" data-k="${k}" value="${esc(d[k] ?? "")}" step="any"></td>`).join("")}</tr>`).join("")}
    ${[["Option d'achat (€ HTVA)", "oa", eur], ["OA en % du prix", "oaPct", x => x == null ? "—" : nb(x, 1) + " %"],
       ["Total sans rachat (HTVA)", "sansOA", eur], ["Total avec rachat (HTVA)", "avecOA", eur],
       ["Total avec rachat, TVA non récupérée incluse", "netTva", eur], ["Coût actualisé (TVA non récupérée incluse)", "va", eur],
       ["Surcoût vs prix du véhicule", "surcout", eur], ["Taux implicite annuel", "taux", x => x == null ? "—" : nb(x, 2) + " %"]]
      .map(([lbl, k, f]) => { const b = best(k); return `<tr><th>${lbl}</th>${res.map(r => `<td class="n ${r[k] === b && res.length > 1 && ["netTva", "va", "taux", "surcout"].includes(k) ? "best" : ""}">${f(r[k])}</td>`).join("")}</tr>`; }).join("")}
    <tr><th>Remarques</th>${res.map((r, i) => `<td class="small">${[
      !r.oaConnue ? "⚠ OA inconnue : saisissez-la pour un calcul juste." : r.oaPct != null && r.oaPct <= 15 ? "OA ≤ 15 % : plutôt un leasing financier." : "",
      r.surcout != null && r.surcout < 0 ? "⚠ Total inférieur au prix du véhicule : vérifiez acompte, OA et prix (données incomplètes ?)." : "",
      esc(DEVIS[i].note || ""), DEVIS[i].source ? lien(DEVIS[i].source, "offre source") : ""].filter(Boolean).join("<br>")}</td>`).join("")}</tr>`;
  $$("#t-sim input").forEach(inp => inp.addEventListener("change", () => {
    const d = DEVIS[+inp.dataset.i]; d[inp.dataset.k] = inp.type === "number" ? (inp.value === "" ? "" : +inp.value) : inp.value;
    sauverDevis(); rendreSim();
  }));
  $$("#t-sim [data-del]").forEach(b => b.addEventListener("click", () => { DEVIS.splice(+b.dataset.del, 1); sauverDevis(); rendreSim(); }));
  const ok = res.map((r, i) => ({ r, i })).filter(x => x.r.va > 0).sort((a, b) => a.r.va - b.r.va);
  $("#sim-synthese").innerHTML = ok.length > 1
    ? `<p>Le devis le moins cher en coût actualisé est le <b>devis ${ok[0].i + 1}</b> (${esc(DEVIS[ok[0].i].organisme || "sans nom")}) : ${eur(ok[0].r.va)}, soit ${eur(ok[1].r.va - ok[0].r.va)} de moins que le suivant.</p><p class="small">Les loyers sont supposés payables d'avance. Comparez des devis à durée, kilométrage et véhicule identiques.</p>`
    : `<p class="small">Les loyers sont supposés payables d'avance. Ajoutez au moins deux devis pour les classer.</p>`;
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
        <td>${{ marque: "Marque", energeticien: "Énergéticien", installateur: "Installateur" }[b.categorie] || esc(b.categorie)}</td>
        <td class="n">${b.puissance_max_kw ? nb(b.puissance_max_kw) + " kW" + lim : "—"}</td>
        <td class="n">${b.prix != null ? eur(b.prix) + " " + esc(b.base_prix) : '<span class="badge">sur devis</span>'}</td>
        <td class="n">${eur(ttc)}</td><td>${esc(b.installation_incluse)}</td><td class="small">${esc(b.inclus)}</td>
        <td class="small">${esc(b.remboursement_employeur)}</td>
        <td class="small">${lien(b.url, "source")}<br>${dateFr(b.date_releve)}<br><span title="${esc(b.remarque)}">ⓘ ${esc(b.remarque).slice(0, 60)}</span></td></tr>`;
    }).join("");
}

/* ---------------- Démarrage ---------------- */
const h = location.hash.slice(1);
if (["voitures", "renting", "bornes", "infos"].includes(h)) onglet(h);
charger().catch(e => { $("#meta").textContent = "Erreur de chargement des données : " + e.message; console.error(e); });

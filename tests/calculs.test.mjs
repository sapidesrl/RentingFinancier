// Tests des calculs du site (TCO, ATN, loyers, comparaison des financements).
// Lancer : node --test tests/*.test.mjs
// Le script du site est chargé dans un contexte isolé avec un faux DOM minimal.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const RACINE = new URL("..", import.meta.url);
const code = readFileSync(new URL("site/app.js", RACINE), "utf8");
const fiscalite = JSON.parse(readFileSync(new URL("site/data/fiscalite.json", RACINE), "utf8"));

// Faux DOM : chaque sélecteur « #id » renvoie un élément dont on peut régler value / checked.
const champs = {};
const el = id => (champs[id] ??= { id, value: "", checked: false, innerHTML: "", textContent: "", title: "", hidden: false, dataset: {}, options: [], style: {},
  addEventListener() {}, setAttribute() {}, scrollIntoView() {}, querySelector: () => null, querySelectorAll: () => [], classList: { add() {}, remove() {} } });
const documentStub = {
  querySelector: s => (s.startsWith("#") ? el(s.slice(1)) : null),
  querySelectorAll: () => [],
  getElementById: id => el(id),
  createElement: () => el("__tmp"),
  body: el("body"),
  documentElement: { lang: "fr" },
  addEventListener() {},
};
const ctx = vm.createContext({
  document: documentStub, window: {}, location: { hash: "", origin: "", pathname: "/" },
  history: { replaceState() {} }, localStorage: { getItem: () => null, setItem() {} },
  fetch: () => new Promise(() => {}), console, Intl, Math, Date, JSON, URL, Promise, setTimeout,
  btoa: s => Buffer.from(s, "binary").toString("base64"), atob: s => Buffer.from(s, "base64").toString("binary"),
  unescape, escape, encodeURIComponent, decodeURIComponent, alert() {}, prompt() {}, navigator: {},
});
vm.runInContext(code + "\n;globalThis.__T = { S, simuler, loyerCalcule, comparerFinancements, calculTco, fisc, fiscAn, budgetMobilite, comparerThermique, netDirigeant, calculSolaire, comparerDirigeant, calculIndependant, coutNetMensuel, netOffre, servicesInclus };", ctx);
const T = ctx.__T;
T.S.fiscalite = fiscalite;
T.S.entretien = [];

const V = { marque: "Test", modele: "Modèle", prix_htva: 40000, prix_tvac: 48400 };
const P0 = (o = {}) => ({
  v: V, km: 20000, n: 60, mode: "loyer", loyer: 600, ac: 0, oaPct: 20, taux: 5,
  entSel: null, entManuel: 30, pneus: 400, assur: 1200, taxes: 100, tmc: 0,
  conso: 18, kwh: 0.25, rec: 0.5, pdom: 0.7, ppub: 0.2, creg: 0.32, kwhpub: 0.55, revente: null,
  deduc: 1, isoc: 0.25, co2: 42.34, atnRej: 0.4, catval: 48400, contrib: 0, marginal: 0.5, ...o,
});
const proche = (a, b, eps = 0.01, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg || ""} ${a} ≠ ${b}`);

test("loyer calculé à taux zéro = (prix − acompte − option) / durée", () => {
  proche(T.loyerCalcule(36000, 0, 0, 36, 0), 1000);
  proche(T.loyerCalcule(36000, 6000, 6000, 24, 0), 1000);
});

test("loyer calculé avec taux : la valeur actuelle des loyers + option = prix − acompte (loyers payés d'avance)", () => {
  const prix = 40000, ac = 2000, oa = 8000, n = 48, taux = 6;
  const loyer = T.loyerCalcule(prix, ac, oa, n, taux);
  const r = (1 + taux / 100) ** (1 / 12) - 1;
  let va = 0; for (let t = 0; t < n; t++) va += loyer / (1 + r) ** t;
  va += oa / (1 + r) ** n;
  proche(va, prix - ac, 0.01);
});

test("ATN : 6/7 × 4 % × coefficient d'âge, avec le minimum légal", () => {
  const R = T.simuler(P0({ catval: 50000 }));
  const mini = T.fiscAn("atn_min_an", 0);
  proche(R.annees[0].atnBrut, Math.max(mini, 50000 * 6 / 7 * 0.04));          // 1re année : 1 714,29 €
  proche(R.annees[1].atnBrut, Math.max(mini, 50000 * 6 / 7 * 0.04 * 0.94));   // 2e année : minimum
  assert.equal(R.annees[1].atnMinApplique, mini > 50000 * 6 / 7 * 0.04 * 0.94);
});

test("contribution personnelle déduite de l'ATN", () => {
  const R = T.simuler(P0({ catval: 70000, contrib: 50 }));
  proche(R.annees[0].atn, R.annees[0].atnBrut - 50 * 12);
});

test("TCO : TCO1 = somme des postes, TCO3 = TCO2 − ISOC × TCO1", () => {
  const R = T.simuler(P0());
  for (const a of R.annees) {
    proche(a.tco1, a.fin + a.ent + a.pneus + a.assur + a.taxes + a.energie + a.tvaNr + a.co2);
    proche(a.tco3, a.tco2 - 0.25 * a.tco1);
  }
  proche(R.T.fin, 600 * 60);
});

test("déductibilité 100 % : seul l'impôt sur l'ATN rejeté sépare TCO2 de TCO1", () => {
  const R = T.simuler(P0());
  proche(R.T.nonDeduc, 0);
  proche(R.T.tco2 - R.T.tco1, 0.25 * 0.4 * R.T.atn);
});

test("TVA non récupérable : 21 % × (1 − récupération) sur loyer, entretien, pneus et énergie hors domicile", () => {
  const P = P0({ rec: 0.5 }), R = T.simuler(P);
  const a = R.annees[0];
  proche(a.tvaNr, (a.fin + a.ent + a.pneus + a.ePub + a.eBur) * 0.21 * 0.5);
});

function comparer(P, f = {}) {
  const d = { "f-actu": "0", "f-amort": "5", "f-cr-taux": "0", "f-cr-apport": "0", "f-op-loyer": "", ...f };
  for (const [k, v] of Object.entries(d)) el(k).value = v;
  el("f-op-ent").checked = true; el("f-op-pneus").checked = true; el("f-int-100").checked = true;
  const R = T.simuler(P);
  return T.comparerFinancements({ P, R, n: R.n });
}

test("achat comptant : décaissement et économie d'impôt vérifiables à la main", () => {
  const P = P0({ revente: 15000 }), X = comparer(P), T_ = T.simuler(P).T;
  const vnr = 0.21 * 0.5, base = 40000 * (1 + vnr);
  const commun = T_.ent + T_.pneus + T_.assur + T_.taxes + T_.energie + T_.co2 + (T_.ent + T_.pneus + T_.ePub + T_.eBur) * vnr;
  const ac = X.F.find(f => f.cle === "ac");
  proche(ac.decaisse, base + commun - 15000 + 0.25 * 15000, 0.05, "décaissement");
  proche(ac.ecoImpot, 0.25 * (base + commun), 0.05, "économie d'impôt");
});

test("crédit à 0 % sans apport = achat comptant (taux d'actualisation nul)", () => {
  const P = P0({ revente: 12000 }), X = comparer(P);
  const cr = X.F.find(f => f.cle === "cr"), ac = X.F.find(f => f.cle === "ac");
  proche(cr.net, ac.net, 0.05);
  proche(cr.interets, 0);
});

test("leasing opérationnel : entretien et pneus inclus ne sont pas comptés deux fois", () => {
  const P = P0(), X = comparer(P, { "f-op-loyer": "700" }), T_ = T.simuler(P).T;
  const lo = X.F.find(f => f.cle === "lo"), rf = X.F.find(f => f.cle === "rf");
  proche(rf.autres - lo.autres, (T_.ent + T_.pneus) * (1 + 0.21 * 0.5), 0.05);
  proche(lo.fin, 700 * 60 * (1 + 0.21 * 0.5), 0.05);
});

test("leasing opérationnel tout compris : assurance et taxes incluses retirées des frais (sans TVA)", () => {
  const P = P0(), T_ = T.simuler(P).T;
  el("f-op-assur").checked = true; el("f-op-taxes").checked = true;
  const lo = comparer(P, { "f-op-loyer": "700" }).F.find(f => f.cle === "lo");
  el("f-op-assur").checked = false; el("f-op-taxes").checked = false;
  const lo0 = comparer(P, { "f-op-loyer": "700" }).F.find(f => f.cle === "lo");
  proche(lo0.autres - lo.autres, T_.assur + T_.taxes, 0.05);
});

test("renting : option levée seulement si la revente dépasse l'option", () => {
  const oa = 40000 * 0.2;
  const haut = comparer(P0({ revente: oa + 5000 })).F.find(f => f.cle === "rf");
  const bas = comparer(P0({ revente: oa - 5000 })).F.find(f => f.cle === "rf");
  proche(haut.fin_mt, oa - (oa + 5000));
  proche(bas.fin_mt, 0);
});

test("paramètres fiscaux annuels : la clé la plus récente ≤ année en cours est utilisée", () => {
  T.S.fiscalite = { ...fiscalite, atn_min_an_2099: { valeur: 9999 } };
  assert.notEqual(T.fiscAn("atn_min_an", 0), 9999);
  T.S.fiscalite = fiscalite;
});

test("thermique : % ATN = 5,5 + (CO2 − référence) × 0,1 et cotisation CO2 ONSS 2026 (essence 130 g/km)", () => {
  const X = T.comparerThermique({ evCat: 48000, evCout: 9000, thCat: 40000, thCout: 9000, co2: 130, carb: "essence", marg: 0.5, carbuPrive: false });
  proche(X.pctTh, 5.5 + (130 - 70) * 0.1);                        // 11,5 %
  proche(X.ans[0].atnTh, 40000 * 6 / 7 * 0.115);                    // 3 942,86 €
  proche(X.ans[0].co2Th / 12, (130 * 9 - 768) / 12 * 1.6291 * 4);   // 218,30 €/mois
  proche(X.ans[0].co2Ev / 12, 42.34);
  proche(X.ans[0].ecoTh, 0);                                         // thermique acquise en 2026 : 0 % déductible
  proche(X.ans[0].ecoEv, 0.25 * 9000);
});

test("thermique : le % ATN reste entre 4 % et 18 %", () => {
  assert.equal(T.comparerThermique({ evCat: 1, evCout: 0, thCat: 1, thCout: 0, co2: 400, carb: "diesel", marg: 0, carbuPrive: false }).pctTh, 18);
  assert.equal(T.comparerThermique({ evCat: 1, evCout: 0, thCat: 1, thCout: 0, co2: 10, carb: "essence", marg: 0, carbuPrive: false }).pctTh, 4);
});

test("dirigeant : net après cotisations INASTI et IPP, vérifié à la main (60 000 € brut, 7 % communaux)", () => {
  const r = T.netDirigeant(60000, 0.07);
  // frais forfaitaires 1 800 € ; cotisations c = 20,5 % × 1,0305 × (58 200 − c) → c = 10 150,58 €
  proche(r.forfait, 1800);
  proche(r.cotisations, 0.205 * 1.0305 * 58200 / (1 + 0.205 * 1.0305), 0.05);
  const imp = 58200 - r.cotisations;
  const bareme = 16720 * 0.25 + (29510 - 16720) * 0.40 + (imp - 29510) * 0.45;
  proche(r.ipp, (bareme - 11550 * 0.25) * 1.07, 0.05);
  proche(r.net, 60000 - r.cotisations - r.ipp);
});

test("dirigeant : la rémunération supplémentaire trouvée donne exactement le net visé", () => {
  const X = T.comparerDirigeant({ brut: 60000, cat: 48000, cout: 9000, priv: 10900, km: 8000, comm: 0.07, isoc: 0.2 });
  const net = T.netDirigeant(60000 + X.B.brutSupp, 0.07).net - T.netDirigeant(60000, 0.07).net;
  proche(net, 10900 - X.B.indemn, 0.5);
  proche(X.atn, Math.max(1690, 48000 * 6 / 7 * 0.04));
});

test("solaire : remboursement au forfait et coût réel du ménage", () => {
  const X = T.calculSolaire({ reg: "fla", km: 20000, conso: 17, dom: 0.7, pv: 0.4, reseau: 0.33, regime: "inj", inj: 0.03, abo: 0 });
  proche(X.kwh, 20000 * 0.17 * 0.7);                       // 2 380 kWh
  proche(X.rembourse, 2380 * 0.3225);
  proche(X.coutReel, 2380 * 0.6 * 0.33 + 2380 * 0.4 * 0.03);
  proche(X.gain, X.rembourse - X.coutReel);
});

test("indépendant en personne physique : TVA selon la méthode, frais réels au prorata des km, forfait domicile-lieu de travail", () => {
  const q = { rev: 60000, ht: 8000, sans: 1200, km: 20000, kmPro: 8000, dist: 10, jours: 200, meth: "registre", lieu: "fixe", an: "2026", assuj: true, comm: 0.07 };
  const X = T.calculIndependant(q);
  assert.equal(X.kmDt, 4000); assert.equal(X.kmPriv, 8000);
  assert.ok(Math.abs(X.tvaRec - 8000 * 0.21 * 0.4) < 0.01); // registre : 8 000 / 20 000 = 40 % < plafond de 50 %
  assert.ok(Math.abs(X.reels - (8000 * 1.21 + 1200 - X.tvaRec) * 0.4) < 0.01);
  assert.ok(Math.abs(X.forfaitDt - 4000 * 0.15) < 1e-9); // art. 66, § 4
  assert.ok(Math.abs(X.deductible - X.reels - X.forfaitDt) < 1e-9);
  assert.ok(Math.abs(T.calculIndependant({ ...q, kmPro: 18000 }).tvaRec - 8000 * 0.21 * 0.5) < 0.01); // plafond de 50 %
  assert.ok(Math.abs(T.calculIndependant({ ...q, meth: "forfait" }).recPct - 0.35) < 1e-9);
  assert.ok(Math.abs(T.calculIndependant({ ...q, meth: "semi" }).proTva - (1 - (10 * 2 * 200 + 6000) / 20000)) < 1e-9);
  assert.equal(T.calculIndependant({ ...q, assuj: false }).tvaRec, 0);
  assert.equal(T.netDirigeant(60000, 0.07, false).forfait, 0);
  assert.ok(X.pour100 > 40 && X.pour100 < 70, X.pour100);
  assert.ok(Math.abs(X.net - (X.apresTva - X.eco)) < 0.01);
  assert.ok(Math.abs(T.calculIndependant({ ...q, an: "2027" }).reels / X.reels - 0.95) < 1e-9); // 2027 : 95 %
  // domicile → clients, sans lieu fixe : pas de forfait, tout aux frais réels
  const A = T.calculIndependant({ ...q, lieu: "aucun", kmPro: 12000 });
  assert.equal(A.kmDt, 0); assert.equal(A.forfaitDt, 0); assert.equal(A.kmPriv, 8000);
  assert.ok(Math.abs(A.proTva - 0.6) < 1e-9 && Math.abs(A.proIpp - 0.6) < 1e-9);
  assert.ok(Math.abs(T.calculIndependant({ ...q, lieu: "aucun", meth: "semi" }).proTva - (1 - 6000 / 20000)) < 1e-9);
  // même client au moins 40 jours : forfait à l'impôt, mais trajets professionnels pour la TVA
  const C = T.calculIndependant({ ...q, lieu: "client", kmPro: 4000 });
  assert.ok(Math.abs(C.forfaitDt - 600) < 1e-9);
  assert.ok(Math.abs(C.proTva - 8000 / 20000) < 1e-9 && Math.abs(C.proIpp - 0.2) < 1e-9);
});

test("coût net mensuel : société (ISOC, TVA 50 %, ATN du dirigeant) et indépendant (même calcul que le guide)", () => {
  const H = { profil: "societe", isoc: 20, marginal: 50, rev: 60000, pro: 70, assuj: true, comm: 7, svcEnt: 0, svcAssur: 0, an: "2026" };
  const c = { ht: 500, sans: 0, catval: 48400 };
  const so = T.coutNetMensuel(c, H);
  const atnMois = Math.max(T.fiscAn("atn_min_an", 0), 48400 * 6 / 7 * 0.04) / 12;
  const cout = 500 * (1 + 0.21 * 0.5);
  assert.ok(Math.abs(so.net - (cout * (1 - 0.2) + atnMois * (0.2 * 0.17 + 0.5))) < 1e-6);
  const ind = T.coutNetMensuel(c, { ...H, profil: "independant" });
  const X = T.calculIndependant({ rev: 60000, ht: 6000, sans: 0, km: 100, kmPro: 70, dist: 0, jours: 0, meth: "registre", lieu: "aucun", an: "2026", assuj: true, comm: 0.07 });
  assert.ok(Math.abs(ind.net - X.net / 12) < 1e-9);
  assert.equal(ind.atn, 0);
  // services : ajoutés aux offres sans services, pas au leasing opérationnel qui les comprend
  const T0 = { ...H, svcEnt: 40, svcAssur: 80 };
  const rf = { type_contrat: "renting_financier", loyer_htva: 400, duree_mois: 60, acompte_htva: 3000, marque: "X", modele: "Y" };
  const op = { type_contrat: "leasing_operationnel", loyer_htva: 400, duree_mois: 60, marque: "X", modele: "Y", remarque: "entretien, pneus, assurance omnium, taxes compris" };
  assert.deepEqual({ ...T.servicesInclus(op) }, { ent: true, assur: true });
  assert.ok(Math.abs(T.netOffre(rf, T0).paye - ((400 + 50 + 40) * 1.21 + 80)) < 1e-9);
  assert.ok(Math.abs(T.netOffre(op, T0).paye - 400 * 1.21) < 1e-9);
});

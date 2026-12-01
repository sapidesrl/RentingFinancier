// Relevé des BMW électriques d'occasion (BMW Premium Selection), dans Chrome, modèle par modèle
// (une page avec tout le stock électrique devient trop lourde au-delà de ~400 voitures).
//
// Pour chaque modèle M de MODELES, ouvrir :
//   https://www.bmw.be/fr-be/sl/vehiclefinder_uc/results?filters=<encodeURIComponent(encodeURIComponent(JSON.stringify({MARKETING_MODEL_RANGE:[M],ENGINE_VARIANT:["ELECTRIC"]})))>
// puis exécuter ce fichier, et appeler : await BMW.charger(); BMW.extraire();
// Quand tous les modèles sont faits : BMW.telecharger()  -> bmw_<AAAA-MM-JJ>.json à placer dans sources/occasions/
// puis : python3 scripts/occasions_stock.py --sans-web
window.BMW = {
  MODELES: ["i3_NA0", "i4_G26E", "i5_G60E", "i5_G61E", "i7_G70E", "iX_I20", "iX1_U11E", "iX2_U10E", "iX3_NA5"],
  compte() { const m = document.body.innerText.match(/(\d+) des (\d+) véhicules/); return m ? [+m[1], +m[2]] : [0, 0]; },
  async charger(maxMs = 35000) {
    const btn = () => { const nb = [...document.querySelectorAll("neo-button")].find(e => /Montrer plus/.test(e.textContent)); return nb ? (nb.shadowRoot && nb.shadowRoot.querySelector("button")) || nb : null; };
    let [n0, tot] = this.compte(); const t0 = Date.now();
    while (n0 < tot && Date.now() - t0 < maxMs) {
      const b = btn(); if (!b) break; b.click();
      let w = 0; while (this.compte()[0] <= n0 && w < 40) { await new Promise(r => setTimeout(r, 250)); w++; }
      const n = this.compte()[0]; if (n <= n0) break; n0 = n;
    }
    return this.compte();
  },
  extraire() {
    const MOIS = { janvier: 1, février: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, août: 8, septembre: 9, octobre: 10, novembre: 11, décembre: 12 };
    const nb = s => s ? +String(s).replace(/[^\d,]/g, "").replace(",", ".") : null;
    const deep = n => { let s = ""; const rec = x => { if (x.nodeType === 3) { s += " " + x.nodeValue; return; } if (x.nodeType !== 1 && x.nodeType !== 11) return; if (x.tagName === "STYLE" || x.tagName === "SCRIPT") return; if (x.shadowRoot) rec(x.shadowRoot); for (const c of x.childNodes) rec(c); }; rec(n); return s.replace(/\s+/g, " ").trim(); };
    const tous = (r, f) => { for (const e of r.querySelectorAll("*")) { f(e); if (e.shadowRoot) tous(e.shadowRoot, f); } };
    const cartes = []; tous(document, e => { if (e.tagName === "LI" && /card-container/.test(e.className)) cartes.push(e); });
    const stock = JSON.parse(localStorage.getItem("occ_bmw") || "{}");
    let n = 0;
    for (const li of cartes) {
      let a = null; tous(li, e => { if (!a && e.tagName === "A" && /vehiclefinder_uc\/details\//.test(e.getAttribute("href") || "")) a = e; });
      if (!a) continue;
      const url = a.getAttribute("href").split("?")[0];
      const t = deep(li);
      const titre = deep(a) || (t.match(/(BMW i\S*[^€]*?) (?:Véhicule de démonstration|Voiture d'occasion|Loaded|Mensualité|PRIX D'OFFRE)/) || [])[1] || "";
      const immat = t.match(/Électrique (?:([\d\s.]+) km )?(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) (\d{4})/i);
      stock[url] = {
        url, modele: (titre.match(/^BMW (iX\d?|i\d)/) || [])[1] || "", version: titre.replace(/^BMW /, ""),
        prix_tvac: nb((t.match(/PRIX D'OFFRE ([\d\s.,]+) €/i) || [])[1]),
        tva: /TVA déductible/i.test(t) ? "récupérable" : "",
        km: immat && immat[1] ? nb(immat[1]) : null,
        immatriculation: immat ? `${immat[3]}-${String(MOIS[immat[2].toLowerCase()]).padStart(2, "0")}` : "",
        autonomie_km: nb((t.match(/Autonomie électrique \(combinée\) ([\d\s.]+) km/i) || [])[1]),
        demonstration: /Véhicule de démonstration/i.test(t),
        vendeur: ((t.match(/g \/ km (.+?) Afficher les détails/i) || [])[1] || "").trim(),
      };
      n++;
    }
    localStorage.setItem("occ_bmw", JSON.stringify(stock));
    return `${n} fiche(s) lues sur cette page ; ${Object.keys(stock).length} BMW au total`;
  },
  telecharger() {
    const data = Object.values(JSON.parse(localStorage.getItem("occ_bmw") || "{}"));
    const el = document.createElement("a");
    el.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    el.download = `bmw_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(el); el.click();
    localStorage.removeItem("occ_bmw");
    return `${data.length} BMW enregistrées`;
  },
};
"BMW prêt";

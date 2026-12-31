// Contrôle de mise en page, du téléphone au très grand écran : rien ne dépasse à droite, les titres partagent le bord
// gauche de l'en-tête, aucun paragraphe n'est écrasé dans une colonne étroite. À chaque envoi, avant la publication.
// Usage : node largeurs.mjs DOSSIER_DU_SITE   (Playwright requis ; CHROMIUM : chemin d'un navigateur déjà installé)
import { chromium } from "playwright"; import { spawn } from "child_process";
const dossier = process.argv[2] || ".", port = 8600 + Math.floor(Math.random() * 300), url = `http://127.0.0.1:${port}/`;
const serveur = spawn("python3", ["-m", "http.server", String(port), "-d", dossier], { stdio: "ignore" }); await new Promise(r => setTimeout(r, 1200));
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const PAGES = ["#/", "#/c/s7/0", "#/c/s7/6", "#/c/s2/1", "#/c/s8/3", "#/c/t2/5", "#/c/p1/19", "#/c/i3/2", "#/c/s2/5", "#/c/s3/fin", "#/c/s8/fin", "#/c/defis/3", "#/defis", "#/memo", "#/revisions", "#/bac", "#/profil"];
const mesure = () => {
  const pb = [], vis = e => e.getClientRects().length && e.getBoundingClientRect().height > 2, g = parseFloat(getComputedStyle(document.querySelector(".entete")).paddingLeft);
  for (const s of [".hero h1", ".hero-texte", ".fil .retour", ".lire > h1", ".page > h1", ".etape.bilan > h1", ".parcours > header h2", ".pied > span", ".prof #resultats > h2", ".prof-sauvegarde > h2"]) { const e = document.querySelector(s); if (e && vis(e) && Math.abs(e.getBoundingClientRect().left - g) > 2) pb.push(`${s} commence à ${Math.round(e.getBoundingClientRect().left)} px au lieu de ${Math.round(g)}`); }
  document.querySelectorAll("main p, main .prose li").forEach(e => { if (!vis(e) || e.closest("table, .sr, .pap")) return; const r = e.getBoundingClientRect(), t = e.innerText.trim(); if (t.length > 70 && r.width < 190) pb.push(`paragraphe écrasé (${Math.round(r.width)} px) : ${t.slice(0, 60)}`); });
  if (document.documentElement.scrollWidth > innerWidth) pb.push(`la page dépasse de ${document.documentElement.scrollWidth - innerWidth} px`);
  document.querySelectorAll("main .btn, main h1, main h2, main strong").forEach(e => { const r = e.getBoundingClientRect(); if (vis(e) && r.right > document.documentElement.clientWidth + 1 && !e.closest(".defile")) pb.push(`sort de l'écran : ${e.textContent.trim().slice(0, 40)}`); });
  return pb;
};
let vues = 0, defauts = 0;
for (const w of [360, 390, 768, 901, 1024, 1280, 1440, 1920, 2560, 3440]) {
  const p = await (await nav.newContext({ viewport: { width: w, height: 1000 }, serviceWorkers: "block", reducedMotion: "reduce" })).newPage();
  const noter = async nom => { vues++; for (const m of await p.evaluate(mesure)) { defauts++; console.log(`${w} px, ${nom} : ${m.slice(0, 300)}`); } };
  p.on("pageerror", e => { defauts++; console.log(`${w} px : erreur JavaScript, ${e.message}`); });
  await p.route("**/pyodide/**", r => r.abort());      // la mise en page se contrôle sans charger Python
  await p.goto(url + "index.html"); await p.waitForTimeout(400); await noter("accueil, première visite");
  await p.evaluate(() => { const f = S.faits; PARCOURS.find(x => x.id === "seconde").chapitres.slice(0, 7).forEach((c, n) => c.etapes.slice(0, n < 6 ? 99 : 6).forEach((e, i) => { f[idEtape(c, i)] = { e: i % 4 ? 3 : 2, j: "2020-01-01" }; })); Object.assign(S, { pseudo: "Léa M.", xp: 930, sauvPlusTard: 9999 }); sauver(); });
  for (const h of PAGES) { await p.goto("about:blank"); await p.goto(url + "index.html" + h); await p.waitForTimeout(200); await noter(h); }
  await p.goto(url + "prof.html"); await p.waitForTimeout(300); await noter("espace professeur"); await p.click("#exemple"); await p.waitForTimeout(300); await noter("espace professeur, toutes les classes");
  await p.click('[data-onglet="DEMO-A"]'); await p.click("#lien"); await p.waitForTimeout(200); await noter("espace professeur, une classe");
  await p.context().close();
}
await nav.close(); serveur.kill(); console.log(`${vues} vues contrôlées, ${defauts} défaut(s).`); process.exit(defauts ? 1 : 0);

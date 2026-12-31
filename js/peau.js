"use strict";
/* Les serpents du site : celui de l'accueil, dont un programme Python écrit la peau ;
   celui de chaque parcours, qui mue de la tête vers la queue à mesure que les étapes sont réussies ;
   celui du chapitre, un anneau par étape. */
const Peau = (() => {
  const q = (s, r = document) => r.querySelector(s), qq = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches, nuit = () => document.documentElement.dataset.theme === "sombre";
  const ombre = () => nuit() ? "rgba(0,0,0,.34)" : "rgba(38,18,63,.18)";
  /* La robe de chaque parcours : couleur du corps, couleur des anneaux entre deux chapitres. */
  const ROBES = { seconde: ["vert", "jaune"], snt: ["turquoise", "blanc"], ia: ["violet", "rose"], premiere: ["bleu", "turquoise"], terminale: ["rouge", "noir"], defis: ["jaune", "noir"] };
  /* « Verts », « VERTE », « jaunes »… : on reconnaît la couleur sans exiger l'accord. */
  const SYN = { verte: "vert", bleue: "bleu", violette: "violet", noire: "noir", blanche: "blanc", brune: "brun", marron: "brun", grise: "gris" };
  const couleur = m => { let c = m.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); for (const x of [c, c.replace(/s$/, ""), c.replace(/e$/, ""), c.replace(/es$/, "")]) { if (SYN[x]) return SYN[x]; if (Serpent.PEAUX[x] && x !== "mue" && x !== "jointure") return x; } return null; };

  /* ---------- Accueil ---------- */
  let bandes = [], anciennes = [], front = 1, anim = 0;
  const deSortie = t => t.split("\n").filter(l => l.trim()).slice(0, 80).map(l => couleur(l) || "mue");
  function geometrie() {
    const h = q(".hero"), cv = q(".hero-serpent"); if (!h || !cv) return null;
    const W = cv.parentElement.clientWidth, H = cv.clientHeight, petit = W < 900, R = petit ? 19 : Math.min(48, 24 + W * .0085);
    // Un méandre : la direction oscille, la courbure reste assez douce pour que les écailles ne se froissent pas.
    const om = petit ? 1.3 : 1.36, M = 2 * Math.PI * om * 1.16 * R, d = q(".hero-demo").getBoundingClientRect(), g = cv.getBoundingClientRect(), xt = petit ? W - R * 3.2 : Math.min(W - R * 2.4, d.right - g.left - R * 1.7);
    const gauche = petit ? 24 : Math.max(36, q(".hero-texte").getBoundingClientRect().left - g.left), brut = []; let x = xt - R * .8, y = 0, haut = 0;
    for (let s = 0; x > gauche && s < 9000; s += 2) { const t = om * Math.sin(2 * Math.PI * s / M); brut.push([x, y]); x -= 2 * Math.cos(t); y -= 2 * Math.sin(t); if (s < M / 2) haut = Math.max(haut, -y); }
    const amp = haut / 2, bas = H - R * 1.75, yb = bas - amp; brut.forEach(p => p[1] += bas);
    const h0 = Math.max(R * 3.2, bas - haut - R * (petit ? .3 : .9)), cou = Serpent.lisser([[xt - R * .1, h0], [xt + R * .95, h0 + R * 1.1], [xt + R * 1.35, (h0 + bas) / 2], [xt + R * .95, bas - R * .85], [xt + R * .1, bas - R * .1], [xt - R * .8, bas]], 3).map(p => [p.x, p.y]);
    return { cv, W, H, R, yb, amp, l: Serpent.echantillonner([...cou.slice(0, -1), ...brut], 2) };
  }
  function branche(c, g) {
    const { W, R, yb } = g, b = nuit() ? ["#6A4A8C", "#4A2F6B", "#8767AA"] : ["#6B4391", "#4B2A6E", "#9068B8"], y = x => yb + Math.sin(x / W * 5 + 1) * R * .22, e = x => R * (.62 - .16 * x / W);
    c.fillStyle = b[0]; c.beginPath(); c.moveTo(-10, y(0) - e(0)); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y(x) - e(x)); for (let x = W + 20; x >= -20; x -= 20) c.lineTo(x, y(x) + e(x)); c.fill();
    c.fillStyle = b[1]; c.beginPath(); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, y(x) + e(x) * .3); for (let x = W + 20; x >= -20; x -= 20) c.lineTo(x, y(x) + e(x) + 1); c.fill();
    c.strokeStyle = b[2]; c.lineWidth = Math.max(1.5, R * .07); c.lineCap = "round"; for (let k = 0; k < W / 70; k++) { const x = k * 70 + Serpent.hash(k, 5) * 50, o = (Serpent.hash(k, 9) - .75) * e(x); c.beginPath(); c.moveTo(x, y(x) + o); c.lineTo(x + 18 + Serpent.hash(k, 2) * 40, y(x + 30) + o); c.stroke(); }
  }
  function dessinerAccueil(langue = 1) {
    const g = geometrie(); if (!g) return;
    const c = Serpent.toile(g.cv, g.W, g.H), { l, R, yb } = g, bande = (b, t) => b[Math.min(b.length - 1, Math.floor(t * b.length))] || "vert", robe = t => bande(t <= front ? bandes : anciennes, t);
    branche(c, g); Serpent.corps(c, l, { R, peau: robe, ombre: ombre() });
    // le serpent s'enroule : une fois sur deux, la branche repasse devant lui
    for (let k = 1, v = 0; k < l.length; k++) if ((l[k].y - yb) * (l[k - 1].y - yb) <= 0 && l[k].s > R * 6 && l[k].x < l[0].x - R) { if (v++ % 2 === 0) { const w = Serpent.largeur(l[k].s, l.total, R) * 1.55 + 4; c.save(); c.beginPath(); c.rect(l[k].x - w, yb - R, 2 * w, 2 * R); c.clip(); branche(c, g); c.restore(); } }
    Serpent.tete(c, l[0].x + (l[2].x - l[0].x) * 2, l[0].y + R * .32, Math.atan2(-l[3].ty, -l[3].tx), R * .92, robe(0), { langue });
  }
  function ecrire(sortie) {
    const mots = sortie.split("\n").filter(x => x.trim()), inconnus = [...new Set(mots.filter(m => !couleur(m)))]; anciennes = bandes; bandes = deSortie(sortie); front = 0; cancelAnimationFrame(anim);
    const t0 = performance.now(), duree = calme() ? 1 : 1300;
    const pas = t => { const u = Math.min(1, (t - t0) / duree); front = u >= 1 ? 1 : u * u * (3 - 2 * u); dessinerAccueil(u >= 1 ? 1 : Math.abs(Math.sin(u * 14))); if (u < 1 && q(".hero-serpent")) anim = requestAnimationFrame(pas); };
    anim = requestAnimationFrame(pas);
    const n = Math.min(80, mots.length);
    return `${n} ligne${n > 1 ? "s" : ""} affichée${n > 1 ? "s" : ""}, ${n} anneau${n > 1 ? "x" : ""}.` + (inconnus.length ? ` « ${inconnus[0].slice(0, 18)} » n'est pas une couleur connue. Essaie rouge, orange, jaune, vert, turquoise, bleu, violet, rose, brun, gris, noir ou blanc.` : "");
  }
  function accueil() { bandes = Array.from({ length: 4 }, () => ["vert", "vert", "jaune"]).flat(); anciennes = bandes; front = 1; requestAnimationFrame(tout); }

  /* ---------- Un serpent par parcours ---------- */
  function parcours() {
    qq(".serpent").forEach(ol => {
      const cv = ol.parentElement.querySelector(".parcours-serpent"), sec = ol.parentElement, W = sec.clientWidth, H = sec.clientHeight, lis = qq("li", ol); if (!W || !lis.length) return;
      const o = sec.getBoundingClientRect(), B = lis.map((li, k) => { const b = li.getBoundingClientRect(); return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height, part: +li.dataset.part, k }; });
      const vertical = B.length > 1 && Math.abs(B[0].x - B[1].x) < 2, [robe, anneau] = ROBES[ol.dataset.parcours], c = Serpent.toile(cv, W, H), R = vertical ? 15 : Math.max(17, Math.min(24, W / 62));
      const lignes = []; let r = [];
      B.forEach(b => { if (r.length && !vertical && Math.abs(r[0].y - b.y) > 4) { lignes.push(r); r = []; } r.push(b); }); lignes.push(r);
      const tr = lignes.map((r, n) => {
        const pts = [], der = n === lignes.length - 1, fin = r[r.length - 1];
        if (vertical) { const x = r[0].x + 30, a = r[0].y + R * 3, z = fin.y + fin.h * .86; for (let y = a; y <= z; y += 4) pts.push([x + Math.sin((y - a) / 34) * 7, y]); }
        else { const y = r[0].y + R * 2.1, a = n ? -R * 2 : r[0].x + R * 2.6, z = der ? fin.x + fin.w - 14 : W + R * 2; for (let x = a; x <= z; x += 4) pts.push([x, y + Math.sin((x - (n ? r[0].x : a)) / (R * 3.6)) * R * .55]); }
        return { l: Serpent.echantillonner(pts, 2), r };
      });
      const total = tr.reduce((s, t) => s + t.l.total, 0), rang = R * .3; let s0 = 0;
      const boites = tr.map(t => { const o = { ...t, s0 }; s0 += t.l.total; return o; });
      boites.slice().reverse().forEach(({ l, r, s0 }) => Serpent.corps(c, l, { R, rang, s0, total, ombre: ombre(), travers: 7, peau: (t, i, p) => {
        const v = vertical ? p.y : p.x, b = r.find((z, k) => v < (vertical ? z.y + z.h : k < r.length - 1 ? r[k + 1].x : 1e9)) || r[r.length - 1], deb = vertical ? b.y : b.x, u = (v - deb) / (vertical ? b.h : b.w);
        const seuil = b.k ? 0 : .1;                              // la tête a toujours sa couleur : le parcours est commencé
        const mue = b.part >= 1 || u < Math.max(b.part, seuil), d = v - deb; if (v < deb && b.k) return B[b.k - 1].part >= 1 ? robe : "mue"; if (!mue) return "mue"; return b.k && d >= 0 && d < rang * 3.4 ? anneau : robe; } }));
      const n = boites[0].l[0]; Serpent.tete(c, n.x, n.y, vertical ? -Math.PI / 2 : Math.PI, R * .9, robe, { langue: vertical ? .6 : 1 });
    });
  }

  /* ---------- Un anneau par étape ---------- */
  function fil() {
    const cv = q(".fil-serpent"), ol = q(".pas"); if (!cv || !ol) return;
    const f = q(".fil"), W = f.clientWidth, H = cv.clientHeight, o = f.getBoundingClientRect(), [robe, anneau] = ROBES[ol.dataset.parcours], R = Math.min(17, H * .3), c = Serpent.toile(cv, W, H);
    const B = qq("a", ol).map(a => { const b = a.getBoundingClientRect(); return { x: b.left - o.left, w: b.width, fait: a.classList.contains("fait"), ici: a.hasAttribute("aria-current") }; }), a = B[0].x - R * .2, z = B[B.length - 1].x + B[B.length - 1].w, pts = [];
    for (let x = a; x <= z; x += 3) pts.push([x, H / 2 + Math.sin((x - a) / (R * 4)) * R * .28]);
    const l = Serpent.echantillonner(pts, 2);
    Serpent.corps(c, l, { R, travers: 7, ombre: ombre(), peau: (t, i, p) => { const b = B.find(b => p.x < b.x + b.w) || B[B.length - 1]; if (p.x > b.x + b.w - R * .34) return b.fait ? anneau : "jointure"; return b.fait ? robe : "mue"; } });
    Serpent.tete(c, l[0].x, l[0].y, Math.PI, R * .9, robe);
  }

  /* ---------- Profil : la peau du niveau atteint, longue comme l'expérience ---------- */
  const NIV = ["mue", "brun", "gris", "brun", "noir", "orange", "vert", "jaune", "violet", "rouge"]; let nivProfil = null;
  function profil(nv) { if (nv) nivProfil = nv; const cv = q(".profil-serpent"); if (!cv || !nivProfil) return;
    const W = cv.parentElement.clientWidth, H = cv.clientHeight, i = nivProfil.i, c = Serpent.toile(cv, W, H), R = 13 + i * 2.2, z = R * 9 + (W - R * 10) * (i + 1) / 10, pts = []; for (let x = R * 2.8; x <= Math.min(z, W - 6); x += 4) pts.push([x, H / 2 + Math.sin((x - R * 2.8) / (R * 3)) * (H / 2 - R * 1.3) * .8]);
    const l = Serpent.echantillonner(pts, 2), r = NIV[i] || "rouge"; Serpent.corps(c, l, { R, ombre: ombre(), peau: () => r }); Serpent.tete(c, l[0].x, l[0].y, Math.PI, R * .9, r); }

  function tout() { dessinerAccueil(); parcours(); fil(); profil(); }
  let att = 0; window.addEventListener("resize", () => { cancelAnimationFrame(att); att = requestAnimationFrame(tout); });
  return { accueil, ecrire, fil: () => requestAnimationFrame(fil), profil: n => { nivProfil = n; requestAnimationFrame(() => profil(n)); }, tout, ROBES };
})();

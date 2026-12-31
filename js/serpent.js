"use strict";
/* Le serpent de Mue, dessiné écaille par écaille sur un canevas.
   Le corps suit une ligne quelconque (liste de points) ; chaque rangée d'écailles est colorée par une fonction :
   c'est ainsi que l'avancée d'un élève, ou la sortie d'un programme Python, devient une peau. */
const Serpent = (() => {
  const TAU = Math.PI * 2, hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mel = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  /* Une peau : flanc (bord), dos (milieu), reflet, et les taches de l'échine (couleur, une rangée sur n, chance). */
  const PEAUX = {
    vert:      { flanc: "#127A3A", dos: "#2FB24A", reflet: "#A6E95F", tache: "#E9FBFF", pas: 7, chance: .8 },
    jaune:     { flanc: "#E79A00", dos: "#FFD21C", reflet: "#FFF39A", tache: "#9C3A1B", pas: 6, chance: .7 },
    rouge:     { flanc: "#9E1B22", dos: "#E23B32", reflet: "#FF9A7A", tache: "#FFE27A", pas: 7, chance: .6 },
    orange:    { flanc: "#BF4A00", dos: "#FF8A1F", reflet: "#FFD08A", tache: "#5A2206", pas: 7, chance: .5 },
    bleu:      { flanc: "#1440A0", dos: "#2F7BEA", reflet: "#9AD6FF", tache: "#EAF7FF", pas: 7, chance: .7 },
    turquoise: { flanc: "#04756F", dos: "#12BDB0", reflet: "#A9FFF0", tache: "#063E46", pas: 7, chance: .6 },
    violet:    { flanc: "#4A1E96", dos: "#8347DE", reflet: "#D7B8FF", tache: "#FFE27A", pas: 7, chance: .6 },
    rose:      { flanc: "#B71E68", dos: "#F2599F", reflet: "#FFC4DE", tache: "#5B0F35", pas: 7, chance: .5 },
    blanc:     { flanc: "#B9BCC9", dos: "#F4F4F8", reflet: "#FFFFFF", tache: "#8C90A6", pas: 6, chance: .5 },
    noir:      { flanc: "#0C0A16", dos: "#2A2540", reflet: "#7D75A8", tache: "#5B5485", pas: 6, chance: .5 },
    brun:      { flanc: "#4B2A17", dos: "#8A5430", reflet: "#D8A672", tache: "#2A150A", pas: 5, chance: .8 },
    gris:      { flanc: "#5D6070", dos: "#9A9DAE", reflet: "#DDDFE8", tache: "#3B3E4C", pas: 6, chance: .5 },
    mue:       { flanc: "#C9BFA6", dos: "#EDE7D4", reflet: "#FFFFFF", tache: "#D8CFB8", pas: 5, chance: .5 },
    jointure:  { flanc: "#A8997A", dos: "#CDBF9C", reflet: "#EBE1C6", tache: "#CDBF9C", pas: 5, chance: 0 }
  };
  const P = {}; for (const k in PEAUX) { const p = PEAUX[k]; P[k] = { ...p, F: rgb(p.flanc), D: rgb(p.dos), R: rgb(p.reflet), T: rgb(p.tache) }; }

  /* Ligne lissée passant par des points (Catmull-Rom), échantillonnée tous les « pas » pixels. */
  function lisser(pts, pas = 2) {
    const brut = [], n = pts.length, q = i => pts[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], m = Math.max(6, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3));
      for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; brut.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
    brut.push(pts[n - 1]); return echantillonner(brut, pas);
  }
  function echantillonner(brut, pas = 2) {
    const out = [], L = [0]; for (let i = 1; i < brut.length; i++) L.push(L[i - 1] + Math.hypot(brut[i][0] - brut[i - 1][0], brut[i][1] - brut[i - 1][1]));
    const tot = L[L.length - 1], N = Math.max(2, Math.round(tot / pas)); let j = 0;
    for (let k = 0; k <= N; k++) { const s = tot * k / N; while (j < L.length - 2 && L[j + 1] < s) j++; const t = (s - L[j]) / (L[j + 1] - L[j] || 1), z = brut[j][2] ?? 0, z2 = brut[j + 1][2] ?? 0; out.push({ s, x: brut[j][0] + (brut[j + 1][0] - brut[j][0]) * t, y: brut[j][1] + (brut[j + 1][1] - brut[j][1]) * t, z: z + (z2 - z) * t }); }
    for (let k = 0; k <= N; k++) { const a = out[Math.max(0, k - 2)], b = out[Math.min(N, k + 2)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; out[k].tx = (b.x - a.x) / d; out[k].ty = (b.y - a.y) / d; }
    out.total = tot; return out;
  }
  const en = (l, s) => l[Math.max(0, Math.min(l.length - 1, Math.round(s / l.total * (l.length - 1))))];
  /* Demi-largeur : le cou s'affine derrière la tête, la queue finit en pointe. s part de la tête. */
  const largeur = (s, L, R) => { const cou = Math.min(1, .66 + .34 * Math.min(1, s / (R * 5))), q = Math.min(1, (L - s) / Math.min(L * .3, R * 13)); return R * cou * Math.max(.07, Math.sin(Math.min(1, q) * Math.PI / 2) ** .85); };

  /* Dessine le corps de la rangée i1 à la rangée i0 (de la queue vers la tête : chaque écaille recouvre la suivante). */
  function corps(ctx, l, { R, rang = R * .3, travers = 9, peau, ombre = true, s0 = 0, total = l.total, clair = 1 }) {
    const L = total, n = Math.floor((s0 + l.total) / rang), n0 = Math.ceil(s0 / rang), large = s => largeur(s, L, R);
    if (ombre) {   // une seule surface, pour que l'ombre reste unie
      const g = [], d = []; for (let k = 0; k < l.length; k += 3) { const p = l[k], w = large(s0 + p.s) * 1.04; g.push([p.x - p.ty * w, p.y + p.tx * w]); d.unshift([p.x + p.ty * w, p.y - p.tx * w]); }
      ctx.save(); ctx.translate(R * .14, R * .3); ctx.fillStyle = typeof ombre === "string" ? ombre : "rgba(38,18,63,.2)"; ctx.beginPath(); [...g, ...d].forEach((q, k) => k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.fill(); ctx.restore();
    }
    for (let i = n; i >= n0; i--) {
      const s = i * rang, p = en(l, s - s0);
      const w = large(s), nx = -p.ty, ny = p.tx, nomP = peau(s / L, i, p), c = P[nomP] || P.mue, dec = i % 2 ? .5 : 0;
      // fond de la rangée, pour qu'aucun jour n'apparaisse entre les écailles
      ctx.fillStyle = css(mel(c.F, [0, 0, 0], .22)); ctx.beginPath(); ctx.ellipse(p.x, p.y, rang * .95, w, Math.atan2(p.ty, p.tx), 0, TAU); ctx.fill();
      const m = Math.floor(travers / 2);
      const ordre = []; for (let k = -m; k <= m + (dec ? -1 : 0); k++) ordre.push(k + dec); ordre.sort((a, b) => Math.abs(b) - Math.abs(a));
      for (const k of ordre) {
        const th = k / (m + .55) * 1.32, u = Math.sin(th), pro = Math.cos(th), lx = p.x + nx * u * w, ly = p.y + ny * u * w;
        const lat = Math.max(.12, pro) * w * 1.32 / (m + .55) * .72, lon = rang * 1.28, g = hash(i, Math.round(k * 2)), a = Math.abs(k);
        const lum = pro * (.74 + .26 * (-(nx * u) * .35 - (ny * u) * .94 + .5));        // lumière venue d'en haut
        let col = mel(c.F, c.D, Math.min(1, lum * 1.15)); if (lum > .72) col = mel(col, c.R, (lum - .72) * (1.1 + g * .7));
        col = mel(col, g > .5 ? c.R : c.F, Math.abs(g - .5) * .22);
        if (a <= 1 && i % c.pas < (a < .6 ? 2 : 1) && hash(Math.floor(i / c.pas), 3) < c.chance) col = mel(c.T, c.D, a < .6 ? .06 : .4);
        // écaille : un losange arrondi, pointe vers la queue
        const X = (o, t) => lx + p.tx * o * lon + nx * t * lat, Y = (o, t) => ly + p.ty * o * lon + ny * t * lat;
        ctx.fillStyle = css(col); ctx.strokeStyle = css(mel(c.F, [16, 6, 30], .34)); ctx.lineWidth = Math.max(.5, R * .022);
        ctx.beginPath(); ctx.moveTo(X(-.62, 0), Y(-.62, 0)); ctx.quadraticCurveTo(X(-.5, 1.02), Y(-.5, 1.02), X(.1, .98), Y(.1, .98)); ctx.quadraticCurveTo(X(.62, .7), Y(.62, .7), X(.98, 0), Y(.98, 0)); ctx.quadraticCurveTo(X(.62, -.7), Y(.62, -.7), X(.1, -.98), Y(.1, -.98)); ctx.quadraticCurveTo(X(-.5, -1.02), Y(-.5, -1.02), X(-.62, 0), Y(-.62, 0)); ctx.fill(); ctx.stroke();
        if (R > 15 && pro > .35) { ctx.strokeStyle = css(mel(col, c.R, .55)); ctx.lineWidth = R * .03; ctx.beginPath(); ctx.moveTo(X(-.2, 0), Y(-.2, 0)); ctx.lineTo(X(.5, 0), Y(.5, 0)); ctx.stroke(); }
      }
    }
  }
  /* La tête, vue de dessus : large à l'arrière, fossettes et œil à pupille verticale. (x, y) : la nuque ; a : direction du regard. */
  function tete(ctx, x, y, a, R, nom, { langue = 1 } = {}) {
    const c = P[nom] || P.vert, H = R * 1.12, Lg = R * 2.75; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    if (langue) { ctx.strokeStyle = "#2A1238"; ctx.lineCap = "round"; ctx.lineWidth = R * .09; ctx.beginPath(); ctx.moveTo(Lg * .95, 0); ctx.quadraticCurveTo(Lg * 1.08, R * .12, Lg * (.98 + .24 * langue), 0); ctx.stroke(); ctx.lineWidth = R * .06; for (const v of [-1, 1]) { ctx.beginPath(); ctx.moveTo(Lg * (.98 + .24 * langue), 0); ctx.quadraticCurveTo(Lg * (1.04 + .26 * langue), v * R * .04, Lg * (1.08 + .3 * langue), v * R * .24); ctx.stroke(); } }
    const contour = () => { ctx.beginPath(); ctx.moveTo(-R * .5, -R * .62); ctx.bezierCurveTo(R * .1, -R * .8, R * .35, -H * 1.12, R * .95, -H * 1.06); ctx.bezierCurveTo(R * 1.6, -H * .98, R * 2.1, -R * .62, R * 2.5, -R * .44); ctx.bezierCurveTo(R * 2.86, -R * .28, R * 2.86, R * .28, R * 2.5, R * .44); ctx.bezierCurveTo(R * 2.1, R * .62, R * 1.6, H * .98, R * .95, H * 1.06); ctx.bezierCurveTo(R * .35, H * 1.12, R * .1, R * .8, -R * .5, R * .62); ctx.closePath(); };
    ctx.save(); ctx.fillStyle = "rgba(30,14,60,.2)"; ctx.rotate(-a); ctx.translate(R * .16, R * .3); ctx.rotate(a); contour(); ctx.fill(); ctx.restore();
    const d = ctx.createLinearGradient(0, -H, 0, H); d.addColorStop(0, css(mel(c.F, c.D, .35))); d.addColorStop(.5, css(mel(c.D, c.R, .22))); d.addColorStop(1, css(mel(c.F, [0, 0, 0], .12))); contour(); ctx.fillStyle = d; ctx.fill(); ctx.save(); ctx.clip();
    // petites écailles de la tête, de plus en plus fines vers le museau
    for (let j = 0; j < 17; j++) { const ox = -R * .5 + j * R * .2, pas = R * (.21 - j * .004); for (let k = -7; k <= 7; k++) { const oy = (k + (j % 2 ? .5 : 0)) * pas * .98, r = Math.abs(oy) / H, g = hash(j + 90, k), col = mel(mel(c.D, c.R, .5 * (1 - r) * g + .1), c.F, Math.min(1, r * r * 1.1)); ctx.fillStyle = css(col); ctx.strokeStyle = css(mel(c.F, [16, 6, 30], .25)); ctx.lineWidth = R * .016; ctx.beginPath(); ctx.ellipse(ox, oy, R * .125, pas * .52, 0, 0, TAU); ctx.fill(); ctx.stroke(); } }
    ctx.fillStyle = css(mel(c.T, c.D, .1)); for (const [ox, oy, r] of [[.1, 0, .13], [.62, -.2, .1], [.62, .2, .1], [1.12, 0, .1]]) { ctx.beginPath(); ctx.ellipse(ox * R, oy * R, r * R * 1.2, r * R, 0, 0, TAU); ctx.fill(); }
    ctx.restore(); contour(); ctx.strokeStyle = css(mel(c.F, [16, 6, 30], .45)); ctx.lineWidth = R * .045; ctx.stroke();
    for (const v of [-1, 1]) {
      ctx.fillStyle = "#1D0C2C"; ctx.beginPath(); ctx.ellipse(R * 2.46, v * R * .2, R * .07, R * .05, v * .5, 0, TAU); ctx.fill();                       // narines
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(R * (2.26 - k * .2), v * R * (.5 + k * .1), R * .045, R * .055, 0, 0, TAU); ctx.fill(); }   // fossettes sensibles à la chaleur
      ctx.save(); ctx.translate(R * 1.5, v * R * .72); ctx.rotate(v * -.32);
      ctx.fillStyle = "#1D0C2C"; ctx.beginPath(); ctx.ellipse(0, 0, R * .27, R * .215, 0, 0, TAU); ctx.fill(); const o = ctx.createRadialGradient(0, 0, R * .03, 0, 0, R * .24); o.addColorStop(0, "#FFF3B0"); o.addColorStop(1, "#E9A800"); ctx.fillStyle = o; ctx.beginPath(); ctx.ellipse(0, 0, R * .22, R * .17, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "#12061D"; ctx.beginPath(); ctx.ellipse(0, 0, R * .045, R * .165, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-R * .08, -R * .07, R * .04, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  /* Prépare un canevas net sur tous les écrans. */
  function toile(cv, W, H) { const d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + "px"; cv.style.height = H + "px"; const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); return c; }
  return { PEAUX, lisser, echantillonner, en, largeur, corps, tete, toile, hash };
})();

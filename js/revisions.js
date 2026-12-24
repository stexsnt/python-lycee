"use strict";
/* Aide-mémoire et révisions. Se charge après app.js ; les fiches sont dans memo.js.
   Répétition espacée à cinq boîtes : une fiche réussie revient 1, 3, 7 puis 14 jours plus tard ; ratée, elle repart de zéro.
   Ici, l'élève ne juge pas lui-même s'il savait : il écrit ce que le programme affiche, et le site compare.
   Une fiche s'ouvre dès qu'une étape est validée dans l'un de ses chapitres. À chaque passage, les valeurs changent. */
const DELAIS = [0, 1, 3, 7, 14], XP_FICHE = 2, XP_FICHES_JOUR = 20, TAILLE_SEANCE = 8;
const sansAccent = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const chapCommence = id => { const c = chapParId(id); return !!c && c.etapes.some((e, i) => S.faits[idEtape(c, i)]); };
const etatFiche = f => S.fiches[f.t] || { b: 0, j: "", n: 0 };
const fichesOuvertes = () => MEMO.filter(f => f.c.some(chapCommence));
const fichesDues = () => fichesOuvertes().filter(f => etatFiche(f).j <= aujourdhui());
const fichesAcquises = () => MEMO.filter(f => etatFiche(f).b >= 3);
const jourCourt = j => j.slice(8, 10) + "/" + j.slice(5, 7);
const prochaineRevision = () => fichesOuvertes().map(f => etatFiche(f).j).filter(j => j > aujourdhui()).sort()[0];
/* Exercices de code réussis avec de l'aide un autre jour : à refaire de mémoire, les plus anciens d'abord. */
const exercicesAReprendre = () => TOUS.flatMap(c => c.etapes.map((e, i) => ({ c, e, i, f: S.faits[idEtape(c, i)] })))
  .filter(x => x.e.t === "code" && x.f && x.f.e < 3 && x.f.j < aujourdhui()).sort((a, b) => a.f.j < b.f.j ? -1 : 1);
const nomChap = id => { const p = PARCOURS.find(x => x.chapitres.some(c => c.id === id)), k = p.chapitres.findIndex(c => c.id === id); return `${p.titre}, chapitre ${k + 1}`; };
const pl = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/* Accueil : une ligne, seulement s'il y a quelque chose à réviser. */
function bandeauRevisions() {
  const d = fichesDues().length, r = exercicesAReprendre().length;
  if (!d && !r) return "";
  return `<section class="bande-rev" aria-label="Révisions"><p><strong>Révisions du jour :</strong> ${[d ? `une séance de ${pl(Math.min(d, TAILLE_SEANCE), "fiche")}` : "", r ? `${pl(r, "exercice")} à refaire de mémoire` : ""].filter(Boolean).join(", ")}.</p><a class="btn" href="${d ? "#/revisions" : "#/memo"}">Réviser</a></section>`;
}

let filtreMemo = { q: "", p: "" };
function vueMemo() {
  const ouvertes = fichesOuvertes(), dues = fichesDues().length, acquises = ouvertes.filter(f => etatFiche(f).b >= 3).length, prochaine = prochaineRevision(), reprises = exercicesAReprendre();
  const revision = !ouvertes.length ? `<p>Les révisions s'ouvrent chapitre par chapitre : valide une première étape dans un chapitre pour débloquer ses fiches.</p><a class="btn" href="#/">Aller au parcours</a>`
    : dues ? `<p><strong>${pl(dues, "fiche")} à réviser</strong> aujourd'hui. ${acquises} sur ${ouvertes.length} acquises.</p><a class="btn" href="#/revisions">Commencer la séance</a>`
    : `<p><strong>Tout est à jour.</strong> ${acquises} sur ${ouvertes.length} fiches acquises${prochaine ? `. Prochaine révision le ${jourCourt(prochaine)}` : ""}.</p><a class="btn secondaire" href="#/revisions/libre">M'entraîner quand même</a>`;
  app().innerHTML = `<section class="page memo"><h1>Mémo</h1>
  <h2>Mes révisions</h2>
  <div class="revision">${revision}</div>
  ${reprises.length ? `<h2>À refaire de mémoire</h2><p class="prose">Tu as réussi ces exercices avec un indice ou plusieurs essais. Refais-les sans aide pour gagner les étoiles qui manquent.</p>
  <ul class="reprises">${reprises.slice(0, 5).map(x => `<li><a href="#/c/${x.c.id}/${x.i}"><strong>${h(x.e.titre)}</strong><span class="muet">${h(x.c.id === "defis" ? "Défi" : x.c.titre)} ${etoilesHtml(x.f.e)}</span></a></li>`).join("")}</ul>${reprises.length > 5 ? `<p class="muet">Et ${reprises.length - 5} de plus, qui viendront ensuite.</p>` : ""}` : ""}
  <h2>Aide-mémoire</h2>
  <div class="actions memo-filtres">
    <label class="sr" for="cherche">Chercher</label><input id="cherche" type="search" placeholder="Chercher : for, reste, liste…" autocomplete="off" value="${h(filtreMemo.q)}">
    <label class="sr" for="memo-parc">Parcours</label><select id="memo-parc"><option value="">Tous les parcours</option>${PARCOURS.map(p => `<option value="${p.id}"${filtreMemo.p === p.id ? " selected" : ""}>${h(p.titre)}</option>`).join("")}</select>
  </div>
  <p id="memo-nb" class="muet" role="status"></p>
  <div id="memo-liste" class="memo-liste"></div></section>`;
  const lister = () => {
    filtreMemo = { q: $("#cherche").value, p: $("#memo-parc").value };
    const mots = sansAccent(filtreMemo.q).split(/\s+/).filter(Boolean), ch = filtreMemo.p ? PARCOURS.find(p => p.id === filtreMemo.p).chapitres.map(c => c.id) : null;
    const l = MEMO.filter(f => (!ch || f.c.some(c => ch.includes(c))) && mots.every(m => sansAccent(f.t + " " + f.d + " " + f.p[0][0]).includes(m)));
    $("#memo-nb").textContent = `${pl(l.length, "fiche")}${l.length < MEMO.length ? ` sur ${MEMO.length}` : ""}`;
    $("#memo-liste").innerHTML = l.map(f => `<details class="memo-fiche"${mots.length && l.length <= 3 ? " open" : ""}><summary><span>${h(f.t)}</span>${etatFiche(f).b >= 3 ? `<span class="memo-ok">acquise</span>` : ""}</summary>${corpsFiche(f, f.p[0])}</details>`).join("") || `<p class="muet">Aucune fiche ne correspond.</p>`;
  };
  $("#cherche").oninput = lister; $("#memo-parc").onchange = lister; lister();
}
const corpsFiche = (f, p) => `<div class="memo-corps"><p>${h(f.d)}</p>${blocCode(p[0])}<p class="memo-sortie">Affiche :</p><pre class="sortie-memo">${h(p[1])}</pre><p class="muet">${f.c.map(c => `<a href="#/c/${c}/0">${h(nomChap(c))}</a>`).join(" · ")}</p></div>`;

let seance = null;
function vueRevisions(libre) {
  const file = libre ? fichesOuvertes().map(f => [Math.random(), f]).sort((a, b) => a[0] - b[0]).map(a => a[1])
    : fichesDues().sort((a, b) => (etatFiche(a).j || "9") < (etatFiche(b).j || "9") ? -1 : 1);
  if (!file.length) { location.hash = "#/memo"; return; }
  seance = { file: file.slice(0, TAILLE_SEANCE), i: 0, vues: 0, sues: 0, gain: 0, libre, reprises: new Set() };
  questionFiche();
}
function questionFiche() {
  const s = seance, f = s.file[s.i];
  if (!f) return finSeance();
  const st = etatFiche(f), k = s.libre ? Math.floor(Math.random() * f.p.length) : ((st.n || 0) + 1) % f.p.length, p = f.p[k];
  app().innerHTML = `<section class="page fiches"><h1>Qu'affiche ce programme ?</h1>
  <p class="muet">Fiche ${s.i + 1} sur ${s.file.length}${s.libre ? ", entraînement libre" : s.reprises.has(f.t) ? ", deuxième passage" : ""}</p>
  <div class="jauge grand"><i style="width:${Math.round(100 * s.i / s.file.length)}%"></i></div>
  ${blocCode(p[0])}
  <label for="rep">Ta réponse (une ligne par affichage)</label><textarea id="rep" class="reponse" rows="${Math.max(2, p[1].split("\n").length)}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
  <div class="actions" id="fiche-actions"><button class="btn" id="ok">Vérifier</button><button class="btn lien" id="nsp">Je ne sais pas</button></div>
  <div class="retour-qcm" id="retour" aria-live="polite"></div>
  <p class="quitter"><a href="#/memo">Arrêter la séance</a></p></section>`;
  const rep = $("#rep"); let fini = false;
  const juger = su => {
    if (fini) return; fini = true; rep.readOnly = true;
    noterFiche(f, su);
    $("#retour").innerHTML = `<div class="${su ? "succes" : "rate"}"><div><strong>${su ? "Exact." : "Pas cette fois."}</strong>${su ? `<p>${h(f.d)}</p>` : corpsFiche(f, p)}</div></div>`;
    $("#fiche-actions").innerHTML = `<button class="btn" id="suite">${s.i + 1 < s.file.length ? "Fiche suivante" : "Terminer"}</button>`;
    $("#suite").onclick = () => { s.i++; questionFiche(); window.scrollTo(0, 0); }; $("#suite").focus({ preventScroll: true });
    $("#retour").scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  $("#ok").onclick = () => {
    if (!rep.value.trim()) { $("#retour").textContent = "Écris d'abord ta réponse, même si tu hésites."; return rep.focus(); }
    const lisse = t => t.replace(/\s*([,()[\]])[ \t]*/g, "$1"), a = lisse(rep.value), b = lisse(p[1]);   // [1,2] et [1, 2] : même réponse
    if (!memesSorties(a, b) && memesSorties(a.toLowerCase(), b.toLowerCase())) { $("#retour").textContent = "Presque : regarde les majuscules et les minuscules."; return rep.focus(); }
    juger(memesSorties(a, b));
  };
  $("#nsp").onclick = () => juger(false);
  rep.onkeydown = ev => { if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") { ev.preventDefault(); $("#ok").click(); } };
  rep.focus({ preventScroll: true });
}
function noterFiche(f, su) {
  const s = seance, jour = aujourdhui(), reprise = s.reprises.has(f.t), st = etatFiche(f);
  if (!reprise) { s.vues++; if (su) s.sues++; }
  if (!s.libre) {
    const b = su ? (reprise ? 1 : Math.min(DELAIS.length - 1, st.b + 1)) : 0;
    S.fiches[f.t] = { b, j: aujourdhui(new Date(Date.now() + DELAIS[b] * 864e5)), n: (st.n || 0) + 1 };
    if (su && !reprise) {
      if (S.fichesJour.j !== jour) S.fichesJour = { j: jour, xp: 0 };
      const gain = Math.min(XP_FICHE, XP_FICHES_JOUR - S.fichesJour.xp);
      if (gain > 0) { const avant = niveau(S.xp); S.xp += gain; S.fichesJour.xp += gain; s.gain += gain; const apres = niveau(S.xp); if (apres.i > avant.i) toast(`Nouvelle mue : tu deviens ${apres.nom}`, "niveau"); }
    }
    const hier = aujourdhui(new Date(Date.now() - 864e5));
    if (S.serie.jour !== jour) { S.serie.n = S.serie.jour === hier ? S.serie.n + 1 : 1; S.serie.jour = jour; }
    verifierBadges(); sauver(); majEntete();
  }
  if (!su && !reprise) { s.reprises.add(f.t); s.file.push(f); }   // une fiche ratée repasse une fois en fin de séance, avec d'autres valeurs
}
function finSeance() {
  const s = seance, restent = fichesDues().length, prochaine = prochaineRevision();
  app().innerHTML = `<section class="page fiches"><h1>Séance terminée</h1>
  <div class="succes"><div><strong>${s.sues} / ${s.vues}</strong><span class="gain">${s.libre ? "entraînement libre" : s.gain ? `+${s.gain} XP` : s.sues ? "maximum de points du jour atteint" : ""}</span>
  <p>${s.libre ? "L'entraînement libre ne change pas le calendrier de tes fiches." : restent ? `Il reste ${pl(restent, "fiche")} à voir aujourd'hui.` : prochaine ? `Prochaine révision le ${jourCourt(prochaine)}.` : ""}</p></div></div>
  <div class="actions">${!s.libre && restent ? `<button class="btn" id="encore">Continuer</button>` : ""}<a class="btn secondaire" href="#/memo">Retour au mémo</a><a class="btn secondaire" href="#/">Retour au parcours</a></div></section>`;
  seance = null;
  const e = $("#encore"); if (e) e.onclick = () => { vueRevisions(false); window.scrollTo(0, 0); };
}

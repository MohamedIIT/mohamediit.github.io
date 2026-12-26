/* Affichage du site à partir de contenu.js */
const App = { data: window.SITE, edit: false };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// N'accepte que les liens web, e-mail, relatifs, et les images intégrées
const url = u => { u = String(u || '').trim(); return /^(https?:|mailto:|data:image\/(png|jpeg|webp|gif);)/i.test(u) || !/^[^/?#]*:/.test(u) ? esc(u) : '#'; };
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;

const SECTIONS = { stack: 'Démo full-stack', projets: 'Projets', apropos: 'À propos', competences: 'Compétences', matieres: 'Matières', parcours: 'Parcours', auto: 'Automobile', galerie: 'Photos', passions: 'Passions', experience: 'IIT', contact: 'Contact' };
let filtre = 'Tous', filtreP = 'Tout', techno = '', scene = 0;

/* Une photo, ou un emplacement à remplir en mode édition */
function photo(path, src, alt, sinon = '', cls = 'ph') {
  if (App.edit) return `<label class="slot ${src || sinon[0] == '<' ? 'has' : ''}" data-img="${path}">${src ? `<img src="${url(src)}" alt="">` : sinon[0] == '<' ? sinon : ''}<span>${src ? 'Changer' : '+ Ajouter une photo'}</span><input type="file" accept="image/*" aria-label="Photo : ${esc(alt)}"></label>`;
  return src ? `<img class="${cls}" src="${url(src)}" alt="${esc(alt)}" loading="lazy">` : sinon;
}
const go = p => App.edit ? ` data-go="${p}"` : '';
const paras = t => String(t || '').split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');

/* Dessins de couverture, utilisés tant qu'un projet n'a pas de photo */
const cadre = c => `<svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h480v300H0z" fill="var(--field)"/><path d="M0 190L480 90V170L0 270z" fill="var(--acc)"/>${c}</svg>`;
const tel = (x, y, c) => `<rect x="${x + 10}" y="${y + 10}" width="136" height="270" rx="20" fill="#000" opacity=".22"/><rect x="${x}" y="${y}" width="136" height="270" rx="20" fill="#14202c"/><rect x="${x + 7}" y="${y + 7}" width="122" height="256" rx="14" fill="#fff"/><rect x="${x + 48}" y="${y + 13}" width="40" height="8" rx="4" fill="#14202c"/>${c}`;
const ecran = c => `<rect x="82" y="50" width="336" height="216" rx="10" fill="#000" opacity=".22"/><rect x="72" y="40" width="336" height="216" rx="10" fill="#14202c"/><rect x="80" y="62" width="320" height="186" rx="4" fill="#fff"/><g fill="#8fa3b1"><circle cx="86" cy="51" r="4"/><circle cx="99" cy="51" r="4"/><circle cx="112" cy="51" r="4"/></g>${c}`;
const G = 'fill="#cbd8e0"', N = 'fill="#14202c"', A = 'fill="var(--acc)"';
/* Écrans affichés dans les appareils des projets mis en avant, avant la vidéo démo */
const ligne = (x, y, w, f = G, h = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" ${f}/>`;
const ECRANS = {
  mobile: `<path d="M0 0h180v380H0z" fill="#fff"/><path d="M0 0h180v148H0z" fill="var(--field)"/>${ligne(16, 40, 92, 'fill="#fff"', 13)}${ligne(16, 61, 58, 'fill="#fff" opacity=".6"', 8)}<rect x="16" y="84" width="148" height="92" rx="13" ${N}/><circle cx="90" cy="130" r="23" ${A}/><path d="M84 119l17 11-17 11z" fill="#fff"/>${[0, 1, 2, 3].map(i => `<rect x="16" y="${190 + i * 44}" width="148" height="36" rx="9" fill="#eef0f8"/><circle cx="35" cy="${208 + i * 44}" r="10" ${i < 2 ? A : G}/>${i < 2 ? `<path d="M30 ${208 + i * 44}l4 4 7-8" fill="none" stroke="#fff" stroke-width="3"/>` : ''}${ligne(54, 203 + i * 44, [86, 70, 92, 62][i], i == 2 ? N : G)}`).join('')}`,
  cartes: `<path d="M0 0h180v380H0z" fill="#eef0f8"/>${ligne(16, 40, 80, N, 13)}${ligne(16, 62, 148, G, 7)}${ligne(16, 62, 88, A, 7)}<rect x="34" y="98" width="112" height="182" rx="15" fill="var(--soft2)" transform="rotate(-9 90 270)"/><rect x="34" y="98" width="112" height="182" rx="15" ${A} transform="rotate(7 90 270)"/><rect x="30" y="100" width="120" height="188" rx="15" fill="#fff"/><circle cx="90" cy="150" r="25" fill="var(--field)"/><path d="M79 150l8 8 15-17" fill="none" stroke="#fff" stroke-width="6"/>${ligne(48, 194, 84, N)}${ligne(48, 214, 84)}${ligne(48, 232, 60)}<rect x="16" y="318" width="69" height="40" rx="11" fill="#fff"/><rect x="95" y="318" width="69" height="40" rx="11" fill="var(--field)"/>`,
  simulateur: `<path d="M0 0h480v300H0z" fill="#fff"/><path d="M0 0h104v300H0z" ${N}/>${ligne(16, 22, 60, A, 12)}${[0, 1, 2, 3].map(i => ligne(16, 62 + i * 28, [66, 52, 70, 46][i], i ? 'fill="#55607a"' : 'fill="#fff"')).join('')}${ligne(126, 22, 150, N, 13)}${[[126, 88], [206, 120], [268, 74], [318, 60]].map(([x, w], i) => `<rect x="126" y="${54 + i * 22}" width="206" height="13" rx="6" fill="#eef0f8"/><rect x="${x}" y="${54 + i * 22}" width="${Math.min(w, 332 - x)}" height="13" rx="6" fill="${i == 1 ? 'var(--acc)' : 'var(--field)'}"/>`).join('')}<rect x="126" y="156" width="206" height="124" rx="10" fill="#eef0f8"/>${ligne(142, 172, 120, N)}${[0, 1, 2].map(i => `<rect x="142" y="${194 + i * 27}" width="174" height="21" rx="6" fill="${i == 1 ? 'var(--field)' : '#fff'}"/>`).join('')}<g transform="translate(352 54)">${Array.from({ length: 16 }, (_, i) => { const v = i % 4 + 3 - (i / 4 | 0); return `<rect x="${i % 4 * 28}" y="${(i / 4 | 0) * 28}" width="25" height="25" rx="4" fill="${v > 4 ? '#d93a32' : v > 2 ? 'var(--acc)' : '#cbd3e6'}"/>`; }).join('')}</g>${[34, 52, 44, 68, 88].map((h, i) => `<rect x="${352 + i * 22.5}" y="${280 - h}" width="17" height="${h}" rx="3" fill="var(--soft2)"/>`).join('')}`
};
const DESSINS = {
  mobile: () => cadre(tel(90, 34, `<rect x="107" y="70" width="70" height="10" rx="3" ${N}/><rect x="107" y="90" width="102" height="62" rx="8" fill="var(--soft2)"/><path d="M150 107l24 14-24 14z" fill="#fff"/>${[0, 1, 2].map(i => `<rect x="107" y="${164 + i * 30}" width="102" height="22" rx="5" ${i == 1 ? A : G}/>`).join('')}`) + tel(256, 62, `<circle cx="324" cy="142" r="36" fill="none" stroke="#cbd8e0" stroke-width="11"/><path d="M324 106a36 36 0 1 1-34 47" fill="none" stroke="var(--acc)" stroke-width="11"/><path d="M309 142l11 11 20-22" fill="none" stroke="#14202c" stroke-width="7"/>${[34, 58, 46, 74].map((h, i) => `<rect x="${276 + i * 26}" y="${286 - h}" width="18" height="${h}" fill="var(--soft2)"/>`).join('')}`)),
  examen: () => cadre(ecran(`<rect x="100" y="80" width="180" height="13" rx="3" ${N}/>${[0, 1, 2, 3].map(i => `<circle cx="109" cy="${120 + i * 30}" r="8" ${i == 2 ? A : G}/><rect x="126" y="${113 + i * 30}" width="${[130, 152, 116, 140][i]}" height="14" rx="3" ${i == 2 ? N : G}/>`).join('')}<circle cx="344" cy="124" r="32" fill="var(--soft2)"/><path d="M344 102v22l14 10" fill="none" stroke="#fff" stroke-width="6"/><rect x="308" y="196" width="72" height="28" rx="5" ${A}/>`)),
  voiture: () => cadre(tel(172, 16, `<rect x="189" y="50" width="102" height="66" rx="7" ${G}/><path d="M198 101l7-15 15-12h28l15 12 14 4v11z" fill="var(--soft2)"/><circle cx="216" cy="102" r="8" ${N}/><circle cx="262" cy="102" r="8" ${N}/>${Array.from({ length: 20 }, (_, i) => `<rect x="${189 + i % 5 * 21}" y="${130 + (i / 5 | 0) * 21}" width="17" height="17" rx="3" ${i > 6 && i < 10 ? A : G}/>`).join('')}<rect x="189" y="224" width="102" height="30" rx="6" ${N}/>`)),
  simulateur: () => cadre(`<svg x="72" y="45" width="336" height="210" viewBox="0 0 480 300">${ECRANS.simulateur}</svg>`),
  cartes: () => cadre(`<svg x="170" y="14" width="140" height="296" viewBox="0 0 180 380">${ECRANS.cartes}</svg>`),
  liste: () => cadre(ecran([['0', 96], ['1', 90], ['2', 112]].map(([c, w], i) => `<rect x="${94 + i * 101}" y="76" width="92" height="158" rx="6" fill="#edf2f5"/><rect x="${102 + i * 101}" y="85" width="46" height="9" rx="3" ${N}/>${[0, 1, 2].slice(0, 3 - i % 2).map(j => `<rect x="${101 + i * 101}" y="${104 + j * 42}" width="78" height="34" rx="5" fill="#fff"/><path d="M${108 + i * 101} ${121 + j * 42}l5 5 9-10" fill="none" stroke="var(--acc)" stroke-width="4"/><rect x="${129 + i * 101}" y="${117 + j * 42}" width="42" height="7" rx="3" ${G}/>`).join('')}`).join(''))),
  web: () => cadre(ecran(`<path d="M80 62h320v66H80z" fill="var(--soft2)"/><rect x="98" y="80" width="124" height="14" rx="3" ${N}/><rect x="98" y="102" width="70" height="12" rx="3" ${A}/><circle cx="348" cy="126" r="30" fill="#fff" stroke="#14202c" stroke-width="5"/><circle cx="348" cy="118" r="10" ${N}/><path d="M329 144a19 17 0 0 1 38 0z" ${N}/>${[0, 1, 2].map(i => `<rect x="${98 + i * 98}" y="172" width="86" height="54" rx="5" ${G}/>`).join('')}`))
};
/* Dessins des prestations automobiles, avant tes vraies photos */
const ATELIER = {
  cle: `<g transform="rotate(-24 240 150)"><rect x="98" y="98" width="190" height="116" rx="44" fill="#000" opacity=".2"/><path d="M270 132h128l16 17-16 17h-14l-9-9-10 9-10-9-10 9H270z" fill="#dfe4f2"/><path d="M270 145h122" stroke="#8b95b3" stroke-width="5"/><rect x="88" y="88" width="190" height="116" rx="44" ${N}/><rect x="98" y="98" width="170" height="96" rx="36" fill="#2a3352"/><circle cx="142" cy="146" r="25" ${A}/><path d="M133 145v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#14202c" stroke-width="4"/><rect x="129" y="144" width="26" height="18" rx="4" ${N}/><circle cx="204" cy="146" r="25" fill="var(--soft2)"/><path d="M195 145v-6a9 9 0 0 1 17-4" fill="none" stroke="#14202c" stroke-width="4"/><rect x="191" y="144" width="26" height="18" rx="4" ${N}/></g>`,
  diag: `<path d="M352 210c60 0 40 70 128 62" fill="none" stroke="#14202c" stroke-width="13"/><rect x="112" y="52" width="260" height="206" rx="24" fill="#000" opacity=".2"/><rect x="102" y="42" width="260" height="206" rx="24" ${N}/><rect x="120" y="60" width="224" height="140" rx="8" fill="#fff"/><path d="M132 134h38l13-34 22 66 17-46 11 14h98" fill="none" stroke="var(--acc)" stroke-width="7" stroke-linejoin="round"/><rect x="132" y="72" width="84" height="10" rx="5" ${N}/><rect x="132" y="178" width="140" height="9" rx="4" ${G}/><circle cx="320" cy="80" r="9" fill="#d93a32"/>${[150, 190, 274, 314].map(x => `<circle cx="${x}" cy="224" r="10" fill="#4a5679"/>`).join('')}<rect x="212" y="214" width="40" height="20" rx="8" ${A}/>`,
  caisse: `<path d="M0 232h480v68H0z" fill="var(--deep)"/><ellipse cx="240" cy="240" rx="196" ry="9" fill="#000" opacity=".4"/><path d="M42 214c-6-34 2-50 28-56l56-12c34-32 62-44 112-44 48 0 76 16 106 46 50 4 84 14 92 34 5 13 4 24-2 32z" fill="#dfe4f2"/><path d="M238 102c48 0 76 16 106 46 50 4 84 14 92 34 5 13 4 24-2 32H236z" fill="var(--soft2)"/><path d="M42 200h396c0 6-1 10-4 14H42z" fill="#000" opacity=".2"/><path d="M144 146c26-22 48-32 84-33v33zM240 113c36 0 60 12 84 33h-84z" ${N}/><path d="M234 104v110M334 152c6 24 4 44-8 62" fill="none" stroke="#14202c" stroke-width="3" opacity=".5"/><path d="M252 164h22" stroke="#14202c" stroke-width="5" stroke-linecap="round"/><path d="M402 164l30 14-34-2z" fill="#fff"/><path d="M42 172l22-4v13H42z" fill="#d93a32"/>${[118, 362].map(x => `<circle cx="${x}" cy="212" r="33" ${N}/><circle cx="${x}" cy="212" r="21" fill="#dfe4f2"/>${[0, 72, 144, 216, 288].map(r => `<path d="M${x - 3} 212l-2-19h10l-2 19z" fill="#4a5679" transform="rotate(${r} ${x} 212)"/>`).join('')}<circle cx="${x}" cy="212" r="5" ${A}/>`).join('')}`
};
const couverture = p => (DESSINS[p.dessin] || DESSINS.web)();

const youtube = u => String(u || '').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/)?.[1];
function lecteur(src, titre, affiche = '') {
  const y = youtube(src);
  return y ? `<iframe src="https://www.youtube-nocookie.com/embed/${y}" title="${esc(titre)}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`
    : `<video controls playsinline preload="${affiche ? 'none' : 'metadata'}" src="${url(src)}" ${affiche ? `poster="${url(affiche)}"` : ''} aria-label="${esc(titre)}"></video>`;
}
const premiere = p => p.images.find(m => m.src)?.src || '';
const lienTexte = u => /play\.google\.com/.test(u) ? 'Voir sur Google Play' : 'Voir le projet en ligne';
const tags = p => p.technos.length ? `<div class="tags">${p.technos.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '';

/* Projet mis en avant : vidéo démo dans un téléphone ou un écran */
function vedette(p, i) {
  const f = p.format == 'ecran' ? 'ecran' : 'telephone', des = ECRANS[p.dessin] && (p.dessin == 'simulateur') == (f == 'ecran') ? `<svg viewBox="0 0 ${f == 'ecran' ? '480 300' : '180 380'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ECRANS[p.dessin]}</svg>` : couverture(p);
  const media = p.video ? lecteur(p.video, 'Vidéo démo : ' + p.nom, premiere(p)) : photo(`projets.${i}.images.0.src`, App.edit ? p.images[0]?.src : premiere(p), p.nom, des);
  return `<article class="feat"${go('projets.' + i)}><div class="stage ${f}"><div class="dev">${media}</div>${App.edit ? `<button type="button" class="btn main" data-demo="${i}">${p.video ? 'Changer la vidéo démo' : '+ Ajouter la vidéo démo'}</button>` : ''}</div>
<div class="ft">${p.statut ? `<p class="stat">${esc(p.statut)}</p>` : ''}<h3>${esc(p.nom)}</h3><p>${esc(p.resume)}</p>${p.details.length ? `<ul>${p.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}${tags(p)}${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}<div class="row">${p.lien ? `<a class="btn main" href="${url(p.lien)}" target="_blank" rel="noopener">${lienTexte(p.lien)}</a>` : ''}<button type="button" class="btn" data-projet="${i}">Voir la fiche</button></div></div></article>`;
}
function vueProjets() {
  const t = App.data.projets.map((p, i) => ({ p, i })).filter(({ p }) => filtre == 'Tous' || p.type == filtre), g = t.filter(({ p }) => p.vedette != 'oui');
  return t.filter(({ p }) => p.vedette == 'oui').map(({ p, i }) => vedette(p, i)).join('') + (g.length ? `<div class="projects">${g.map(({ p, i }) => `<article class="proj"${go('projets.' + i)}><div class="cover">${photo(`projets.${i}.images.0.src`, App.edit ? p.images[0]?.src : premiere(p), p.nom, couverture(p))}</div>
<small>${esc(p.date)}</small><h3><button type="button" data-projet="${i}">${esc(p.nom)}</button></h3><p>${esc(p.resume)}</p>${tags(p)}</article>`).join('')}</div>` : '') || '<p class="empty">Aucun projet ici pour le moment.</p>';
}
const PLURIEL = { 'Expérience professionnelle': 'Expériences professionnelles', Stage: 'Stages' };
function vueParcours() { // classé par catégorie, puis dans l'ordre choisi
  const l = App.data.parcours.map((e, i) => ({ e, i }));
  return uniq(l.map(({ e }) => e.type)).filter(t => filtreP == 'Tout' || t == filtreP).map(t => `<div class="grp"><h3>${esc(PLURIEL[t] || t)}</h3><ol class="time">${l.filter(({ e }) => e.type == t).map(({ e, i }) =>
    `<li${go('parcours.' + i)}><div class="l ${e.logo || App.edit ? '' : 'no'}">${photo(`parcours.${i}.logo`, e.logo, 'Logo ' + e.lieu, esc((e.lieu || e.titre).slice(0, 1)))}</div><div><h4>${esc(e.titre)}</h4><p class="w">${esc(e.lieu)}</p><p>${esc(e.texte)}</p></div><div class="d">${esc(e.date)}</div></li>`).join('')}</ol></div>`).join('');
}
const filtres = (liste, actif, nom) => `<div class="row">${liste.map(t => `<button type="button" class="chip" data-${nom}="${esc(t)}" aria-pressed="${t == actif}">${esc(t)}</button>`).join('')}</div>`;
const uniq = a => [...new Set(a.filter(Boolean))];
const projetsAvec = t => App.data.projets.map((p, i) => ({ p, i })).filter(({ p }) => [...p.technos, ...(p.ensemble || [])].includes(t));
const estAuto = t => App.data.auto.services.some(v => v.nom == t);
function vueUsages() {
  return estAuto(techno) ? `<b>${esc(techno)}</b> : à voir dans <a href="#auto">mon activité automobile</a>.`
    : `<b>${esc(techno)}</b>, utilisé dans : ${projetsAvec(techno).map(({ p, i }) => `<button type="button" data-projet="${i}">${esc(p.nom)}</button>`).join(', ')}`;
}
/* Une compétence liée à un projet est cliquable, les autres sont de simples étiquettes */
const puce = t => projetsAvec(t).length || estAuto(t) ? `<button type="button" class="chip" data-techno="${esc(t)}" aria-pressed="${t == techno}">${esc(t)}</button>` : `<span class="chip nu">${esc(t)}</span>`;
function vueCompetences() {
  return App.data.competences.map((g, i) => `<article${go('competences.' + i)}><div><h3>${esc(g.groupe)}</h3><p>${esc(g.texte)}</p></div><div>${g.points?.length ? `<ul>${g.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="row">${g.items.map(puce).join('')}</div><div class="uses" aria-live="polite" ${g.items.includes(techno) ? '' : 'hidden'}>${g.items.includes(techno) ? vueUsages() : ''}</div></div></article>`).join('');
}
/* Démo full-stack : le trajet d'une action, de l'écran à la base de données */
const TRAJETS = [
  { nom: 'Réserver une voiture', code: ["await api.post('/reservations', {\n  voiture: 12,\n  jours: 3\n});", '@PostMapping("/reservations")\nReservation creer(\n    @RequestBody Demande d) {\n  return service.reserver(d);\n}', 'INSERT INTO reservation\n  (voiture_id, jours)\nVALUES (12, 3);'], fin: 'Réservation enregistrée' },
  { nom: 'Se connecter', code: ["await api.post('/connexion', {\n  email,\n  motDePasse\n});", '@PostMapping("/connexion")\nJeton connecter(\n    @RequestBody Identifiants i) {\n  return auth.verifier(i);\n}', 'SELECT id, mot_de_passe_hash\nFROM utilisateur\nWHERE email = ?;'], fin: 'Utilisateur connecté' },
  { nom: 'Voir les véhicules', code: ["const { data } =\n  await api.get('/voitures');\nsetVoitures(data);", '@GetMapping("/voitures")\nList<Voiture> lister() {\n  return depot.disponibles();\n}', 'SELECT id, modele, prix_jour\nFROM voiture\nWHERE disponible = 1;'], fin: 'Liste des véhicules affichée' }
];
const COUCHES = [['Écran', 'React Native'], ['Serveur', 'Spring Boot'], ['Base de données', 'MySQL']];
const colorer = c => esc(c).replace(/(&#39;.*?&#39;|&quot;.*?&quot;)|(@\w+)|\b(await|const|return|INSERT INTO|VALUES|SELECT|FROM|WHERE)\b/g, (m, txt, ann) => `<i class="${txt ? 'c1' : ann ? 'c2' : 'c3'}">${m}</i>`);
const vueTrajet = () => `<div class="couches">${COUCHES.map(([n, t], k) => `<div class="couche"><p><b>${n}</b><span>${t}</span></p><pre tabindex="0" aria-label="Code : ${n}">${colorer(TRAJETS[scene].code[k])}</pre></div>`).join('')}</div><div class="retour"><button type="button" class="btn main" id="envoyer">Lancer la requête</button><p role="status"></p></div>`;
let course = 0;
async function lancer() {
  const moi = ++course, c = $$('.couche'), st = $('.retour p'), pause = ms => new Promise(r => setTimeout(r, calme ? 0 : ms));
  const pas = [[0, "L'écran envoie la demande."], [1, 'Le serveur la vérifie et la traite.'], [2, 'La base de données répond.'], [1, 'Le serveur renvoie le résultat.'], [0, TRAJETS[scene].fin + '.']];
  for (const [k, texte] of pas) {
    if (moi != course || !st.isConnected) return;
    c.forEach((x, n) => x.classList.toggle('on', n == k)); st.textContent = texte; await pause(850);
  }
}

function render() {
  const D = App.data, I = D.identite, ed = App.edit;
  document.body.className = ed ? 'ed' : 'pub';
  document.title = I.nom;
  const vus = Object.keys(SECTIONS).filter(k => !D.masquees.includes(k) && (k == 'contact' || k == 'stack' || k == 'apropos' || (k == 'galerie' ? ed || D.galerie.some(g => g.src) : k == 'auto' ? D.auto.services.length : D[k].length)));
  $('.brand').textContent = I.nom;
  $('#menu').innerHTML = vus.filter(k => k != 'experience' && k != 'stack').map(k => `<a href="#${k}">${SECTIONS[k]}</a>`).join('');
  const S = {
    stack: () => `<section id="stack" class="deep"><div><div class="intro-auto"><h2>De l'écran à la base de données</h2><p>Une application, c'est trois couches qui se parlent. Choisis une action et suis son trajet.</p></div>${filtres(TRAJETS.map(t => t.nom), TRAJETS[scene].nom, 'trajet')}<div id="trajet">${vueTrajet()}</div><p class="note">Exemple simplifié, inspiré de mon application de location de voitures.</p></div></section>`,
    apropos: () => { const a = D.apropos, ph = photo('apropos.photo', a.photo, 'Portrait de ' + I.nom); return `<section id="apropos" class="pan"><div class="about ${ph ? '' : 'solo'}"><div${go('apropos')}><h2>${esc(a.titre)}</h2><div class="txt">${paras(a.texte)}</div><p class="quals">${a.qualites.map(esc).join(', ')}</p></div>${ph}</div><div class="facts"${go('apropos')}>${a.chiffres.map(c => `<div><b>${esc(c.valeur)}</b><span>${esc(c.label)}</span></div>`).join('')}</div></section>`; },
    projets: () => `<section id="projets"><div><div class="head"><h2>Mes projets</h2>${filtres(['Tous', ...uniq(D.projets.map(p => p.type))], filtre, 'filtre')}</div><div id="liste">${vueProjets()}</div></div></section>`,
    parcours: () => `<section id="parcours"><div><div class="head"><h2>Mon parcours</h2>${filtres(['Tout', ...uniq(D.parcours.map(p => p.type))], filtreP, 'filtrep')}</div><div id="etapes">${vueParcours()}</div></div></section>`,
    auto: () => `<section id="auto" class="pan"><div><div class="intro-auto"${go('auto')}><h2>${esc(D.auto.titre)}</h2><p>${esc(D.auto.intro)}</p></div><div class="serv">${D.auto.services.map((v, i) => `<article${go('auto.services.' + i)}><div class="cover">${photo(`auto.services.${i}.photo`, v.photo, v.nom, cadre(ATELIER[v.dessin] || ATELIER.cle))}</div><h3>${esc(v.nom)}</h3><p>${esc(v.texte)}</p></article>`).join('')}</div>${D.auto.note ? `<p class="note">${esc(D.auto.note)}</p>` : ''}</div></section>`,
    competences: () => `<section id="competences" class="deep"><div><div class="intro-auto"><h2>Mes compétences</h2><p>Ce que je sais faire, et où je l'ai déjà fait. Clique sur une technologie avec une flèche pour voir les projets liés.</p></div><div class="skills">${vueCompetences()}</div>${D.langues?.length ? `<h3 class="sub">Langues</h3><dl class="langs"${go('langues')}>${D.langues.map(l => `<div><dt>${esc(l.nom)}</dt><dd>${esc(l.niveau)}</dd></div>`).join('')}</dl>` : ''}</div></section>`,
    matieres: () => `<section id="matieres"><div><h2>Mes matières</h2><dl class="courses">${D.matieres.map((m, i) => `<div${go('matieres.' + i)}><dt>${esc(m.nom)}</dt><dd>${esc(m.texte)}</dd></div>`).join('')}</dl></div></section>`,
    galerie: () => `<section id="galerie" class="field"><div><div class="head"><h2>En photos</h2>${ed ? '<label class="btn main" style="position:relative;overflow:hidden">Ajouter plusieurs photos<input id="multi" type="file" accept="image/*" multiple style="position:absolute;inset:0;opacity:0"></label>' : ''}</div><div class="gal">${D.galerie.map((g, i) => ed || g.src ? `<figure${go('galerie.' + i)}>${ed ? photo(`galerie.${i}.src`, g.src, g.legende) : `<button type="button" class="open" data-zoom="${i}" aria-label="Agrandir : ${esc(g.legende || 'photo')}"><img src="${url(g.src)}" alt="${esc(g.legende)}" loading="lazy"></button>`}<figcaption>${esc(g.legende)}</figcaption></figure>` : '').join('')}</div></div></section>`,
    passions: () => `<section id="passions"><div><h2>Mes passions</h2><div class="pass">${D.passions.map((p, i) => `<article${go('passions.' + i)}>${photo(`passions.${i}.photo`, p.photo, p.nom)}<h3>${esc(p.nom)}</h3><p>${esc(p.texte)}</p></article>`).join('')}</div></div></section>`,
    experience: () => `<section id="experience" class="pan"><div><h2>Mon expérience à l'IIT</h2><div class="exp">${D.experience.map((e, i) => `<div${go('experience.' + i)}><h3>${esc(e.titre)}</h3><p>${esc(e.texte)}</p></div>`).join('')}</div></div></section>`,
    contact: () => `<section id="contact" class="field"><div class="contact"><div${go('identite')}><h2>Écris-moi</h2><p>Une question, un projet ou une proposition de stage ? Je suis à ${esc(I.ville)}.</p><p><a class="mail" href="mailto:${esc(I.email)}">${esc(I.email)}</a></p><div class="row">${I.liens.map(l => `<a class="btn" href="${url(l.url)}" target="_blank" rel="noopener">${esc(l.nom)}</a>`).join('')}</div></div>
<form id="msg"><label class="f">Ton nom<input id="c-nom" autocomplete="name" required></label><label class="f">Sujet<select id="c-sujet"><option>Question</option><option>Proposition de stage</option><option>Projet</option><option>Autre</option></select></label><label class="f">Message<textarea id="c-msg" rows="6" required></textarea></label><button class="btn main">Préparer l'e-mail</button><p id="c-info" role="status"></p></form></div></section>`
  };
  $('#site').innerHTML = `<section id="accueil" class="field"><div class="intro"><div${go('identite')}><h1>${esc(I.nom)}</h1><p class="role">${esc(I.titre)}</p><p class="lead">${esc(I.accroche)}</p><div class="row"><a class="btn main" href="#projets">Voir mes projets</a>${I.cv ? `<a class="btn" href="${url(I.cv)}" target="_blank" rel="noopener">Mon CV</a>` : '<a class="btn" href="#contact">Me contacter</a>'}</div></div>
<div class="scene"><div class="portrait">${photo('identite.photo', I.photo, 'Portrait de ' + I.nom)}</div></div></div></section>` + vus.map(k => S[k]()).join('');
  $('#pied').innerHTML = `<span>${esc(I.nom)}, ${esc(I.ville)}</span><a href="#accueil">Retour en haut</a>`;
  ambiance(); suivre();
}

/* Mode nuit : le choix du visiteur est gardé dans son navigateur */
const memo = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
let nuit = memo.get('nuit') === '1';
function ambiance() {
  document.documentElement.toggleAttribute('data-nuit', nuit);
  const p = $('#nuit'); p.textContent = nuit ? 'Mode jour' : 'Mode nuit'; p.setAttribute('aria-pressed', nuit);
}

function ouvrirProjet(i) {
  const p = App.data.projets[i], d = $('#fiche'); if (!p) return; d.className = '';
  const n = App.edit ? Math.max(3, p.images.length + 1) : p.images.length;
  const pics = Array.from({ length: n }, (_, k) => photo(`projets.${i}.images.${k}.src`, p.images[k]?.src, `${p.nom}, image ${k + 1}`)).join('');
  d.innerHTML = `<button type="button" class="close" data-fermer>Fermer</button><div class="d-in"><h2>${esc(p.nom)}</h2><p><b>${esc(p.contexte)}</b>${p.date ? '<br>' + esc(p.date) : ''}</p><p>${esc(p.resume)}</p>${p.video ? `<div class="d-vid ${p.format == 'ecran' ? '' : 'haut'}">${lecteur(p.video, 'Vidéo démo : ' + p.nom, premiere(p))}</div>` : ''}${pics ? `<div class="d-pics">${pics}</div>` : ''}${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}${p.details.length ? `<h3>Ce que j'ai fait</h3><ul>${p.details.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p class="tags">${p.technos.map(t => `<span>${esc(t)}</span>`).join('')}</p>${p.ensemble?.length ? `<p><b>Technologies de l'écosystème :</b> ${p.ensemble.map(esc).join(', ')}</p>` : ''}${p.lien ? `<a class="btn main" href="${url(p.lien)}" target="_blank" rel="noopener">${lienTexte(p.lien)}</a>` : ''}</div>`;
  d.dataset.projet = i; if (!d.open) d.showModal();
}
function zoom(i) {
  const l = App.data.galerie.filter(g => g.src), d = $('#fiche'), g = l[(i + l.length) % l.length], k = l.indexOf(g); d.className = 'big'; delete d.dataset.projet;
  d.innerHTML = `<img src="${url(g.src)}" alt="${esc(g.legende)}"><div class="d-nav"><button type="button" class="chip" data-pas="${k - 1}">Précédente</button><span>${esc(g.legende)}</span><button type="button" class="chip" data-pas="${k + 1}">Suivante</button><button type="button" class="chip" data-fermer>Fermer</button></div>`;
  if (!d.open) d.showModal();
}

document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target.id == 'fiche') e.target.close(); return; }
  const s = b.dataset;
  if (b.id == 'menuBtn') b.setAttribute('aria-expanded', $('#menu').classList.toggle('open'));
  else if (b.closest('#menu')) { $('#menu').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', false); }
  else if (b.id == 'nuit') { nuit = !nuit; memo.set('nuit', nuit ? 1 : 0); ambiance(); }
  else if (s.filtre) { filtre = s.filtre; $$('[data-filtre]').forEach(x => x.setAttribute('aria-pressed', x == b)); $('#liste').innerHTML = vueProjets(); }
  else if (s.filtrep) { filtreP = s.filtrep; $$('[data-filtrep]').forEach(x => x.setAttribute('aria-pressed', x == b)); $('#etapes').innerHTML = vueParcours(); }
  else if (s.techno) {
    techno = techno == s.techno ? '' : s.techno; $$('[data-techno]').forEach(x => x.setAttribute('aria-pressed', x.dataset.techno == techno));
    $$('.uses').forEach(u => { const ici = !!techno && u.parentElement.contains(b); u.hidden = !ici; u.innerHTML = ici ? vueUsages() : ''; });
  }
  else if (s.trajet) { course++; scene = TRAJETS.findIndex(t => t.nom == s.trajet); $$('[data-trajet]').forEach(x => x.setAttribute('aria-pressed', x == b)); $('#trajet').innerHTML = vueTrajet(); lancer(); }
  else if (b.id == 'envoyer') lancer();
  else if (s.projet) ouvrirProjet(+s.projet);
  else if (s.zoom) zoom(App.data.galerie.filter(g => g.src).indexOf(App.data.galerie[s.zoom]));
  else if (s.pas) zoom(+s.pas);
  else if ('fermer' in s) $('#fiche').close();
});
document.addEventListener('keydown', e => { if ($('#fiche').open && $('#fiche').className == 'big') { const p = $$('[data-pas]'); if (e.key == 'ArrowLeft') p[0].click(); if (e.key == 'ArrowRight') p[1].click(); } });
document.addEventListener('submit', e => {
  if (e.target.id != 'msg') return; e.preventDefault();
  location.href = `mailto:${App.data.identite.email}?subject=${encodeURIComponent($('#c-sujet').value + ' (site web)')}&body=${encodeURIComponent($('#c-msg').value + '\n\n' + $('#c-nom').value)}`;
  $('#c-info').textContent = 'Ton application e-mail s\'ouvre avec le message prêt à envoyer.';
});

/* Barre de lecture */
let attente = false;
function defile() {
  attente = false; const r = document.documentElement, y = scrollY;
  r.style.setProperty('--p', y / Math.max(1, r.scrollHeight - innerHeight));
}
addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(defile); } }, { passive: true });
let vue;
function suivre() {
  vue?.disconnect(); vue = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) $$('#menu a').forEach(a => a.classList.toggle('on', a.hash == '#' + x.target.id)); }), { rootMargin: '-30% 0px -65%' });
  $$('#site>section').forEach(s => vue.observe(s));
}
$('#fiche').addEventListener('close', e => { e.target.innerHTML = ''; });
render();

/* Mode édition. Disponible sur ton ordinateur, ou en ligne en ajoutant ?edit à l'adresse.
   Les changements restent dans ce navigateur jusqu'au téléchargement de contenu.js. */
(async () => {
  const local = location.protocol == 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (!local && !new URLSearchParams(location.search).has('edit')) return;

  /* Chaque section : [clé, étiquette, type, aide]. Une liste a aussi « item », « nom » et « vide ». */
  const T = 'text', A = 'area', L = 'lignes', V = 'tags', P = 'photo';
  const F = {
    identite: ['Identité et contact', [['nom', 'Nom', T], ['titre', 'Titre', T], ['accroche', 'Phrase d\'accroche', A], ['photo', 'Photo principale', P], ['email', 'E-mail', T], ['ville', 'Ville', T], ['cv', 'Lien vers ton CV', T, 'Exemple : cv.pdf, si tu mets le fichier dans le dossier du site'], ['liens', 'Liens', { nom: 'nom', vide: { nom: 'Nouveau lien', url: '' }, item: [['nom', 'Nom', T], ['url', 'Adresse', T]] }]]],
    apropos: ['À propos', [['titre', 'Titre', T], ['texte', 'Texte', A, 'Laisse une ligne vide pour changer de paragraphe'], ['photo', 'Deuxième photo', P], ['qualites', 'Qualités', V], ['chiffres', 'Chiffres clés', { nom: 'label', vide: { valeur: '1', label: 'nouveau chiffre' }, item: [['valeur', 'Valeur', T], ['label', 'Texte', T]] }]]],
    projets: ['Projets', { nom: 'nom', vide: { nom: 'Nouveau projet', type: 'Application mobile', statut: '', vedette: 'non', format: 'telephone', video: '', dessin: 'mobile', date: '', contexte: '', resume: '', details: [], technos: [], lien: '', note: '', images: [] }, item: [['nom', 'Nom', T], ['video', 'Vidéo démo', T, 'Colle un lien YouTube, ou mets le fichier dans le dossier videos et écris videos/nom-du-fichier.mp4'], ['format', 'Format de la vidéo', [['telephone', 'Téléphone, vertical'], ['ecran', 'Écran, horizontal']]], ['vedette', 'Taille dans la page', [['oui', 'Grand, mis en avant'], ['non', 'Carte']]], ['statut', 'Statut', T, 'Exemple : Disponible sur Google Play'], ['type', 'Catégorie (sert de filtre)', T], ['date', 'Date', T], ['contexte', 'Contexte', T], ['resume', 'Résumé', A], ['details', 'Ce que tu as fait', L], ['technos', 'Technologies', V], ['ensemble', 'Technologies de l\'écosystème', V], ['lien', 'Lien du projet', T], ['note', 'Petite note', T, 'Exemple : captures de démonstration'], ['images', 'Photos', { nom: 'src', photo: 1, vide: { src: '' }, item: [['src', 'Photo', P]] }], ['dessin', 'Dessin affiché sans photo', [['mobile', 'E-learning'], ['simulateur', 'Simulateur'], ['cartes', 'Cartes'], ['examen', 'Examen'], ['voiture', 'Voiture'], ['liste', 'Tâches'], ['web', 'Page web']]]] }],
    parcours: ['Parcours', { nom: 'titre', vide: { type: 'Stage', date: '', titre: 'Nouvelle étape', lieu: '', texte: '', logo: '' }, item: [['titre', 'Titre', T], ['type', 'Catégorie', [['Expérience professionnelle', 'Expérience professionnelle'], ['Stage', 'Stage'], ['Formation', 'Formation']]], ['date', 'Date', T], ['lieu', 'Lieu', T], ['texte', 'Texte', A], ['logo', 'Logo', P]] }],
    competences: ['Compétences', { nom: 'groupe', vide: { groupe: 'Nouveau domaine', texte: '', points: [], items: [] }, item: [['groupe', 'Domaine', T], ['texte', 'Présentation', A], ['points', 'Réalisations concrètes', L], ['items', 'Technologies et savoir-faire', V]] }],
    langues: ['Langues', { nom: 'nom', vide: { nom: 'Nouvelle langue', niveau: '' }, item: [['nom', 'Langue', T], ['niveau', 'Niveau', T]] }],
    matieres: ['Matières', { nom: 'nom', vide: { nom: 'Nouvelle matière', texte: '' }, item: [['nom', 'Nom', T], ['texte', 'Contenu', T]] }],
    auto: ['Activité automobile', [['titre', 'Titre', T], ['intro', 'Présentation', A], ['note', 'Note sous les photos', T, 'À vider quand ce sont tes propres photos'], ['services', 'Prestations', { nom: 'nom', vide: { nom: 'Nouvelle prestation', texte: '', dessin: 'cle', photo: '' }, item: [['nom', 'Nom', T], ['texte', 'Texte', A], ['photo', 'Photo', P], ['dessin', 'Dessin affiché sans photo', [['cle', 'Clé'], ['diag', 'Diagnostic'], ['caisse', 'Carrosserie']]]] }]]],
    galerie: ['Photos', { nom: 'legende', vide: { src: '', legende: 'Nouvelle photo' }, item: [['legende', 'Légende', T], ['src', 'Photo', P]] }],
    passions: ['Passions', { nom: 'nom', vide: { nom: 'Nouvelle passion', texte: '', photo: '' }, item: [['nom', 'Nom', T], ['texte', 'Texte', A], ['photo', 'Photo', P]] }],
    experience: ['Expérience à l\'IIT', { nom: 'titre', vide: { titre: 'Nouveau texte', texte: '' }, item: [['titre', 'Titre', T], ['texte', 'Texte', A]] }],
    masquees: ['Afficher ou masquer', null]
  };

  const lire = p => p.split('.').reduce((o, k) => o?.[k], App.data);
  function ecrire(p, v) {
    const ks = p.split('.'), der = ks.pop(); let o = App.data;
    ks.forEach((k, i) => { if (o[k] == null) o[k] = /^\d+$/.test(ks[i + 1] ?? der) ? [] : {}; if (Array.isArray(o) && /^\d+$/.test(k)) for (let j = 0; j < +k; j++) o[j] ??= { src: '' }; o = o[k]; });
    o[der] = v;
  }

  /* Brouillon dans IndexedDB, qui accepte des photos plus lourdes que localStorage */
  let base = null;
  const ouvrir = () => new Promise((ok, ko) => { const r = indexedDB.open('portfolio', 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  const op = (mode, f) => new Promise((ok, ko) => { const t = base.transaction('b', mode), r = f(t.objectStore('b')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ko(t.error); });
  const publie = structuredClone(window.SITE);
  try { base = await ouvrir(); const b = await op('readonly', s => s.get('brouillon')); if (b && b.modifie > (publie.version || 0)) App.data = b.data; else if (b) await op('readwrite', s => s.put(b, 'precedent')); }
  catch { base = null; }

  let minuteur, bulle;
  const dire = (t, ms = 3500) => { $('.toast')?.remove(); clearTimeout(bulle); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; ($('#fiche').open ? $('#fiche') : document.body).append(d); bulle = setTimeout(() => d.remove(), ms); };
  async function garder() {
    clearTimeout(minuteur); minuteur = null;
    try { await op('readwrite', s => s.put({ modifie: Date.now(), data: App.data }, 'brouillon')); }
    catch { dire('Ce navigateur ne peut pas garder tes changements. Clique sur « Publier » pour télécharger ton travail.', 8000); }
  }
  function change() { render(); clearTimeout(minuteur); minuteur = setTimeout(garder, 350); }
  addEventListener('pagehide', () => { if (minuteur) garder(); });

  /* Réduit la photo avant de la garder */
  async function preparer(f) {
    if (!f.type.startsWith('image/') && !/\.(heic|heif)$/i.test(f.name)) throw Error(`« ${f.name} » n'est pas une image.`);
    let im; try { im = await createImageBitmap(f); } catch { throw Error(`« ${f.name} » n'est pas lisible ici. Convertis cette photo en JPG ou PNG.`); }
    const k = Math.min(1, 1500 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
    const px = x.getImageData(0, 0, c.width, c.height).data; let clair = false; for (let i = 3; i < px.length; i += 40) if (px[i] < 250) { clair = true; break; }
    return clair ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82);
  }
  async function poser(path, f) {
    try { ecrire(path, await preparer(f)); change(); if (tiroir) formulaire(); const d = $('#fiche'); if (d.open && d.dataset.projet) ouvrirProjet(+d.dataset.projet); dire('Photo ajoutée.'); }
    catch (e) { dire(e.message, 6000); }
  }
  async function plusieurs(fs) {
    let n = 0; for (const f of fs) try { const src = await preparer(f), v = App.data.galerie.find(g => !g.src); if (v) { v.src = src; v.legende = ''; } else App.data.galerie.push({ src, legende: '' }); n++; } catch (e) { dire(e.message, 6000); }
    if (n) { change(); if (tiroir) formulaire(); dire(`${n} photo${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''}. Écris leurs légendes dans Modifier > Photos.`); }
  }

  /* Panneau de modification */
  const zone = $('#edition'); let tiroir = false, section = 'identite', ouverts = new Set();
  const champ = (p, [k, lab, type, aide]) => {
    const path = p + '.' + k, v = lire(path), note = aide ? `<small>${esc(aide)}</small>` : '';
    if (type == P) return `<div><b>${esc(lab)}</b>${photo(path, v, lab)}${v ? `<button type="button" class="b del" data-vider="${path}" style="margin-top:8px">Retirer la photo</button>` : ''}</div>`;
    if (Array.isArray(type)) return `<label class="f">${esc(lab)}<select data-p="${path}">${type.map(([a, b]) => `<option value="${a}" ${a == v ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`;
    if (typeof type == 'object') return `<div><b>${esc(lab)}</b>${liste(path, type)}</div>`;
    if (type == T) return `<label class="f">${esc(lab)}<input data-p="${path}" value="${esc(v)}">${note}</label>`;
    if (type == V) return `<label class="f">${esc(lab)}<input data-p="${path}" data-t="tags" value="${esc((v || []).join(', '))}"><small>Sépare par des virgules</small></label>`;
    return `<label class="f">${esc(lab)}<textarea rows="5" data-p="${path}" data-t="${type}">${esc(type == L ? (v || []).join('\n') : v)}</textarea>${type == L ? '<small>Un élément par ligne</small>' : note}</label>`;
  };
  const liste = (path, s) => `<div style="display:grid;gap:10px;margin-top:8px">${(lire(path) || []).map((o, i, t) => { const p = `${path}.${i}`; return `<details data-o="${p}" ${ouverts.has(p) ? 'open' : ''}><summary>${esc(s.photo ? 'Photo ' + (i + 1) : o[s.nom] || 'Sans titre')}</summary><div>${s.item.map(f => champ(p, f)).join('')}<div class="row"><button type="button" class="b" data-bouge="-1" data-l="${path}" data-i="${i}" ${i ? '' : 'disabled'}>Monter</button><button type="button" class="b" data-bouge="1" data-l="${path}" data-i="${i}" ${i < t.length - 1 ? '' : 'disabled'}>Descendre</button><button type="button" class="b del" data-suppr="${i}" data-l="${path}">Supprimer</button></div></div></details>`; }).join('')}<button type="button" class="b go" data-plus="${path}">Ajouter</button></div>`;
  const schema = path => { const ks = path.split('.'); let s = F[ks[0]][1]; for (const k of ks.slice(1)) if (!/^\d+$/.test(k)) s = (Array.isArray(s) ? s : s.item).find(f => f[0] == k)[2]; return s; };

  function formulaire() {
    const s = F[section][1], corps = $('.bodyf', zone); if (!corps) return; const y = corps.scrollTop;
    corps.innerHTML = section == 'masquees' ? Object.entries(SECTIONS).filter(([k]) => k != 'contact').map(([k, n]) => `<label class="check"><input type="checkbox" data-vue="${k}" ${App.data.masquees.includes(k) ? '' : 'checked'}>${n}</label>`).join('')
      : Array.isArray(s) ? s.map(f => champ(section, f)).join('') : liste(section, s);
    corps.scrollTop = y;
  }
  function interface_() {
    zone.innerHTML = (App.edit ? `<div class="ebar"><button type="button" data-e="tiroir">Modifier</button><button type="button" data-e="apercu">Voir comme visiteur</button><button type="button" class="go" data-e="publier">Publier</button></div>` : `<div class="ebar"><button type="button" class="go" data-e="editer">Modifier mon site</button></div>`)
      + (App.edit && tiroir ? `<aside class="draw" aria-label="Modifier le site"><header><label class="f">Partie à modifier<select id="e-sec">${Object.entries(F).map(([k, [n]]) => `<option value="${k}" ${k == section ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button type="button" class="b" data-e="fermer">Fermer</button></header><div class="bodyf"></div></aside>` : '');
    formulaire();
  }
  function aller(p) { section = p.split('.')[0]; tiroir = true; if (p != section) ouverts = new Set([p]); interface_(); const o = $(`[data-o="${p}"]`, zone); o?.scrollIntoView({ block: 'start' }); }

  function publier() {
    const D = App.data; D.version = Date.now() + 1000; garder();
    const txt = '/* Tout le contenu du site est ici. Le mode édition génère ce fichier pour toi. */\nwindow.SITE = ' + JSON.stringify(D, null, 2) + ';\n';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/javascript' })); a.download = 'contenu.js'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    const d = $('#fiche'); d.className = ''; delete d.dataset.projet;
    d.innerHTML = `<button type="button" class="close" data-fermer>Fermer</button><div class="d-in"><h2>Mettre en ligne</h2><p>Le fichier <b>contenu.js</b> (${(txt.length / 1048576).toFixed(1)} Mo) vient d'être téléchargé. Il contient tes textes et tes photos.</p><ol><li>Remplace <b>js/contenu.js</b> dans le dossier de ton site par ce fichier.</li><li>Envoie ce fichier sur GitHub, dans le dossier <b>js</b>.</li><li>Attends une ou deux minutes, puis recharge ta page.</li></ol><p>Garde aussi ce fichier comme sauvegarde.</p><div class="row"><label class="btn" style="position:relative;overflow:hidden">Reprendre une sauvegarde<input id="e-import" type="file" accept=".js,.json" style="position:absolute;inset:0;opacity:0"></label><button type="button" class="btn" data-e="annuler">Effacer mes changements</button></div></div>`;
    d.showModal();
  }
  async function importer(f) {
    try {
      const t = await f.text(), D = JSON.parse(t.slice(t.indexOf('{', Math.max(0, t.indexOf('window.SITE'))), t.lastIndexOf('}') + 1));
      if (!D.identite || Object.keys(publie).some(k => D[k] !== undefined && Array.isArray(publie[k]) && !Array.isArray(D[k]))) throw 0;
      App.data = { ...structuredClone(publie), ...D }; change(); interface_(); $('#fiche').close(); dire('Sauvegarde reprise.');
    } catch { dire('Ce fichier n\'est pas une sauvegarde valide du site.', 6000); }
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'), s = b?.dataset || {};
    if (s.e == 'editer' || s.e == 'apercu') { App.edit = s.e == 'editer'; tiroir = false; memo.set('edition', App.edit ? 1 : 0); const y = scrollY; render(); interface_(); scrollTo({ top: y, behavior: 'instant' }); }
    else if (s.demo) { aller('projets.' + s.demo); $(`[data-p="projets.${s.demo}.video"]`, zone)?.focus(); }
    else if (s.e == 'tiroir') { tiroir = !tiroir; interface_(); }
    else if (s.e == 'fermer') { tiroir = false; interface_(); }
    else if (s.e == 'publier') publier();
    else if (s.e == 'annuler') { if (confirm('Effacer tous les changements non publiés et revenir au contenu du fichier contenu.js ?')) { clearTimeout(minuteur); minuteur = null; App.data = structuredClone(publie); op('readwrite', o => o.delete('brouillon')).catch(() => { }); render(); interface_(); $('#fiche').close(); } }
    else if (s.plus) { const l = lire(s.plus) || (ecrire(s.plus, []), lire(s.plus)); l.push(structuredClone(schema(s.plus).vide)); ouverts.add(`${s.plus}.${l.length - 1}`); change(); formulaire(); $(`[data-o="${s.plus}.${l.length - 1}"]`, zone)?.scrollIntoView({ block: 'nearest' }); }
    else if (s.suppr) { const l = lire(s.l), o = l[s.suppr]; if (confirm(`Supprimer « ${o[schema(s.l).nom] && !schema(s.l).photo ? o[schema(s.l).nom] : 'cet élément'} » ?`)) { l.splice(+s.suppr, 1); ouverts.clear(); if (s.l.includes('.')) ouverts.add(s.l.split('.').slice(0, 2).join('.')); change(); formulaire(); } }
    else if (s.bouge) { const l = lire(s.l), i = +s.i, j = i + +s.bouge;[l[i], l[j]] = [l[j], l[i]]; ouverts.delete(`${s.l}.${i}`); ouverts.add(`${s.l}.${j}`); change(); formulaire(); }
    else if (s.vider) { ecrire(s.vider, ''); change(); formulaire(); }
    else if (App.edit && !b && !e.target.closest('a,label,input,form,dialog,#edition')) { const g = e.target.closest('[data-go]'); if (g) aller(g.dataset.go); }
  });
  zone.addEventListener('toggle', e => { const o = e.target.dataset.o; if (o) e.target.open ? ouverts.add(o) : ouverts.delete(o); }, true);
  zone.addEventListener('input', e => {
    const { p, t, vue } = e.target.dataset, v = e.target.value;
    if (vue) { App.data.masquees = App.data.masquees.filter(k => k != vue); if (!e.target.checked) App.data.masquees.push(vue); return change(); }
    if (!p) return;
    ecrire(p, t == 'tags' ? v.split(',').map(x => x.trim()).filter(Boolean) : t == 'lignes' ? v.split('\n').map(x => x.trim()).filter(Boolean) : v);
    change();
    const d = e.target.closest('details'), k = d && schema(d.dataset.o.replace(/\.\d+$/, '')); if (k && p == `${d.dataset.o}.${k.nom}`) $('summary', d).textContent = v || 'Sans titre';
  });
  document.addEventListener('change', e => {
    if (e.target.id == 'e-sec') { section = e.target.value; ouverts.clear(); interface_(); const c = $('#' + ({ identite: 'accueil', langues: 'competences' }[section] || section)); c?.scrollIntoView(); }
    else if (e.target.id == 'multi') plusieurs([...e.target.files]);
    else if (e.target.id == 'e-import') importer(e.target.files[0]);
    else if (e.target.type == 'file' && e.target.files[0]) poser(e.target.closest('[data-img]').dataset.img, e.target.files[0]);
  });
  document.addEventListener('dragover', e => { if (!App.edit) return; e.preventDefault(); $$('.slot.over').forEach(x => x.classList.remove('over')); e.target.closest?.('.slot')?.classList.add('over'); });
  document.addEventListener('drop', e => {
    if (!App.edit || !e.dataTransfer.files.length) return; e.preventDefault(); $$('.slot.over').forEach(x => x.classList.remove('over'));
    const s = e.target.closest('.slot'), fs = [...e.dataTransfer.files];
    if (s && fs.length == 1) poser(s.dataset.img, fs[0]); else if (e.target.closest('#galerie')) plusieurs(fs);
  });

  App.edit = memo.get('edition') !== '0';
  render(); interface_();
})();

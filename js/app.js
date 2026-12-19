/* LES RECETTES DANS NOTRE FAMILLE — interface */
'use strict';

const KEY = 'lrdnf-v1';
const TABS = [['menu', 'Menu', '🍽️'], ['chercher', 'Chercher', '🔎'], ['recettes', 'Recettes', '📖'], ['courses', 'Courses', '🛒'], ['profil', 'Mon foyer', '👪']];
const PROT = { viande: ['Viande', '🥩'], poisson: ['Poisson', '🐟'], oeuf: ['Œufs', '🥚'], vege: ['Végétarien', '🥕'], dessert: ['Dessert', '🍰'] };
const DEFAULT_PROFILE = { adultes: 2, enfants: [7, 10], midiSemaine: 2, materiel: ['plaques', 'four', 'microondes'], allergies: [], autres: '' };

let state = load();
let wiz = null;           // brouillon de l'assistant
let installEvt = null;    // invitation d'installation Android

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return Object.assign({ tab: 'menu', course: 1, checks: {} }, s); } catch (e) { /* données illisibles */ }
  return { profile: null, plan: null, checks: {}, tab: 'menu', course: 1 };
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = sel => document.querySelector(sel);

function toast(msg, undo) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = esc(msg) + (undo ? ' <button class="toast-btn">↶ Annuler</button>' : '');
  document.body.appendChild(t);
  if (undo) t.querySelector('button').onclick = () => { t.remove(); undo(); };
  setTimeout(() => t.remove(), undo ? 7000 : 2800);
}
/* Photo de l'état avant une modification, pour pouvoir l'annuler */
function snapshot() {
  const snap = JSON.stringify({ plan: state.plan, history: state.history || {}, extras: state.extras || [] });
  return () => { Object.assign(state, JSON.parse(snap)); save(); render(); toast('Modification annulée.'); };
}

/* Avis de la famille : 1 = on adore (peut revenir), -1 = pas pour nous (ne revient plus) */
function noteOf(id) { return (state.notes || {})[id] || 0; }
function setNote(id, v) { state.notes = state.notes || {}; if (state.notes[id] === v) delete state.notes[id]; else state.notes[id] = v; save(); }
function profileForPlan() {
  const n = state.notes || {};
  return { ...state.profile, favoris: Object.keys(n).filter(k => n[k] > 0), bannis: Object.keys(n).filter(k => n[k] < 0) };
}

/* ======================= Rendu général ======================= */
function render() {
  const main = $('#main');
  const inWizard = !state.profile || wiz;
  $('#bottomnav').classList.toggle('hidden', inWizard);
  $('#topnav').classList.toggle('hidden', inWizard);
  if (inWizard) { renderWizard(main); return; }
  if (!state.plan) { main.innerHTML = ''; openNewPlan(true); return; }
  const navHTML = TABS.map(([id, label, ic]) => `<button data-tab="${id}" class="${state.tab === id ? 'active' : ''}"><span class="ic">${ic}</span><span>${label}</span></button>`).join('');
  $('#bottomnav').innerHTML = navHTML;
  $('#topnav').innerHTML = TABS.map(([id, label]) => `<button data-tab="${id}" class="${state.tab === id ? 'active' : ''}">${label}</button>`).join('');
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; save(); render(); window.scrollTo(0, 0); });
  if (state.plan) {
    const s = parseISO(state.plan.start), e = addDays(s, 14);
    $('#topSub').textContent = `Menu du ${s.getDate()} ${MOIS[s.getMonth()]} au ${e.getDate()} ${MOIS[e.getMonth()]}`;
  }
  ({ menu: renderMenu, chercher: renderChercher, recettes: renderRecettes, courses: renderCourses, profil: renderProfil })[state.tab](main);
}

/* ======================= Assistant (une seule fois) ======================= */
function startWizard(edit) {
  wiz = { step: 1, edit: !!edit, d: JSON.parse(JSON.stringify(state.profile || DEFAULT_PROFILE)), start: defaultStart() };
  render(); window.scrollTo(0, 0);
}

function renderWizard(main) {
  if (!wiz) wiz = { step: 1, edit: false, d: JSON.parse(JSON.stringify(DEFAULT_PROFILE)), start: defaultStart() };
  const d = wiz.d, st = wiz.step;
  const dots = [1, 2, 3, 4].map(n => `<span class="${n <= st ? 'on' : ''}"></span>`).join('');
  let body = '';
  if (st === 1) {
    body = `
      ${!wiz.edit ? `<div class="hero"><div class="big">👨‍👩‍👧‍👦</div><h2>Bienvenue !</h2><p class="muted">Répondez à 3 petites questions, une seule fois. Ensuite, l'application prépare vos menus de 15 jours, les recettes et la liste de courses.</p></div>` : '<h2 style="margin-bottom:14px">Votre foyer</h2>'}
      <div class="card">
        <div class="field"><span class="label">Combien d'adultes ?</span>
          <div class="stepper"><button data-act="ad-" aria-label="Moins">−</button><output>${d.adultes}</output><button data-act="ad+" aria-label="Plus">+</button></div></div>
        <div class="field"><span class="label">Les enfants et leur âge</span>
          <div class="kids">${d.enfants.map((a, k) => `<div class="kid">🧒 Enfant ${k + 1} <input type="number" min="0" max="25" inputmode="numeric" value="${a}" data-kid="${k}" aria-label="Âge de l'enfant ${k + 1}"> ans <button class="x" data-del="${k}" aria-label="Retirer">✕</button></div>`).join('')}</div>
          <button class="btn secondary small" data-act="kid+">+ Ajouter un enfant</button></div>
        <div class="field"><span class="label">Combien de personnes déjeunent à la maison en semaine ?</span>
          <div class="stepper"><button data-act="mi-" aria-label="Moins">−</button><output>${d.midiSemaine}</output><button data-act="mi+" aria-label="Plus">+</button></div>
          <div class="hint">Du lundi au vendredi (par exemple les adultes en télétravail, les enfants s'ils ne vont pas à la cantine). Mettez 0 si personne ne mange à la maison. Le samedi et le dimanche, tout le monde est compté.</div></div>
      </div>`;
  } else if (st === 2) {
    body = `<h2 style="margin-bottom:6px">Votre matériel de cuisine</h2><p class="muted" style="margin-top:0">Touchez ce que vous avez. Les recettes s'adaptent.</p>
      <div class="card"><div class="choices">${MATERIEL.map(([id, l, ic]) => `<button class="choice ${d.materiel.includes(id) ? 'on' : ''}" data-mat="${id}"><span class="ic">${ic}</span>${l}</button>`).join('')}</div></div>`;
  } else if (st === 3) {
    body = `<h2 style="margin-bottom:6px">Allergies et aliments à éviter</h2><p class="muted" style="margin-top:0">Touchez les allergies du foyer. Sinon, passez à la suite.</p>
      <div class="card"><div class="choices">${ALLERGIES.map(([id, l]) => `<button class="choice ${d.allergies.includes(id) ? 'on' : ''}" data-al="${id}">${l}</button>`).join('')}</div>
      <div class="field" style="margin-top:18px;margin-bottom:0"><label for="autres">Autres aliments à éviter (séparés par des virgules)</label>
      <textarea id="autres" placeholder="Exemple : champignons, poireau">${esc(d.autres || '')}</textarea>
      <div class="hint">Les recettes qui contiennent ces aliments ne seront jamais proposées.</div></div></div>`;
  } else {
    body = `<h2 style="margin-bottom:6px">${wiz.edit ? 'Enregistrer' : 'C\'est parti !'}</h2>
      <div class="card"><div class="field"><label for="start">Premier jour du menu</label>
      <input type="date" id="start" value="${wiz.start}"><div class="hint">Le menu couvre 15 jours, midi et soir, à partir de cette date.</div></div>
      <div class="notice">✅ ${householdSize(d)} personnes · ${d.materiel.length} appareils · ${d.allergies.length ? d.allergies.length + ' allergie(s)' : 'aucune allergie'}</div>
      ${wiz.edit ? '<p class="small muted">Vos menus actuels peuvent être conservés ou refaits avec vos nouvelles informations.</p>' : ''}</div>`;
  }
  const next = st < 4
    ? `<button class="btn" data-act="next">Continuer</button>`
    : (wiz.edit
      ? `<button class="btn" data-act="finish-new">Refaire le menu</button>`
      : `<button class="btn" data-act="finish-new">Créer mon menu de 15 jours</button>`);
  const back = st > 1 ? `<button class="btn secondary" data-act="back">Retour</button>` : (wiz.edit ? `<button class="btn secondary" data-act="cancel">Annuler</button>` : '');
  const keep = st === 4 && wiz.edit && state.plan ? `<button class="btn secondary block" style="margin-top:10px" data-act="finish-keep">Enregistrer sans changer le menu</button>` : '';
  main.innerHTML = `<div class="wizard"><div class="steps">${dots}</div>${body}<div class="nav">${back}${next}</div>${keep}</div>`;

  main.querySelectorAll('[data-act]').forEach(b => b.onclick = () => wizAction(b.dataset.act));
  main.querySelectorAll('[data-mat]').forEach(b => b.onclick = () => { toggle(d.materiel, b.dataset.mat); renderWizard(main); });
  main.querySelectorAll('[data-al]').forEach(b => b.onclick = () => { toggle(d.allergies, b.dataset.al); keepText(); renderWizard(main); });
  main.querySelectorAll('[data-kid]').forEach(inp => inp.oninput = () => { d.enfants[+inp.dataset.kid] = Math.max(0, parseInt(inp.value, 10) || 0); });
  main.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { d.enfants.splice(+b.dataset.del, 1); d.midiSemaine = Math.min(d.midiSemaine, householdSize(d)); renderWizard(main); });
  const s = $('#start'); if (s) s.onchange = () => { wiz.start = s.value; };
}
function keepText() { const t = $('#autres'); if (t) wiz.d.autres = t.value; }
function toggle(arr, v) { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); }

function wizAction(a) {
  const d = wiz.d;
  keepText();
  if (a === 'ad-') d.adultes = Math.max(d.enfants.length ? 0 : 1, d.adultes - 1);
  if (a === 'ad+') d.adultes = Math.min(10, d.adultes + 1);
  if (a === 'kid+') d.enfants.push(8);
  if (a === 'mi-') d.midiSemaine = Math.max(0, d.midiSemaine - 1);
  if (a === 'mi+') d.midiSemaine = Math.min(householdSize(d), d.midiSemaine + 1);
  if (a === 'ad-') d.midiSemaine = Math.min(d.midiSemaine, householdSize(d));
  if (a === 'back') wiz.step--;
  if (a === 'cancel') { wiz = null; render(); return; }
  if (a === 'next') {
    if (wiz.step === 2 && !d.materiel.length) { toast('Choisissez au moins un appareil.'); return; }
    if (wiz.step === 1 && householdSize(d) < 1) { toast('Indiquez au moins une personne.'); return; }
    wiz.step++; window.scrollTo(0, 0);
  }
  if (a === 'finish-keep') { state.profile = d; wiz = null; save(); toast('Informations enregistrées.'); render(); return; }
  if (a === 'finish-new') {
    const startISO = ($('#start') && $('#start').value) || wiz.start;
    state.profile = d; wiz = null;
    makePlan(startISO);
    state.tab = 'menu'; save(); render(); window.scrollTo(0, 0);
    toast('Votre menu de 15 jours est prêt !');
    return;
  }
  render();
}

function defaultStart() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (state.plan) {
    const after = addDays(parseISO(state.plan.start), 15);
    if (after >= today) return toISO(after);
  }
  return toISO(nextMonday(today));
}

function planIds(plan) {
  const ids = [];
  if (plan) plan.days.forEach(d => ['l', 'd'].forEach(x => { if (d[x].kind === 'recipe' && d[x].id) ids.push(d[x].id); }));
  return ids;
}
function makePlan(startISO) {
  state.history = state.history || {};
  if (state.plan) {
    for (const id of planIds(state.plan)) state.history[id] = state.plan.start;   // l'ancien menu rejoint l'historique
    state.archive = [{ plan: state.plan, extras: state.extras || [] }, ...(state.archive || [])].slice(0, 6);   // on garde les 6 derniers menus
  }
  state.plan = generatePlan(profileForPlan(), startISO, null, state.history);
  state.checks = {};
  state.extras = [];
  state.libres = [];
  const compatibleCount = RECETTES.filter(r => r.t !== 'dessert' && isCompatible(r, state.profile)).length;
  state.lowChoice = compatibleCount < 25;
}

/* ======================= Menu ======================= */
function protPill(p) { return `<span class="pill p-${p}">${PROT[p][1]} ${PROT[p][0]}</span>`; }
function timePill(r) { return `<span class="pill p-time">🔪 ${r.prep} min${r.cuis ? ' · 🔥 ' + r.cuis + ' min' : ''}</span>`; }

function mealView(i, s) {
  const plan = state.plan, m = plan.days[i][s];
  if (m.kind === 'out') return { title: 'Repas hors de la maison', pills: '<span class="pill p-out">Rien à préparer</span>' };
  if (m.kind === 'restes') {
    const src = restesSources(i, s);
    const names = src.map(x => x.r.n);
    return {
      title: s === 'd' && names.length > 1 ? 'Soirée restes : ' + names.join(' · ') : 'Restes : ' + (names[0] || '—'),
      pills: `<span class="pill p-restes">♻️ Restes du ${src.map(x => slotLabel(plan, x.i, x.s)).join(', ')}</span><span class="pill p-time">⏱ 5 min</span>`
    };
  }
  const r = RECETTES_BY_ID[m.id];
  const { extras } = portionsFor(plan, state.profile, i, s);
  const sundayLunch = m.t === 'dim' ? '<span class="pill p-time">⭐ Plat du dimanche</span>' : '';
  return { title: r.n, pills: protPill(r.p) + timePill(r) + sundayLunch + (extras.length ? '<span class="pill p-restes">+ restes</span>' : '') };
}

function restesSources(i, s) {
  const m = state.plan.days[i][s];
  return (m.from || []).filter(([a, b]) => state.plan.days[a] && state.plan.days[a][b].kind === 'recipe')
    .map(([a, b]) => ({ i: a, s: b, r: RECETTES_BY_ID[state.plan.days[a][b].id] }));
}

function renderMenu(main) {
  const plan = state.plan; if (!plan) { main.innerHTML = ''; return; }
  const bal = balance(plan);
  const todayISO = toISO(new Date());
  const lastDay = addDays(parseISO(plan.start), 14);
  const finished = new Date() > addDays(lastDay, 1);
  main.innerHTML = `
    <div class="section-title"><div><h2>Menu des 15 jours</h2><div class="muted small">${householdSize(state.profile)} personnes · touchez un plat pour voir la recette</div></div>
      <div class="actions"><button class="btn small secondary" id="bPrint">🖨️ Imprimer</button><button class="btn small secondary" id="bWord">📄 Word et autres impressions</button><button class="btn small" id="bNew">✨ Nouveau menu</button></div></div>
    ${finished ? `<div class="notice warn">Ce menu est terminé. Touchez « Nouveau menu » pour préparer les 15 jours suivants.</div>` : ''}
    ${state.lowChoice ? `<div class="notice warn">Avec vos allergies et votre matériel, le choix de recettes est réduit : certains plats peuvent revenir deux fois.</div>` : ''}
    ${installEvt ? `<div class="notice">📲 Installez l'application sur cet appareil pour l'ouvrir comme une vraie application. <button class="btn small green" id="bInstall" style="margin-left:6px">Installer</button></div>` : ''}
    ${state.helpSeen ? '' : helpCard()}
    ${todayCard()}
    <div class="card"><b>Équilibre sur 15 jours</b> <span class="muted small">(plats cuisinés)</span>
      <div class="balance">${['viande', 'poisson', 'oeuf', 'vege'].map(p => `<span class="pill p-${p}">${PROT[p][1]} ${bal[p]} ${PROT[p][0].toLowerCase()}</span>`).join('')}${bal.gras ? `<span class="pill p-poisson">dont ${bal.gras} poisson gras</span>` : ''}</div>
      <div class="small muted" style="margin-top:8px">Chaque plat associe des légumes et un féculent. Viande tous les 3 ou 4 jours. Soirs rapides, midis en 15 minutes ou restes de la veille.</div></div>
    <div class="days">${plan.days.map((day, i) => {
      const dt = parseISO(day.date);
      return `<article class="day ${day.date === todayISO ? 'today' : ''} ${dt.getDay() === 0 ? 'sunday' : ''}">
        <div class="day-head"><b>${dateLongue(dt)}</b><span class="n">${day.date === todayISO ? "AUJOURD'HUI" : 'JOUR ' + (i + 1)}</span></div>
        ${['l', 'd'].map(s => { const v = mealView(i, s); return `<div class="meal"><div class="when">${s === 'l' ? 'Midi' : 'Soir'}</div>
          <button class="what" data-open="${i}${s}"><span class="t">${esc(v.title)}</span><span class="m">${v.pills}</span></button>
          <button class="swap" data-swap="${i}${s}" title="Changer ce repas" aria-label="Changer ce repas"><span>⇄</span><small>Changer</small></button></div>`; }).join('')}
      </article>`;
    }).join('')}</div>`;
  $('#bPrint').onclick = () => printDoc('menu');
  $('#bWord').onclick = () => chooseWord();
  $('#bNew').onclick = () => openNewPlan(false);
  if ($('#bInstall')) $('#bInstall').onclick = doInstall;
  if ($('#bHelpOk')) $('#bHelpOk').onclick = () => { state.helpSeen = true; save(); render(); };
  main.querySelectorAll('[data-cookmeal]').forEach(b => b.onclick = () => { const k = b.dataset.cookmeal, i = +k.slice(0, -1), s = k.slice(-1); openCook(RECETTES_BY_ID[state.plan.days[i][s].id], portionsFor(state.plan, state.profile, i, s).portions); });
  main.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openMeal(+b.dataset.open.slice(0, -1), b.dataset.open.slice(-1)));
  main.querySelectorAll('[data-swap]').forEach(b => b.onclick = () => openSwap(+b.dataset.swap.slice(0, -1), b.dataset.swap.slice(-1)));
}

/* ======================= Fenêtres ======================= */
function modal(title, html, after) {
  const root = $('#modalRoot');
  root.innerHTML = `<div class="modal-back"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button class="close" aria-label="Fermer">✕</button></div>${html}</div></div>`;
  const close = () => { root.innerHTML = ''; document.body.style.overflow = ''; };
  root.querySelector('.close').onclick = close;
  root.querySelector('.modal-back').onclick = e => { if (e.target.classList.contains('modal-back')) close(); };
  document.body.style.overflow = 'hidden';
  if (after) after(root, close);
  return close;
}

/* Versions Cookeo / air fryer */
const MODE_LABEL = { classique: 'Classique', cookeo: 'Cookeo', thermomix: 'Thermomix', airfryer: 'Air fryer' };
const MODE_ICON = { classique: '🍳', cookeo: '🥘', thermomix: '🤖', airfryer: '💨' };
const modeChoice = {};
function modesFor(r) {
  const mat = state.profile.materiel, res = ['classique'];
  if (r.alt && r.alt.cookeo && mat.includes('cookeo')) res.push('cookeo');
  if (r.alt && r.alt.thermomix && mat.includes('thermomix')) res.push('thermomix');
  if (r.alt && r.alt.airfryer && mat.includes('airfryer')) res.push('airfryer');
  return res;
}
function modeOf(r) {
  const ms = modesFor(r);
  if (modeChoice[r.id] && ms.includes(modeChoice[r.id])) return modeChoice[r.id];
  if (ms.includes('cookeo')) return 'cookeo';
  if (ms.includes('thermomix')) return 'thermomix';
  if (ms.includes('airfryer')) return 'airfryer';
  return 'classique';
}
function stepBlocks(r, mode) {
  if (mode === 'classique' || !r.alt || !r.alt[mode]) return [{ title: '', steps: r.e }];
  const alt = r.alt[mode];
  if (alt[0].startsWith('Suivez')) return [{ title: 'Préparation', steps: r.e }, { title: 'Version ' + MODE_LABEL[mode], steps: alt }];
  return [{ title: '', steps: alt }];
}
function modeNote(r, mode) { return mode !== 'classique' && r.alt ? r.alt[mode + 'Note'] || '' : ''; }

function recipeHTML(i, s) {
  const plan = state.plan, r = RECETTES_BY_ID[plan.days[i][s].id];
  const { portions, extras } = portionsFor(plan, state.profile, i, s);
  const restesTxt = extras.length ? ` (dont ${extras.map(x => x.n + ' pour ' + slotLabel(plan, x.i, x.s)).join(', ')})` : '';
  return recipeCore(r, portions, restesTxt, extras.length > 0);
}
/* Recette affichée hors du menu (recherche, desserts) */
function recipeFree(id, portions) { return recipeCore(RECETTES_BY_ID[id], portions, '', false, true); }

function dessertOvenNote(r) {
  if (r.t !== 'dessert') return '';
  const mat = state.profile.materiel;
  if (!r.af || !r.four) return '';
  const txt = `Au four : préchauffez à ${r.four[0]} °C et comptez environ ${r.four[1]} min (repère : +20 °C et +25 % de temps par rapport à l'air fryer).`;
  return mat.includes('airfryer') ? `<p class="subnote">🔥 ${esc(txt)}</p>` : `<div class="notice warn">Vous n'avez pas d'air fryer. ${esc(txt)}</div>`;
}

function recipeCore(r, portions, restesTxt, hasRestes, free) {
  const ms = modesFor(r), mode = modeOf(r);
  const { list, notes } = adaptedIngredients(r, state.profile, portions);
  const mat = state.profile.materiel;
  const airNote = r.t !== 'dessert' && r.eq.some(g => g.includes('four') && g.includes('airfryer')) && !mat.includes('four') && mat.includes('airfryer') && mode !== 'airfryer'
    ? '<div class="notice">💨 À l\'air fryer : environ 20 °C de moins qu\'au four, cuisson en plusieurs fois si besoin. Surveillez, c\'est souvent un peu plus rapide.</div>' : '';
  return `
    <div class="recipe-meta">${protPill(r.p)}<span class="pill p-time">🔪 ${r.prep} min</span>${r.cuis ? `<span class="pill p-time">🔥 ${r.cuis} min</span>` : ''}${r.leg ? `<span class="pill p-vege">${r.t === 'dessert' ? '🍎' : '🥦'} ${esc(r.leg)}</span>` : ''}${r.fec ? `<span class="pill p-oeuf">🍚 ${esc(r.fec)}</span>` : ''}${r.t === 'dessert' && r.af ? `<span class="pill p-time">💨 ${r.af[0]} °C</span>` : ''}${r.perso ? '<span class="pill p-kids">📥 Ma recette</span>' : ''}</div>
    ${recipeTools(r)}
    ${free ? `<div class="notice" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><b>Pour</b><span class="stepper"><button data-por="-1" aria-label="Moins">−</button><output>${portions}</output><button data-por="1" aria-label="Plus">+</button></span><b>portion${portions > 1 ? 's' : ''}</b></div>`
      : `<div class="notice"><b>Pour ${portions} portion${portions > 1 ? 's' : ''}</b>${esc(restesTxt)}</div>`}
    ${airNote}${dessertOvenNote(r)}
    <h4>Ingrédients</h4>
    <table class="ing-table">${list.map(it => `<tr><td>${esc(capital(it.name))}</td><td class="q">${it.cat === 'pl' && it.unit === 'pincee' ? '' : esc(fmtQty(it.qty, it.unit, it.int, 'recette'))}</td></tr>`).join('')}</table>
    ${notes.length ? `<p class="subnote">Adapté à vos allergies : ${esc(notes.join(' ; '))}</p>` : ''}
    ${blocFamilleHTML(r, state.profile)}
    <h4>Étapes</h4>
    ${ms.length > 1 ? `<div class="seg">${ms.map(k => `<button data-mode="${k}" data-rid="${r.id}" class="${k === mode ? 'on' : ''}">${MODE_ICON[k]} ${MODE_LABEL[k]}</button>`).join('')}</div>` : ''}
    ${modeNote(r, mode) ? `<p class="subnote">ℹ️ ${esc(modeNote(r, mode))}</p>` : ''}
    ${stepBlocks(r, mode).map(b => `${b.title ? `<p style="margin:10px 0 6px"><b>${esc(b.title)}</b></p>` : ''}<ol class="steps-list">${b.steps.map(e => `<li>${esc(scaleText(e, portions))}</li>`).join('')}</ol>`).join('')}
    ${r.k ? `<div class="tip">💡 <b>${r.t === 'dessert' ? 'Astuce' : 'Astuce enfants'} :</b> ${esc(r.k)}</div>` : ''}
    ${r.t === 'dessert' ? '<p class="subnote">Temps indicatifs : chaque air fryer chauffe différemment, vérifiez quelques minutes avant la fin.</p>' : ''}
    ${hasRestes ? `<div class="tip" style="background:#ECE8F7">♻️ Mettez les restes en boîte fermée au réfrigérateur dans les 2 heures après le repas.</div>` : ''}`;
}
function recipeTools(r) {
  const n = noteOf(r.id);
  return `<div class="rtools">
    <button class="btn small" data-cook>👩‍🍳 Cuisiner pas à pas</button>
    <button class="btn small secondary" data-rprint>🖨️ Imprimer</button>
    <button class="btn small secondary" data-rword>📄 Word</button>
    <button class="btn small secondary ${n > 0 ? 'on-like' : ''}" data-like aria-pressed="${n > 0}">${n > 0 ? '❤️ On adore' : '🤍 On adore'}</button>
    <button class="btn small secondary ${n < 0 ? 'on-nope' : ''}" data-nope aria-pressed="${n < 0}">👎 Pas pour nous</button></div>`;
}
/* Recette, portions et moment d'une fiche affichée */
function holderInfo(h) {
  if (h.dataset.free) { const [id, por] = h.dataset.free.split('|'); return { r: RECETTES_BY_ID[id], portions: +por, when: '' }; }
  const k = h.dataset.body, i = +k.slice(0, -1), s = k.slice(-1);
  return { r: RECETTES_BY_ID[state.plan.days[i][s].id], portions: portionsFor(state.plan, state.profile, i, s).portions, when: dateLongue(parseISO(state.plan.days[i].date)) + (s === 'l' ? ', midi' : ', soir') };
}
function bindSteps(root) {
  root.querySelectorAll('.steps-list li').forEach(li => li.onclick = () => li.classList.toggle('done'));
  root.querySelectorAll('[data-cook],[data-rprint],[data-rword],[data-like],[data-nope]').forEach(b => b.onclick = () => {
    const h = b.closest('[data-body],[data-free]'), x = holderInfo(h);
    if (b.hasAttribute('data-cook')) openCook(x.r, x.portions);
    if (b.hasAttribute('data-rprint')) printHTML(recipePrintHTML(x.r, x.portions, x.when, ''));
    if (b.hasAttribute('data-rword')) download(Docx.build(docRecipe(x.r, x.portions, x.when, '')), x.r.n.replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 40));
    if (b.hasAttribute('data-like')) { setNote(x.r.id, 1); toast(noteOf(x.r.id) > 0 ? 'Ajoutée à vos recettes préférées : elle pourra revenir dans vos menus.' : 'Retirée de vos préférées.'); rerender(b); }
    if (b.hasAttribute('data-nope')) { setNote(x.r.id, -1); toast(noteOf(x.r.id) < 0 ? 'Compris : cette recette ne sera plus proposée. Changez-la dans le menu si elle y est.' : 'Recette de nouveau autorisée.'); rerender(b); }
  });
  root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
    modeChoice[b.dataset.rid] = b.dataset.mode;
    rerender(b);
  });
  root.querySelectorAll('[data-por]').forEach(b => b.onclick = () => {
    const holder = b.closest('[data-free]');
    const [id, por] = holder.dataset.free.split('|');
    holder.dataset.free = id + '|' + Math.min(20, Math.max(1, +por + +b.dataset.por));
    rerender(b, holder);
  });
  function rerender(b, h) {
    const holder = h || b.closest('[data-body],[data-free]');
    if (holder.dataset.free) { const [id, por] = holder.dataset.free.split('|'); holder.innerHTML = recipeFree(id, +por); }
    else { const k = holder.dataset.body; holder.innerHTML = recipeHTML(+k.slice(0, -1), k.slice(-1)); }
    bindSteps(holder);
  }
}
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);

function openMeal(i, s) {
  const m = state.plan.days[i][s];
  const when = dateLongue(parseISO(state.plan.days[i].date)) + (s === 'l' ? ', midi' : ', soir');
  if (m.kind === 'recipe') {
    modal(RECETTES_BY_ID[m.id].n, `<p class="muted small" style="margin-top:-6px">${esc(when)}</p><div data-body="${i}${s}">${recipeHTML(i, s)}</div>
      <div class="actions" style="margin-top:14px"><button class="btn secondary" id="mSwap">⇄ Changer ce plat</button></div>`,
    (root, close) => { bindSteps(root); root.querySelector('#mSwap').onclick = () => { close(); openSwap(i, s); }; });
  } else if (m.kind === 'restes') {
    const src = restesSources(i, s);
    modal('Repas de restes', `<p class="muted small" style="margin-top:-6px">${esc(when)}</p>
      <div class="notice">Rien à cuisiner : réchauffez les restes prévus. Les quantités ont été comptées dans les recettes d'origine.</div>
      ${src.map(x => `<button class="alt" data-o="${x.i}${x.s}"><span class="t">${esc(x.r.n)}</span><span class="pill p-restes">${esc(slotLabel(state.plan, x.i, x.s))}</span></button>`).join('')}
      <div class="tip">🌡️ Réchauffez bien à cœur. Les restes se gardent au réfrigérateur, en boîte fermée, et se consomment dans les 48 heures.</div>
      <div class="actions" style="margin-top:14px"><button class="btn secondary" id="mSwap">⇄ Cuisiner autre chose</button></div>`,
    (root, close) => {
      root.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { close(); openMeal(+b.dataset.o.slice(0, -1), b.dataset.o.slice(-1)); });
      root.querySelector('#mSwap').onclick = () => { close(); openSwap(i, s); };
    });
  } else openSwap(i, s);
}

function openSwap(i, s, filter, page) {
  const plan = state.plan, m = plan.days[i][s];
  const t = m.t || (s === 'd' ? 'soir' : 'midi');
  const date = parseISO(plan.days[i].date);
  const hist = state.history || {};
  filter = filter || 'tous'; page = page || 0;
  const okF = r => filter === 'tous' || (filter.startsWith('app:') ? !!(r.alt && r.alt[filter.slice(4)]) : r.p === filter);
  const base = RECETTES.filter(r => r.t === t && isCompatible(r, state.profile) && noteOf(r.id) >= 0 && inSeason(r, date) && okF(r));
  let cands = base.filter(r => isNew(r, hist, plan));
  const onlyOld = !cands.length;
  if (onlyOld) cands = base.filter(r => isNew(r, null, plan));
  // mélange stable pour cette ouverture
  if (!openSwap.seed || page === 0) openSwap.seed = Math.random();
  const rnd = rng(Math.floor(openSwap.seed * 1e9));
  cands = cands.map(r => [rnd() + (t === 'soir' && r.prep + r.cuis > 35 ? 1 : 0), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]);   // les plus rapides d'abord le soir
  const PER = 6, pages = Math.max(1, Math.ceil(cands.length / PER));
  const shown = cands.slice((page % pages) * PER, (page % pages) * PER + PER);
  const dow = date.getDay();
  let extra = '';
  if (m.restesFrom && m.kind !== 'restes') {
    const names = m.restesFrom.filter(([a, b]) => plan.days[a] && plan.days[a][b].kind === 'recipe').map(([a, b]) => RECETTES_BY_ID[plan.days[a][b].id].n);
    if (names.length) extra += `<button class="alt" data-k="restes"><span class="t">♻️ Restes : ${esc(names.join(' · '))}</span><span class="pill p-restes">0 cuisine</span></button>`;
  }
  if (s === 'l' && dow >= 1 && dow <= 5 && m.kind !== 'out') extra += `<button class="alt" data-k="out"><span class="t">🚶 Pas de repas à la maison ce midi</span></button>`;
  const label = t === 'soir' ? 'dîners rapides' : t === 'dim' ? 'plats du dimanche' : 'midis en 15 minutes';
  const chips = [['tous', 'Tous'], ['viande', '🥩 Viande'], ['poisson', '🐟 Poisson'], ['oeuf', '🥚 Œufs'], ['vege', '🥕 Végé'],
    ...['cookeo', 'thermomix', 'airfryer'].filter(k => state.profile.materiel.includes(k)).map(k => ['app:' + k, MODE_ICON[k] + ' ' + MODE_LABEL[k]])]
    .map(([k, l]) => `<button class="${k === filter ? 'on' : ''}" data-f="${k}">${l}</button>`).join('');
  modal('Changer ce repas', `<p class="muted small" style="margin-top:-6px">${esc(dateLongue(date))}, ${s === 'l' ? 'midi' : 'soir'} · ${label}</p>
    ${extra}
    <div class="chips">${chips}</div>
    <p class="small muted">${onlyOld ? 'Vous avez déjà vu toutes les recettes de ce type pour cette saison : voici les plus anciennes.' : `✨ ${cands.length} nouvelle${cands.length > 1 ? 's' : ''} recette${cands.length > 1 ? 's' : ''} de saison, jamais proposée${cands.length > 1 ? 's' : ''} jusqu'ici.`}</p>
    ${shown.map(r => `<button class="alt" data-id="${r.id}"><span class="t">${noteOf(r.id) > 0 ? '❤️ ' : ''}${esc(r.n)}</span>${protPill(r.p)}${timePill(r)}${extraPills(r)}</button>`).join('') || '<p class="muted">Aucune recette de ce type pour cette saison avec vos critères.</p>'}
    ${pages > 1 ? '<button class="btn secondary block" id="more">🔀 Autres idées</button>' : ''}`,
  (root, close) => {
    const undo = snapshot();
    root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { close(); openSwap(i, s, b.dataset.f, 0); });
    if (root.querySelector('#more')) root.querySelector('#more').onclick = () => { close(); openSwap(i, s, filter, page + 1); };
    root.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
      if (m.kind === 'recipe' && m.id) { state.history = state.history || {}; state.history[m.id] = plan.start; }   // le plat écarté ne reviendra pas
      Object.assign(m, { kind: 'recipe', id: b.dataset.id, t }); delete m.from;
      done(close, undo);
    });
    root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (b.dataset.k === 'restes') { m.kind = 'restes'; m.from = m.restesFrom; delete m.id; }
      else { m.kind = 'out'; delete m.id; }
      done(close, undo);
    });
  });
  function done(close, undo) { save(); close(); render(); toast('Menu mis à jour. La liste de courses est recalculée.', undo); }
}

function openNewPlan(first) {
  modal('Nouveau menu de 15 jours', `
    <div class="field"><label for="nStart">Premier jour du menu</label><input type="date" id="nStart" value="${defaultStart()}"></div>
    <p class="small muted">${first ? '' : 'Le menu actuel et les cases cochées de la liste de courses seront remplacés.'}</p>
    <button class="btn block" id="nGo">✨ Créer le menu</button>`,
  (root, close) => {
    root.querySelector('#nGo').onclick = () => {
      makePlan(root.querySelector('#nStart').value || defaultStart());
      state.tab = 'menu'; save(); close(); render(); window.scrollTo(0, 0); toast('Nouveau menu prêt !');
    };
  });
}

/* ======================= Recettes ======================= */
function planRecipes() {
  const out = [];
  state.plan.days.forEach((d, i) => ['l', 'd'].forEach(s => { if (d[s].kind === 'recipe') out.push({ i, s, r: RECETTES_BY_ID[d[s].id] }); }));
  return out;
}
function renderRecettes(main) {
  const list = planRecipes();
  main.innerHTML = `
    <div class="section-title"><div><h2>Les recettes</h2><div class="muted small">${list.length} recettes, dans l'ordre du menu · touchez une étape pour la cocher</div></div>
      <div class="actions"><button class="btn small secondary" id="bPrint">🖨️ Imprimer</button><button class="btn small secondary" id="bWord">📄 Word</button></div></div>
    ${mesRecettesCard()}
    ${list.map((x, n) => `<details class="card recipe-card"><summary><span class="num">${n + 1}</span><span class="tt"><b>${esc(x.r.n)}</b><span class="muted small">${esc(dateLongue(parseISO(state.plan.days[x.i].date)))}, ${x.s === 'l' ? 'midi' : 'soir'} · ${x.r.prep + x.r.cuis} min</span></span><span class="chev">›</span></summary>
      <div class="recipe-body" data-body="${x.i}${x.s}"></div></details>`).join('')}
    ${(state.extras || []).map((x, k) => `<details class="card recipe-card"><summary><span class="num">🍰</span><span class="tt"><b>${esc(RECETTES_BY_ID[x.id].n)}</b><span class="muted small">Dessert ajouté · ${RECETTES_BY_ID[x.id].prep + RECETTES_BY_ID[x.id].cuis} min</span></span><span class="chev">›</span></summary>
      <div class="recipe-body" data-free="${x.id}|${x.portions}"></div></details>`).join('')}`;
  main.querySelectorAll('details').forEach(det => det.addEventListener('toggle', () => {
    const body = det.querySelector('.recipe-body');
    if (det.open && !body.innerHTML) { if (body.dataset.free) { const [id, por] = body.dataset.free.split('|'); body.innerHTML = recipeFree(id, +por); } else { const k = body.dataset.body; body.innerHTML = recipeHTML(+k.slice(0, -1), k.slice(-1)); } bindSteps(body); }
  }));
  $('#bPrint').onclick = () => printDoc('recettes');
  $('#bWord').onclick = () => download(docRecettes(), 'Recettes');
  bindMesRecettes(main);
}

/* ======================= Courses ======================= */
function courseRange(c) { return c === 1 ? [0, 6] : c === 2 ? [7, 14] : [0, 14]; }
function courseTitle(c) {
  const [a, b] = courseRange(c), s = parseISO(state.plan.start);
  const da = addDays(s, a), db = addDays(s, b);
  const lab = c === 1 ? 'Courses n° 1' : c === 2 ? 'Courses n° 2' : 'Courses des 15 jours';
  return `${lab} : du ${dateLongue(da).toLowerCase()} au ${dateLongue(db).toLowerCase()}`;
}
/* Liste d'une course + desserts ajoutés à cette course */
function listFor(c) {
  const [a, b] = courseRange(c);
  const list = shoppingList(state.plan, state.profile, a, b);
  for (const x of (state.extras || [])) {
    if (c !== 0 && x.course !== c) continue;
    const r = RECETTES_BY_ID[x.id]; if (!r) continue;
    for (const it of adaptedIngredients(r, state.profile, x.portions).list) {
      const arr = list[it.cat] || list.ep;
      const cur = arr.find(y => y.name === it.name && y.unit === it.unit);
      if (cur) cur.qty += it.qty; else arr.push({ name: it.name, unit: it.unit, qty: it.qty, cat: it.cat, int: it.int, usedIn: [r.n] });
    }
  }
  for (const cat in list) list[cat].sort((p, q) => p.name.localeCompare(q.name, 'fr'));
  return list;
}
function itemQty(it) { return it.cat === 'pl' ? 'à vérifier' : fmtQty(it.qty, it.unit, it.int, 'courses'); }

/* ---------- Stock : ce que j'ai déjà, et ce qu'il reste à acheter ---------- */
function courseKey(c, it) { return state.plan.created + '|' + c + '|' + it.name + '|' + it.unit; }
function stockOf(c, it) { const v = (state.stock || {})[courseKey(c, it)]; return v === undefined ? null : v; }
/* null = stock non renseigné ; 0 = rien à acheter ; sinon quantité à acheter (même unité que le besoin) */
function toBuy(c, it) {
  const st = stockOf(c, it);
  if (st === null) return null;
  if (it.cat === 'pl') return st ? 0 : it.qty;
  return Math.max(0, neededQty(it) - st);
}
/* Besoin arrondi comme il est affiché (ex. 270 g → 300 g), pour que Besoin − Stock = À acheter à l'œil */
function neededQty(it) {
  if (it.unit === 'g' || it.unit === 'ml') return it.qty >= 1000 ? ceilTo(it.qty, 50) : ceilTo(it.qty, it.qty < 100 ? 10 : 50);
  if (it.unit === 'p') return Math.max(1, Math.ceil(it.qty - 1e-9));
  return it.qty;
}
function stockTxt(c, it) {
  const st = stockOf(c, it);
  if (st === null) return '';
  if (it.cat === 'pl') return st ? 'oui' : 'non';
  return st === 0 ? '0' : fmtQty(st, it.unit, it.int, 'recette');
}
function buyTxt(c, it) {
  const b = toBuy(c, it);
  if (b === null) return '';
  if (b <= 1e-9) return '✓ rien';
  return it.cat === 'pl' ? 'à acheter' : fmtQty(b, it.unit, it.int, 'courses');
}
const UNIT_LABEL = { g: 'g', ml: 'ml', p: 'pièce(s)', cs: 'c. à soupe', cc: 'c. à café', pincee: 'pincée(s)' };
function parseStock(v, unit) {
  v = String(v || '').trim().toLowerCase();
  if (!v) return null;
  let n = parseFloat(v.replace(',', '.'));
  if (isNaN(n) || n < 0) return null;
  if (unit === 'g' && /kg|kilo/.test(v)) n *= 1000;
  if (unit === 'ml' && /cl/.test(v)) n *= 10;
  else if (unit === 'ml' && /(^|[\d\s])(l|litres?)\b/.test(v)) n *= 1000;
  return n;
}
function hasStock(c) { const pre = state.plan.created + '|' + c + '|'; return Object.keys(state.stock || {}).some(k => k.startsWith(pre)); }

function extrasCard(c) {
  const xs = (state.extras || []).map((x, k) => ({ ...x, k })).filter(x => c === 0 || x.course === c);
  if (!xs.length) return '';
  return `<div class="card"><h3 style="font-size:15px;color:var(--green);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px">🍰 Desserts ajoutés</h3>
    ${xs.map(x => `<div class="item" style="cursor:default"><span class="nm">${esc(RECETTES_BY_ID[x.id].n)} <span class="muted small">(${x.portions} portions, courses ${x.course})</span></span><button class="btn ghost small" data-rmx="${x.k}">Retirer</button></div>`).join('')}</div>`;
}
function renderCourses(main) {
  const c = state.course || 1;
  const [a, b] = courseRange(c);
  const list = listFor(c);
  const keyOf = it => courseKey(c, it);
  const sm = !!state.stockMode, showCols = sm || hasStock(c);
  const isDone = it => state.checks[keyOf(it)] || toBuy(c, it) === 0;
  let total = 0, done = 0;
  for (const cat in list) for (const it of list[cat]) { total++; if (isDone(it)) done++; }
  const row = it => {
    const k = keyOf(it), st = stockOf(c, it);
    if (sm) {
      const input = it.cat === 'pl'
        ? `<label class="st-have"><input type="checkbox" data-sth="${esc(k)}" ${st ? 'checked' : ''}> j'en ai</label>`
        : `<span class="st-in"><input type="text" inputmode="decimal" data-st="${esc(k)}" data-unit="${it.unit}" value="${st === null ? '' : String(st).replace('.', ',')}" placeholder="0" aria-label="Stock de ${esc(it.name)} en ${UNIT_LABEL[it.unit] || it.unit}"><small>${UNIT_LABEL[it.unit] || ''}</small></span>`;
      return `<div class="item st-row"><span class="nm">${esc(capital(it.name))}</span><span class="c-need">${esc(itemQty(it))}</span>${input}<span class="c-buy" data-buy="${esc(k)}">${esc(buyTxt(c, it) || '—')}</span></div>`;
    }
    const cols = showCols ? `<span class="c-need">${esc(itemQty(it))}</span><span class="c-st">${esc(stockTxt(c, it) || '—')}</span><span class="c-buy">${esc(buyTxt(c, it) || itemQty(it))}</span>` : `<span class="qt">${esc(itemQty(it))}</span>`;
    return `<div class="item ${isDone(it) ? 'done' : ''} ${showCols ? 'st-row' : ''}" data-k="${esc(k)}" role="checkbox" aria-checked="${!!isDone(it)}" tabindex="0"><span class="box">✓</span><span class="nm">${esc(capital(it.name))}</span>${cols}</div>`;
  };
  const head = showCols ? `<div class="st-head ${sm ? 'sm' : ''}"><span></span><span>Besoin</span><span>En stock</span><span>À acheter</span></div>` : '';
  main.innerHTML = `
    <div class="section-title"><div><h2>Liste de courses</h2><div class="muted small">Pour ${householdSize(state.profile)} personnes, restes prévus compris</div></div>
      <div class="actions"><button class="btn small secondary" id="bPrint">🖨️ Imprimer</button><button class="btn small secondary" id="bWord">📄 Word</button></div></div>
    <div class="seg"><button data-c="1" class="${c === 1 ? 'on' : ''}">Courses 1<br><span class="small">jours 1 à 7</span></button><button data-c="2" class="${c === 2 ? 'on' : ''}">Courses 2<br><span class="small">jours 8 à 15</span></button><button data-c="0" class="${c === 0 ? 'on' : ''}">Tout<br><span class="small">15 jours</span></button></div>
    <div class="card"><div style="display:flex;justify-content:space-between;gap:10px"><b>${esc(courseTitle(c))}</b><span class="muted small">${done}/${total}</span></div>
      <div class="progress"><div style="width:${total ? done / total * 100 : 0}%"></div></div>
      <p class="small muted" style="margin:8px 0 0">Touchez un produit quand il est dans le chariot. Faire les courses en 2 fois garde les produits frais. Poisson frais : achetez-le au plus près du jour prévu, ou prenez-le surgelé.</p></div>
    <div class="card stock-card">
      <b>📦 Ce que j'ai déjà en stock</b>
      <p class="small" style="margin:6px 0 10px">${sm ? 'Indiquez ce que vous avez dans vos placards, frigo et congélateur (ex. <b>500</b> ou <b>1,2 kg</b>). La colonne <b>À acheter</b> se calcule toute seule.' : '1. Imprimez la liste : les colonnes « En stock » et « À acheter » sont prêtes à remplir à la main.<br>2. Ou saisissez votre stock ici : l\'application calcule ce qu\'il reste à acheter.'}</p>
      <div class="actions"><button class="btn ${sm ? 'green' : ''}" id="bStock">${sm ? '✅ Terminer la saisie' : '📦 Saisir mon stock'}</button>${hasStock(c) ? '<button class="btn secondary" id="bStockClear">Effacer le stock</button>' : ''}</div></div>
    ${RAYONS.map(([cat, label]) => list[cat].length ? `<div class="card rayon"><h3>${label}</h3>${head}${list[cat].map(row).join('')}</div>` : '').join('')}
    ${extrasCard(c)}
    ${libresCard(c)}
    <div class="actions"><button class="btn green" id="bShare">📤 Envoyer la liste (SMS, WhatsApp…)</button><button class="btn secondary" id="bUncheck">Tout décocher</button></div>`;
  bindLibres(main, c);
  $('#bShare').onclick = () => shareList(c, list, keyOf);
  main.querySelectorAll('[data-rmx]').forEach(b => b.onclick = () => { state.extras.splice(+b.dataset.rmx, 1); save(); render(); });
  main.querySelectorAll('[data-c]').forEach(btn => btn.onclick = () => { state.course = +btn.dataset.c; save(); render(); });
  $('#bStock').onclick = () => { state.stockMode = !sm; save(); render(); if (!sm) toast('Saisissez vos quantités : « À acheter » se met à jour.'); };
  if ($('#bStockClear')) $('#bStockClear').onclick = () => { const pre = state.plan.created + '|' + c + '|'; for (const k of Object.keys(state.stock || {})) if (k.startsWith(pre)) delete state.stock[k]; save(); render(); };
  const findIt = k => { for (const cat in list) for (const it of list[cat]) if (keyOf(it) === k) return it; return null; };
  main.querySelectorAll('[data-st]').forEach(inp => {
    inp.oninput = () => {
      const it = findIt(inp.dataset.st), v = parseStock(inp.value, inp.dataset.unit);
      state.stock = state.stock || {};
      if (v === null) delete state.stock[inp.dataset.st]; else state.stock[inp.dataset.st] = v;
      save();
      const cell = main.querySelector(`[data-buy="${CSS.escape(inp.dataset.st)}"]`); if (cell && it) cell.textContent = buyTxt(c, it) || '—';
    };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const all = [...main.querySelectorAll('[data-st]')]; const nx = all[all.indexOf(inp) + 1]; if (nx) nx.focus(); else inp.blur(); } };
  });
  main.querySelectorAll('[data-sth]').forEach(cb => cb.onchange = () => {
    state.stock = state.stock || {}; state.stock[cb.dataset.sth] = cb.checked ? 1 : 0; save();
    const it = findIt(cb.dataset.sth), cell = main.querySelector(`[data-buy="${CSS.escape(cb.dataset.sth)}"]`); if (cell && it) cell.textContent = buyTxt(c, it) || '—';
  });
  main.querySelectorAll('.item[data-k]').forEach(el => {
    const fn = () => { const k = el.dataset.k; if (state.checks[k]) delete state.checks[k]; else state.checks[k] = 1; save(); renderCourses(main); };
    el.onclick = fn; el.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fn(); } };
  });
  $('#bUncheck').onclick = () => { for (const k of Object.keys(state.checks)) if (k.startsWith(state.plan.created + '|' + c + '|')) delete state.checks[k]; save(); render(); };
  $('#bPrint').onclick = () => printDoc('courses');
  $('#bWord').onclick = () => download(docCourses(c === 0 ? [0] : [c]), c === 0 ? 'Courses_15_jours' : 'Courses_' + c);
}

/* ======================= Profil ======================= */
function catalogStats() {
  const now = new Date(), hist = state.history || {};
  const ok = RECETTES.filter(r => r.t !== 'dessert' && isCompatible(r, state.profile));
  const nd = RECETTES.filter(r => r.t === 'dessert' && isCompatible(r, state.profile)).length;
  const season = ok.filter(r => inSeason(r, now));
  const fresh = season.filter(r => isNew(r, hist, state.plan));
  const ck = state.profile.materiel.includes('cookeo') ? ok.filter(r => r.alt && r.alt.cookeo).length : 0;
  const af = state.profile.materiel.includes('airfryer') ? ok.filter(r => r.alt && r.alt.airfryer).length : 0;
  const tm = state.profile.materiel.includes('thermomix') ? ok.filter(r => r.alt && r.alt.thermomix).length : 0;
  return `<b>${ok.length}</b> recettes adaptées à votre foyer, dont <b>${season.length}</b> de saison ce mois-ci et <b>${fresh.length}</b> encore jamais proposées.` +
    (ck ? ` ${ck} ont une version Cookeo.` : '') + (tm ? ` ${tm} ont une version Thermomix.` : '') + (af ? ` ${af} ont une version air fryer.` : '') +
    ` Chaque nouveau menu ne reprend aucun plat déjà proposé, tant qu'il reste des nouveautés de saison. Et ${nd} desserts à l'air fryer dans l'onglet Chercher.`;
}
function renderProfil(main) {
  const p = state.profile;
  const mat = MATERIEL.filter(([id]) => p.materiel.includes(id)).map(x => x[1]);
  const al = ALLERGIES.filter(([id]) => p.allergies.includes(id)).map(x => x[1]);
  main.innerHTML = `
    <div class="section-title"><h2>Mon foyer</h2></div>
    <div class="card">
      <p style="margin-top:0"><b>👪 Foyer :</b> ${p.adultes} adulte${p.adultes > 1 ? 's' : ''}${p.enfants.length ? ', ' + p.enfants.length + ' enfant' + (p.enfants.length > 1 ? 's' : '') + ' (' + p.enfants.map(a => a + ' ans').join(', ') + ')' : ''}</p>
      <p><b>🍽️ Midi en semaine :</b> ${p.midiSemaine} personne${p.midiSemaine > 1 ? 's' : ''} à la maison</p>
      <p><b>🍳 Matériel :</b> ${esc(mat.join(', ') || '—')}</p>
      <p><b>⚠️ Allergies :</b> ${esc(al.join(', ') || 'aucune')}${p.autres ? ' · à éviter : ' + esc(p.autres) : ''}</p>
      <div class="actions"><button class="btn" id="bEdit">✏️ Modifier</button><button class="btn secondary" id="bNew">✨ Nouveau menu</button></div>
    </div>
    <div class="card"><h3 style="margin-bottom:8px">📚 Catalogue de recettes</h3>
      <p class="small" style="margin:0">${catalogStats()}</p></div>
    ${notesCard()}
    ${archiveCard()}
    <div class="card"><h3 style="margin-bottom:8px">🔠 Taille du texte</h3>
      <div class="seg" style="margin:0">${[['normal', 'Normale'], ['grand', 'Grande'], ['tresgrand', 'Très grande']].map(([k, l]) => `<button data-fs="${k}" class="${(state.taille || 'normal') === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="card"><h3 style="margin-bottom:8px">💾 Sauvegarder mes données</h3>
      <p class="small muted" style="margin-top:0">Vos informations restent sur cet appareil. Faites une sauvegarde pour les retrouver sur un autre téléphone ou après un nettoyage du navigateur.</p>
      <div class="actions"><button class="btn secondary" id="bBackup">💾 Télécharger ma sauvegarde</button><label class="btn secondary" for="fRestore">📂 Restaurer une sauvegarde</label><input type="file" id="fRestore" accept=".json,application/json" hidden></div></div>
    <div class="card"><h3 style="margin-bottom:8px">❓ Aide</h3><p class="small muted" style="margin-top:0">Revoir les explications de départ sur l'écran Menu.</p><button class="btn secondary" id="bHelp">Revoir l'aide</button></div>
    <div class="card"><h3 style="margin-bottom:8px">📲 Installer l'application</h3>
      ${installEvt ? '<button class="btn green" id="bInstall">Installer sur cet appareil</button>' : ''}
      <p class="small"><b>Sur Android (Chrome) :</b> menu ⋮ en haut à droite, puis « Ajouter à l'écran d'accueil » ou « Installer l'application ».</p>
      <p class="small"><b>Sur ordinateur (Chrome ou Edge) :</b> cliquez sur l'icône d'installation à droite de la barre d'adresse.</p>
      <p class="small muted" style="margin-bottom:0">Une fois installée, l'application fonctionne même sans connexion. Vos informations restent sur cet appareil.</p></div>
    <div class="card"><h3 style="margin-bottom:8px">Tout exporter</h3><p class="small muted" style="margin-top:0">Un seul document Word avec le menu, les 2 listes de courses et toutes les recettes.</p>
      <button class="btn secondary" id="bAll">📄 Document Word complet</button></div>
    <div class="card"><h3 style="margin-bottom:8px">Effacer mes données</h3><p class="small muted" style="margin-top:0">Supprime vos informations et vos menus de cet appareil.</p>
      <button class="btn ghost" id="bReset">Tout effacer</button></div>
    <p class="small muted" style="text-align:center">Les recettes sont adaptées aux allergies cochées, mais vérifiez toujours les étiquettes des produits achetés.</p>`;
  $('#bEdit').onclick = () => startWizard(true);
  $('#bNew').onclick = () => openNewPlan(false);
  $('#bAll').onclick = () => download(docTout(), 'Menu_complet');
  $('#bHelp').onclick = () => { state.helpSeen = false; state.tab = 'menu'; save(); render(); window.scrollTo(0, 0); };
  bindProfilExtras(main);
  main.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { state.taille = b.dataset.fs; save(); applyTaille(); render(); });
  $('#bBackup').onclick = () => {
    const blob = new Blob([JSON.stringify({ app: 'lrdnf', version: 1, date: new Date().toISOString(), data: state })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sauvegarde-recettes-famille-' + toISO(new Date()) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); toast('Sauvegarde téléchargée. Gardez ce fichier en lieu sûr.');
  };
  $('#fRestore').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(txt => {
      const o = JSON.parse(txt);
      if (!o || o.app !== 'lrdnf' || !o.data || !o.data.profile) throw new Error('format');
      if (!confirm('Remplacer les données de cet appareil par cette sauvegarde ?')) return;
      state = Object.assign({ tab: 'menu', course: 1, checks: {} }, o.data); state.tab = 'menu';
      save(); applyTaille(); registerMesRecettes(); render(); toast('Sauvegarde restaurée.');
    }).catch(() => toast('Ce fichier n\'est pas une sauvegarde de l\'application.'));
  };
  if ($('#bInstall')) $('#bInstall').onclick = doInstall;
  $('#bReset').onclick = () => { if (confirm('Effacer toutes vos informations et vos menus ?')) { localStorage.removeItem(KEY); state = load(); wiz = null; render(); } };
}

/* ======================= Word ======================= */
const EXPORTS = [
  ['menu', '📅 Le menu des 15 jours', 'Tient sur une page'],
  ['c1', '🛒 Courses n° 1', 'Jours 1 à 7'],
  ['c2', '🛒 Courses n° 2', 'Jours 8 à 15'],
  ['recettes', '📖 Toutes les recettes', 'Avec difficulté et rôle des enfants'],
  ['tout', '📚 Tout en un seul document', 'Menu, courses et recettes']
];
function exportWord(w) {
  if (w === 'menu') download(docMenu(), 'Menu');
  if (w === 'c1' || w === 'c2') download(docCourses([+w[1]]), 'Courses_' + w[1]);
  if (w === 'recettes') download(docRecettes(), 'Recettes');
  if (w === 'tout') download(docTout(), 'Menu_complet');
}
function exportPrint(w) {
  if (w === 'c1' || w === 'c2') printDoc('courses', +w[1]); else printDoc(w);
}
function chooseWord() {
  modal('Imprimer ou télécharger en Word', `<p class="small muted" style="margin-top:-6px">Choisissez le document, puis 🖨️ pour l'imprimer ou 📄 pour l'ouvrir dans Word.</p>
    ${EXPORTS.map(([k, l, sub]) => `<div class="exprow"><div><b>${l}</b><br><span class="small muted">${sub}</span></div><div class="exbtns"><button class="btn small secondary" data-p="${k}" aria-label="Imprimer : ${esc(l)}">🖨️</button><button class="btn small secondary" data-w="${k}" aria-label="Word : ${esc(l)}">📄</button></div></div>`).join('')}`,
  (root, close) => {
    root.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { exportWord(b.dataset.w); close(); });
    root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { close(); exportPrint(b.dataset.p); });
  });
}

function mealText(i, s) {
  const m = state.plan.days[i][s];
  if (m.kind === 'out') return { main: 'Hors de la maison', sub: '' };
  if (m.kind === 'restes') {
    const src = restesSources(i, s);
    return { main: 'Restes : ' + src.map(x => x.r.n).join(' + '), sub: 'du ' + src.map(x => slotLabel(state.plan, x.i, x.s)).join(', ') };
  }
  const r = RECETTES_BY_ID[m.id];
  if (!r) return { main: 'Recette supprimée', sub: '' };
  return { main: r.n, sub: PROT[r.p][0] + ' · ' + (r.prep + r.cuis) + ' min' };
}

function periodText() {
  const s = parseISO(state.plan.start), e = addDays(s, 14);
  return `du ${dateLongue(s).toLowerCase()} au ${dateLongue(e).toLowerCase()} ${e.getFullYear()}`;
}

function docMenuBody() {
  const D = Docx;
  const rows = [['Jour', 'Midi', 'Soir']];
  state.plan.days.forEach((d, i) => {
    const cell = s => { const t = mealText(i, s); return { lines: [[[t.main, { bold: true, size: 9 }]], ...(t.sub ? [[[t.sub, { color: '6F665D', size: 7.5 }]]] : [])] }; };
    rows.push([[[dateLongue(parseISO(d.date)), { bold: true, size: 9 }]], cell('l'), cell('d')]);
  });
  const bal = balance(state.plan);
  return D.title('Notre menu de 15 jours') +
    D.p([['Les recettes dans notre famille · ', { color: '6F665D' }], [periodText(), { color: '6F665D' }]]) +
    D.p(`${householdSize(state.profile)} personnes · équilibre : ${bal.viande} viande, ${bal.poisson} poisson, ${bal.oeuf} œufs, ${bal.vege} végétarien. Chaque plat associe légumes et féculent ; le midi, restes de la veille ou plat prêt en 15 minutes ; le dimanche soir, restes du week-end.`, { run: { size: 9 } }) +
    D.table(rows, [2100, 3900, 3900], { header: true, zebra: true, compact: true });
}
function docMenu() { return Docx.build(docMenuBody()); }

function docCoursesBody(courses) {
  const D = Docx;
  let x = '';
  courses.forEach((c, n) => {
    if (n) x += D.pageBreak();
    const list = listFor(c);
    x += D.title('Liste de courses') + D.p([[courseTitle(c), { bold: true }]]) +
      D.p(`Pour ${householdSize(state.profile)} personnes, restes prévus compris.`, { run: { color: '6F665D' } });
    x += D.p('Colonnes « En stock » et « À acheter » : remplissez-les à la main, ou saisissez votre stock dans l\'application pour qu\'elle calcule ce qu\'il reste à acheter.', { run: { size: 9, italic: true, color: '6F665D' } });
    for (const [cat, label] of RAYONS) {
      if (!list[cat].length) continue;
      x += D.h2(label) + D.table([['', 'Produit', 'Besoin', 'En stock', 'À acheter'], ...list[cat].map(it => [toBuy(c, it) === 0 ? '☑' : '☐', capital(it.name), itemQty(it), stockTxt(c, it), buyTxt(c, it)])], [450, 4300, 1700, 1700, 1750], { header: true });
    }
    const lib = libresFor(c);
    if (lib.length) x += D.h2('Mes ajouts') + D.table(lib.map(l => ['☐', capital(l.name), '']), [600, 6300, 3000]);
  });
  return x;
}
function docCourses(courses) { return Docx.build(docCoursesBody(courses)); }

function docRecipe(r, portions, when, n) {
  const D = Docx;
  const { list, notes } = adaptedIngredients(r, state.profile, portions);
  const fam = familleTexte(r, state.profile);
  const mode = modeOf(r);
  const meta = r.t === 'dessert' && r.af
    ? ` · pour ${portions} portions · préparation ${r.prep} min · air fryer ${r.af[0]} °C, ${r.af[1]} min (au four : ${r.four[0]} °C, environ ${r.four[1]} min)`
    : ` · pour ${portions} portions · préparation ${r.prep} min${r.cuis ? ' · cuisson ' + r.cuis + ' min' : ''} · légumes : ${r.leg} · féculent : ${r.fec}`;
  return D.h1(n ? `${n}. ${r.n}` : r.n) +
    D.p([[when, { bold: true }], meta], { run: { color: '6F665D' } }) +
    D.h2('Ingrédients') +
    D.table(list.map(it => [capital(it.name), it.unit === 'pincee' ? '' : fmtQty(it.qty, it.unit, it.int, 'recette')]), [6900, 3000]) +
    (notes.length ? D.p('Adapté à vos allergies : ' + notes.join(' ; '), { run: { italic: true, size: 10 } }) : '') +
    D.p([[fam.diff, { bold: true }]]) + D.p(fam.enf, { run: { size: 10 } }) + (fam.adulte ? D.p(fam.adulte, { run: { size: 10, color: '6F665D' } }) : '') +
    D.h2('Étapes' + (mode !== 'classique' ? ' (version ' + MODE_LABEL[mode] + ')' : '')) +
    stepBlocks(r, mode).map(b => (b.title ? D.p([[b.title, { bold: true }]]) : '') + b.steps.map((e, k) => D.p([[`${k + 1}.  `, { bold: true, color: 'B5502B' }], scaleText(e, portions)], { indent: 300 })).join('')).join('') +
    (modeNote(r, mode) ? D.p(modeNote(r, mode), { run: { italic: true, size: 9 } }) : '') +
    (r.k ? D.p([[r.t === 'dessert' ? 'Astuce : ' : 'Astuce enfants : ', { bold: true }], r.k]) : '');
}
function docRecettesBody() {
  const D = Docx;
  let x = D.title('Nos recettes pas à pas') + D.p(periodText(), { run: { color: '6F665D' } });
  const pr = planRecipes();
  pr.forEach(({ i, s, r }, n) => {
    const { portions } = portionsFor(state.plan, state.profile, i, s);
    x += docRecipe(r, portions, dateLongue(parseISO(state.plan.days[i].date)) + (s === 'l' ? ', midi' : ', soir'), n + 1);
  });
  (state.extras || []).forEach((e, k) => { x += docRecipe(RECETTES_BY_ID[e.id], e.portions, 'Dessert ajouté', pr.length + k + 1); });
  return x;
}
function docRecettes() { return Docx.build(docRecettesBody()); }
function docTout() { return Docx.build(docMenuBody() + Docx.pageBreak() + docCoursesBody([1, 2]) + Docx.pageBreak() + docRecettesBody()); }

function download(blob, base) {
  const name = `${base}_${state.plan.start.split('-').reverse().join('-')}.docx`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('Document Word téléchargé : ' + name);
}

/* ======================= Impression ======================= */
function printHTML(html) {
  $('#print').innerHTML = html;
  window.print();
}
function recipePrintHTML(r, portions, when, n) {
  const { list, notes } = adaptedIngredients(r, state.profile, portions);
  const mode = modeOf(r), fam = familleTexte(r, state.profile);
  const meta = r.t === 'dessert' && r.af
    ? `${portions} portions · préparation ${r.prep} min · air fryer ${r.af[0]} °C, ${r.af[1]} min (au four : ${r.four[0]} °C, environ ${r.four[1]} min)`
    : `${portions} portions · préparation ${r.prep} min${r.cuis ? ' · cuisson ' + r.cuis + ' min' : ''}`;
  return `<div class="recipe"><h2>${n ? n + '. ' : ''}${esc(r.n)}</h2><p class="muted">${when ? esc(when) + ' · ' : ''}${esc(meta)}</p>
    <table class="ing">${list.map(it => `<tr><td>☐ ${esc(capital(it.name))}</td><td style="text-align:right;white-space:nowrap">${it.unit === 'pincee' ? '' : esc(fmtQty(it.qty, it.unit, it.int, 'recette'))}</td></tr>`).join('')}</table>
    ${notes.length ? `<p class="muted"><i>Adapté à vos allergies : ${esc(notes.join(' ; '))}</i></p>` : ''}
    <p class="fam"><b>${esc(fam.diff)}</b><br>${esc(fam.enf)}${fam.adulte ? '<br><span class="muted">' + esc(fam.adulte) + '</span>' : ''}</p>
    ${mode !== 'classique' ? `<p><b>Version ${esc(MODE_LABEL[mode])}</b>${modeNote(r, mode) ? ' <span class="muted">— ' + esc(modeNote(r, mode)) + '</span>' : ''}</p>` : ''}
    ${stepBlocks(r, mode).map(b => `${b.title ? `<p><b>${esc(b.title)}</b></p>` : ''}<ol>${b.steps.map(e => `<li>${esc(scaleText(e, portions))}</li>`).join('')}</ol>`).join('')}
    ${r.k ? `<p><b>${r.t === 'dessert' ? 'Astuce' : 'Astuce enfants'} :</b> ${esc(r.k)}</p>` : ''}</div>`;
}
function printMenuHTML() {
  return `<div class="menu1p"><h1>Notre menu de 15 jours</h1><p class="muted">${esc(periodText())} · ${householdSize(state.profile)} personnes</p>
    <table><tr><th style="width:20%">Jour</th><th>Midi</th><th>Soir</th></tr>${state.plan.days.map((d, i) => `<tr><td><b>${esc(dateLongue(parseISO(d.date)))}</b></td>${['l', 'd'].map(s => { const t = mealText(i, s); return `<td><b>${esc(t.main)}</b>${t.sub ? `<br><span class="muted">${esc(t.sub)}</span>` : ''}</td>`; }).join('')}</tr>`).join('')}</table>
    <p class="muted">Chaque plat associe légumes et féculent. Le midi : restes de la veille ou plat prêt en 15 minutes. Dimanche soir : restes du week-end.</p></div>`;
}
function printCoursesHTML(c) {
  const list = listFor(c), lib = libresFor(c);
  return `<div class="courses-p"><h1>Liste de courses</h1><p><b>${esc(courseTitle(c))}</b> · ${householdSize(state.profile)} personnes, restes compris</p>
    <p class="muted">Remplissez « En stock » avec ce que vous avez déjà ; « À acheter » = Besoin − En stock.${hasStock(c) ? ' Les valeurs déjà saisies dans l\'application sont imprimées.' : ''}</p>
    ${RAYONS.map(([cat, label]) => list[cat].length ? `<section><h2>${label}</h2><table><tr><th style="width:14pt"></th><th>Produit</th><th class="n">Besoin</th><th class="n">En stock</th><th class="n">À acheter</th></tr>${list[cat].map(it => `<tr><td>${toBuy(c, it) === 0 ? '☑' : '☐'}</td><td>${esc(capital(it.name))}</td><td class="n"><b>${esc(itemQty(it))}</b></td><td class="n">${esc(stockTxt(c, it))}</td><td class="n"><b>${esc(buyTxt(c, it))}</b></td></tr>`).join('')}</table></section>` : '').join('')}
    ${lib.length ? `<section><h2>Mes ajouts</h2><table>${lib.map(l => `<tr><td style="width:14pt">☐</td><td>${esc(capital(l.name))}</td></tr>`).join('')}</table></section>` : ''}</div>`;
}
function printRecettesHTML() {
  const pr = planRecipes();
  return `<h1>Nos recettes pas à pas</h1><p class="muted">${esc(periodText())}</p>` + pr.map(({ i, s, r }, n) => {
    const { portions } = portionsFor(state.plan, state.profile, i, s);
    return recipePrintHTML(r, portions, dateLongue(parseISO(state.plan.days[i].date)) + (s === 'l' ? ', midi' : ', soir'), n + 1);
  }).join('') + (state.extras || []).map((e, k) => recipePrintHTML(RECETTES_BY_ID[e.id], e.portions, 'Dessert ajouté', pr.length + k + 1)).join('');
}
function printDoc(what, course) {
  let html = '';
  if (what === 'menu') html = printMenuHTML();
  else if (what === 'courses') {
    const c = course !== undefined ? course : (state.course === undefined ? 1 : state.course);
    html = printCoursesHTML(c);
  } else if (what === 'recettes') html = printRecettesHTML();
  else if (what === 'tout') html = printMenuHTML() + '<div class="pb"></div>' + printCoursesHTML(1) + '<div class="pb"></div>' + printCoursesHTML(2) + '<div class="pb"></div>' + printRecettesHTML();
  printHTML(html);
}

/* ======================= Installation (PWA) ======================= */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (state.profile && !wiz) render(); });
async function doInstall() {
  if (!installEvt) return;
  installEvt.prompt();
  await installEvt.userChoice;
  installEvt = null; render();
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

function applyTaille() { document.documentElement.dataset.taille = state.taille || 'normal'; }
applyTaille();
registerMesRecettes();
render();

/* LES RECETTES DANS NOTRE FAMILLE — moteur de recherche : 1 à 3 ingrédients + temps disponible */
'use strict';

/* Mots courants → ce qu'on cherche dans les ingrédients (textes normalisés, au singulier) */
const SYNONYMES = {
  'poulet': ['poulet'], 'volaille': ['poulet', 'dinde', 'volaille'], 'dinde': ['dinde'], 'bœuf': ['bœuf'], 'viande hachée': ['haché'], 'steak haché': ['haché'],
  'porc': ['porc', 'jambon'], 'jambon': ['jambon'], 'saucisses': ['saucisse'], 'viande': ['poulet', 'dinde', 'bœuf', 'porc', 'jambon', 'saucisse'],
  'poisson': ['cabillaud', 'colin', 'saumon', 'truite', 'thon'], 'saumon': ['saumon'], 'thon': ['thon'], 'cabillaud': ['cabillaud', 'colin'], 'colin': ['cabillaud', 'colin'], 'truite': ['truite'], 'crevettes': ['crevette'],
  'œufs': ['œuf'], 'fromage': ['emmental', 'mozzarella', 'parmesan', 'feta', 'ricotta', 'fromage'], 'gruyère': ['emmental'], 'crème': ['crème'], 'lait': ['lait'], 'yaourt': ['yaourt'],
  'pâtes': ['pâtes (', 'pâtes sans', 'spaghetti', 'tagliatelles', 'lasagne', 'nouilles', 'vermicelles', 'gnocchis'],
  'pommes de terre': ['pomme de terre', 'grenaille', 'frites'], 'patates': ['pomme de terre', 'grenaille', 'frites'],
  'riz': ['riz'], 'semoule': ['semoule'], 'quinoa': ['quinoa'], 'boulgour': ['boulgour'], 'lentilles': ['lentilles'], 'pois chiches': ['pois chiches'], 'haricots rouges': ['haricots rouges'], 'pain': ['pain', 'baguette', 'brioche'],
  'tomates': ['tomate', 'coulis'], 'courge': ['potiron', 'butternut', 'courge'], 'citrouille': ['potiron'],
  'chocolat': ['chocolat', 'cacao'], 'fruits rouges': ['fruits rouges', 'framboises', 'myrtilles', 'fraises'],
  'pommes': ['pomme'], 'coco': ['coco'], 'avoine': ['avoine'], 'amande': ['amande']
};
function sing(t) { return norm(t).split(/\s+/).map(w => (w.length > 3 ? w.replace(/[sx]$/, '') : w)).join(' '); }

/* Les synonymes sont normalisés une fois (minuscules, sans accents, au singulier) */
let SYN_N = null;
function needlesFor(term) {
  if (!SYN_N) { SYN_N = {}; for (const [k, v] of Object.entries(SYNONYMES)) SYN_N[sing(k)] = v.map(sing); }
  const t = sing(term);
  return SYN_N[t] || [t];
}
/* Texte cherchable d'une recette : ingrédients adaptés + nom */
const SEARCH_CACHE = new Map();
function searchTexts(r) {
  const key = r.id + '|' + (state.profile.allergies || []).join(',');
  if (SEARCH_CACHE.has(key)) return SEARCH_CACHE.get(key);
  const texts = [...adaptedIngredients(r, state.profile, 6).list.map(it => sing(it.name)), sing(r.n)];
  SEARCH_CACHE.set(key, texts);
  return texts;
}
function hasTerm(r, term) {
  const needles = needlesFor(term);
  return searchTexts(r).some(txt => needles.some(n => {
    const t = n === 'pomme' ? txt.replace(/pomme de terre/g, '') : txt;   // « pomme » ne trouve pas les pommes de terre
    return t.includes(n);
  }));
}

let searchState = { mode: 'plats', terms: ['', '', ''], time: 30, season: true, cat: 'Tous', page: 0, app: 'tous', kids: false, easy: false };
const TIMES = [[15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 h'], [0, 'Peu importe']];

function suggestionsList() {
  const set = new Set(Object.keys(SYNONYMES));
  for (const name of Object.keys(ING)) { const n = name.replace(/\s*\(.*\)/, ''); if (ING[name][0] !== 'pl' || /chocolat|cacao|miel|cannelle/.test(n)) set.add(n); }
  return [...set].sort((a, b) => a.localeCompare(b, 'fr'));
}

function renderChercher(main) {
  const st = searchState, isD = st.mode === 'desserts';
  const apps = ['cookeo', 'thermomix', 'airfryer'].filter(a => state.profile.materiel.includes(a));
  if (!apps.includes(st.app)) st.app = 'tous';
  const cats = ['Tous', 'Fruits rôtis', 'Crumbles', 'Muffins', 'Gâteaux', 'Biscuits', 'Feuilletés', 'Gourmandises', ...(RECETTES.some(r => r.cat === 'Mes desserts') ? ['Mes desserts'] : [])];
  main.innerHTML = `
    <div class="section-title"><div><h2>Chercher une recette</h2><div class="muted small">Donnez 1 à 3 ingrédients et le temps dont vous disposez.</div></div></div>
    <div class="seg"><button data-sm="plats" class="${!isD ? 'on' : ''}">🍽️ Plats</button><button data-sm="desserts" class="${isD ? 'on' : ''}">🍰 Desserts air fryer</button></div>
    <div class="card">
      <div class="field"><span class="label">${isD ? 'Ingrédients que vous avez (facultatif)' : 'Vos ingrédients'}</span>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">
          ${st.terms.map((t, k) => `<input type="text" list="ingList" data-term="${k}" value="${esc(t)}" placeholder="${isD ? ['ex. pomme', 'ex. chocolat', 'ex. banane'][k] : ['ex. poulet', 'ex. courgette', 'ex. riz'][k]}" autocomplete="off" enterkeyhint="search">`).join('')}
        </div>
        <datalist id="ingList">${suggestionsList().map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
      <div class="field"><span class="label">Temps disponible</span>
        <div class="seg" style="margin:0">${TIMES.map(([v, l]) => `<button data-time="${v}" class="${st.time === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      ${!isD && apps.length ? `<div class="field"><span class="label">Avec mon appareil</span><div class="chips">${[['tous', 'Peu importe'], ...apps.map(a => [a, MODE_ICON[a] + ' ' + MODE_LABEL[a]])].map(([k, l]) => `<button data-app="${k}" class="${st.app === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>` : ''}
      ${isD ? `<div class="field"><span class="label">Catégorie</span><div class="actions">${cats.map(c => `<button class="btn small ${st.cat === c ? '' : 'secondary'}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>` : ''}
      <label class="check"><input type="checkbox" id="sKids" ${st.kids ? 'checked' : ''}> 👧 Idéal à faire avec les enfants</label>
      <label class="check"><input type="checkbox" id="sEasy" ${st.easy ? 'checked' : ''}> ●○○ Très facile uniquement</label>
      <label class="check"><input type="checkbox" id="sSeason" ${st.season ? 'checked' : ''}> 🌱 Produits de saison uniquement</label>
    </div>
    <div id="results"></div>`;
  main.querySelectorAll('[data-sm]').forEach(b => b.onclick = () => { st.mode = b.dataset.sm; st.terms = ['', '', '']; st.cat = 'Tous'; st.page = 0; if (st.mode === 'desserts' && st.time === 30) st.time = 0; renderChercher(main); });
  main.querySelectorAll('[data-time]').forEach(b => b.onclick = () => { st.time = +b.dataset.time; st.page = 0; renderChercher(main); });
  main.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { st.cat = b.dataset.cat; st.page = 0; renderChercher(main); });
  $('#sSeason').onchange = e => { st.season = e.target.checked; st.page = 0; renderResults(); };
  $('#sKids').onchange = e => { st.kids = e.target.checked; st.page = 0; renderResults(); };
  $('#sEasy').onchange = e => { st.easy = e.target.checked; st.page = 0; renderResults(); };
  main.querySelectorAll('[data-app]').forEach(b => b.onclick = () => { st.app = b.dataset.app; st.page = 0; renderChercher(main); });
  let timer;
  main.querySelectorAll('[data-term]').forEach(inp => {
    inp.oninput = () => { st.terms[+inp.dataset.term] = inp.value; st.page = 0; clearTimeout(timer); timer = setTimeout(renderResults, 250); };
    inp.onkeydown = e => { if (e.key === 'Enter') { inp.blur(); renderResults(); } };
  });
  renderResults();
}

function searchRecipes() {
  const st = searchState, isD = st.mode === 'desserts';
  const terms = st.terms.map(t => t.trim()).filter(t => t.length >= 2);
  const now = new Date(), hist = state.history || {};
  const res = [];
  for (const r of RECETTES) {
    if (isD ? r.t !== 'dessert' : r.t === 'dessert') continue;
    if (isD && st.cat !== 'Tous' && r.cat !== st.cat) continue;
    if (st.time && r.prep + r.cuis > st.time) continue;
    if (st.season && !inSeason(r, now)) continue;
    if (!isCompatible(r, state.profile) || noteOf(r.id) < 0) continue;
    if (!isD && st.app !== 'tous' && !(r.alt && r.alt[st.app])) continue;
    if (st.kids && avecEnfants(r, state.profile.enfants).niv < 3) continue;
    if (st.easy && difficulte(r).niv > 1) continue;
    const hits = terms.filter(t => hasTerm(r, t));
    if (terms.length && !hits.length) continue;
    res.push({ r, hits, fresh: !hist[r.id] });
  }
  const rnd = rng(Math.floor((now.getTime() / 864e5)) + terms.join('').length);   // ordre stable dans la journée
  res.forEach(x => { x.rand = rnd(); });
  res.sort((a, b) => (b.hits.length - a.hits.length) || (b.fresh - a.fresh) || (terms.length ? (a.r.prep + a.r.cuis) - (b.r.prep + b.r.cuis) : a.rand - b.rand));
  return { terms, res };
}

function renderResults() {
  const box = $('#results'); if (!box) return;
  const st = searchState, isD = st.mode === 'desserts';
  const { terms, res } = searchRecipes();
  if (!isD && !terms.length && st.app === 'tous' && !st.kids && !st.easy) {
    box.innerHTML = `<div class="notice">Tapez par exemple <b>poulet</b>, <b>courgette</b> ou <b>riz</b> : les recettes qui les utilisent s'affichent, adaptées à votre foyer.</div>`;
    return;
  }
  const PER = 12, shown = res.slice(0, (st.page + 1) * PER);
  const groupTitle = n => terms.length > 1 ? (n === terms.length ? `Avec vos ${terms.length} ingrédients` : `Avec ${n} de vos ingrédients sur ${terms.length}`) : '';
  let html = `<p class="small muted">${res.length ? `${res.length} recette${res.length > 1 ? 's' : ''} trouvée${res.length > 1 ? 's' : ''}${isD && !terms.length ? ' : voici nos suggestions' : ''}.` : 'Aucune recette ne correspond. Essayez avec moins d\'ingrédients, plus de temps, ou décochez « de saison ».'}</p>`;
  let last = -1;
  for (const x of shown) {
    if (terms.length > 1 && x.hits.length !== last) { last = x.hits.length; html += `<h3 style="font-size:15px;color:var(--green);margin:14px 0 8px">${groupTitle(last)}</h3>`; }
    const r = x.r;
    html += `<button class="alt" data-rid="${r.id}"><span class="t">${noteOf(r.id) > 0 ? '❤️ ' : ''}${esc(r.n)}<br><span class="small muted">${isD ? esc(r.cat) + (r.leg ? ' · ' + esc(r.leg) : '') : esc(r.leg + ' · ' + r.fec)}${x.fresh || isD ? '' : ' · déjà proposé'}</span></span>${isD ? '' : protPill(r.p)}${timePill(r)}${extraPills(r)}</button>`;
  }
  if (res.length > shown.length) html += `<button class="btn secondary block" id="sMore">Voir plus de recettes</button>`;
  box.innerHTML = html;
  box.querySelectorAll('[data-rid]').forEach(b => b.onclick = () => openFound(b.dataset.rid));
  if ($('#sMore')) $('#sMore').onclick = () => { st.page++; renderResults(); };
}

/* Fiche d'une recette trouvée */
function openFound(id) {
  const r = RECETTES_BY_ID[id], por = householdSize(state.profile);
  const isD = r.t === 'dessert';
  const actions = isD
    ? `<div class="actions" style="margin-top:14px"><button class="btn" data-addc="1">🛒 Ajouter aux courses 1</button><button class="btn secondary" data-addc="2">Ajouter aux courses 2</button></div>`
    : `<div class="actions" style="margin-top:14px"><button class="btn" id="fMenu">📅 Mettre au menu</button></div>`;
  modal(r.n, `<div data-free="${id}|${por}">${recipeFree(id, por)}</div>${actions}`, (root, close) => {
    bindSteps(root);
    const portionsNow = () => +root.querySelector('[data-free]').dataset.free.split('|')[1];
    root.querySelectorAll('[data-addc]').forEach(b => b.onclick = () => {
      state.extras = state.extras || [];
      state.extras.push({ id, portions: portionsNow(), course: +b.dataset.addc });
      save(); close(); toast(`Ajouté à la liste « courses ${b.dataset.addc} » et à l'onglet Recettes.`);
    });
    if (root.querySelector('#fMenu')) root.querySelector('#fMenu').onclick = () => { close(); chooseSlot(id); };
  });
}

/* Choisir le repas du menu à remplacer */
function chooseSlot(id) {
  const r = RECETTES_BY_ID[id], plan = state.plan;
  const prefer = r.t === 'midi' ? 'l' : 'd';
  const todayISO = toISO(new Date());
  const firstDay = Math.max(0, plan.days.findIndex(d => d.date >= todayISO));
  modal('Mettre au menu', `<p class="small muted" style="margin-top:-6px">${esc(r.n)}</p>
    <div class="field"><label for="slDay">Quel jour ?</label><select id="slDay" style="width:100%;min-height:48px;border:1.5px solid var(--line);border-radius:12px;padding:10px;background:#fff">${plan.days.map((d, i) => `<option value="${i}" ${i === firstDay ? 'selected' : ''}>${esc(dateLongue(parseISO(d.date)))} — ${esc(mealText(i, prefer).main)}</option>`).join('')}</select></div>
    <div class="seg"><button data-sl="l" class="${prefer === 'l' ? 'on' : ''}">Midi</button><button data-sl="d" class="${prefer === 'd' ? 'on' : ''}">Soir</button></div>
    <p class="small muted" id="slInfo"></p>
    <button class="btn block" id="slGo">Remplacer ce repas</button>`, (root, close) => {
    let slot = prefer;
    const info = () => { const i = +root.querySelector('#slDay').value; root.querySelector('#slInfo').textContent = 'Repas actuel : ' + mealText(i, slot).main; };
    root.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => { slot = b.dataset.sl; root.querySelectorAll('[data-sl]').forEach(x => x.classList.toggle('on', x === b)); info(); });
    root.querySelector('#slDay').onchange = info; info();
    const undo = snapshot();
    root.querySelector('#slGo').onclick = () => {
      const i = +root.querySelector('#slDay').value, m = plan.days[i][slot];
      if (m.kind === 'recipe' && m.id) { state.history = state.history || {}; state.history[m.id] = plan.start; }
      m.kind = 'recipe'; m.id = id; delete m.from;
      if (!m.t) m.t = slot === 'l' ? 'midi' : 'soir';
      save(); close(); state.tab = 'menu'; render(); toast('Recette mise au menu. La liste de courses est recalculée.', undo);
    };
  });
}

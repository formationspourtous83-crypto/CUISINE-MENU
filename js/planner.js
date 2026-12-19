/* LES RECETTES DANS NOTRE FAMILLE — moteur des menus, portions et liste de courses */
'use strict';

const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const BASE_PORTIONS = 6;

/* ---------- Dates (en local, sans fuseau) ---------- */
function parseISO(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function toISO(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function dateLongue(d) { return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()]; }
function nextMonday(from) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const delta = (8 - d.getDay()) % 7 || 7;
  return addDays(d, delta);
}

/* ---------- Normalisation de texte ---------- */
function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').trim(); }

/* ---------- Profil ---------- */
function householdSize(profile) { return Math.max(1, (profile.adultes || 0) + (profile.enfants || []).length); }
function exclusions(profile) {
  return (profile.autres || '').split(/[,;\n]/).map(norm).filter(t => t.length >= 3);
}

/* Remplacement d'un ingrédient selon les allergies. Renvoie {name, note} ; name = null si l'ingrédient est retiré ; undefined si impossible */
function resolveIngredient(name, allergies, depth = 0) {
  const def = ING[name];
  if (!def) return { name, note: '' };
  const als = def[1] ? def[1].split(' ') : [];
  for (const a of als) {
    if (!allergies.includes(a)) continue;
    if (!(a in def[2])) return undefined;              // aucun remplacement possible
    const sub = def[2][a];
    if (sub === '') return { name: null, note: name + ' : retiré (allergie)' };
    if (depth > 3) return undefined;
    const r = resolveIngredient(sub, allergies, depth + 1);
    if (r === undefined) return undefined;
    return { name: r.name, note: name + ' → ' + (r.name || 'retiré') };
  }
  return { name, note: '' };
}

/* La recette est-elle compatible avec le matériel, les allergies et les exclusions ? */
function isCompatible(recipe, profile) {
  const mat = profile.materiel || [];
  for (const group of recipe.eq) if (!group.some(x => mat.includes(x))) return false;
  const allergies = profile.allergies || [];
  for (const [name] of recipe.i) if (resolveIngredient(name, allergies) === undefined) return false;
  const ex = exclusions(profile);
  if (ex.length) {
    const words = [recipe.n, ...recipe.i.map(i => i[0])].map(norm).join(' | ');
    if (ex.some(t => words.includes(t))) return false;
  }
  return true;
}

/* Ingrédients adaptés aux allergies et mis à l'échelle */
function adaptedIngredients(recipe, profile, portions) {
  const allergies = profile.allergies || [];
  const f = portions / BASE_PORTIONS;
  const list = [], notes = [];
  for (const [name, qty, unit] of recipe.i) {
    const r = resolveIngredient(name, allergies);
    if (!r) continue;
    if (r.note) notes.push(r.note);
    if (!r.name) continue;
    const def = ING[r.name] || ['ep', '', {}, 0];
    list.push({ name: r.name, qty: qty * f, unit, cat: def[0], int: !!def[3] });
  }
  return { list, notes };
}

/* ---------- Formatage des quantités ---------- */
function fmtNum(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
function ceilTo(n, step) { return Math.ceil(n / step - 1e-9) * step; }
function fmtQty(qty, unit, isInt, mode) {
  // mode 'recette' : arrondi fin ; mode 'courses' : arrondi à l'achat
  if (unit === 'pincee') return '';
  if (unit === 'g' || unit === 'ml') {
    const big = unit === 'g' ? 'kg' : 'L';
    if (qty >= 1000) return fmtNum(ceilTo(qty, 50) / 1000) + ' ' + big;
    const step = mode === 'courses' ? (qty < 100 ? 10 : 50) : (qty < 100 ? 5 : 10);
    return ceilTo(qty, step) + ' ' + unit;
  }
  if (unit === 'cs' || unit === 'cc') {
    const v = Math.max(0.5, Math.round(qty * 2) / 2);
    return fmtNum(v) + (unit === 'cs' ? ' c. à soupe' : ' c. à café');
  }
  // pièces
  let v;
  if (mode === 'courses' || isInt) v = Math.max(1, Math.ceil(qty - 1e-9));
  else v = Math.max(0.5, Math.round(qty * 2) / 2);
  return v === 0.5 ? '½' : fmtNum(v);
}

/* Remplace {450 ml} ou {24} dans les étapes */
function scaleText(text, portions) {
  const f = portions / BASE_PORTIONS;
  return text.replace(/\{(\d+(?:\.\d+)?)\s*(ml|g)?\}/g, (_, n, u) => {
    const v = parseFloat(n) * f;
    if (!u) return String(Math.max(1, Math.round(v)));
    return fmtQty(v, u, false, 'recette');
  });
}

/* ---------- Génération du menu ---------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function inSeason(recipe, date) {
  if (!recipe.m) return true;
  return recipe.m.includes(date.getMonth() + 1);
}

/* Recettes nouvelles : ni dans le menu en cours, ni déjà cuisinées ou écartées (historique) */
function isNew(recipe, history, plan) {
  if (history && history[recipe.id]) return false;
  if (plan) for (const d of plan.days) for (const s of ['l', 'd']) if (d[s].kind === 'recipe' && d[s].id === recipe.id) return false;
  return true;
}

function weekdayLunchEaters(profile) {
  const v = profile.midiSemaine;
  return (v === undefined || v === null || v === '') ? householdSize(profile) : Number(v);
}

/* Structure des 15 jours : qui cuisine quoi, et quels repas sont des restes */
function buildStructure(startDate, profile) {
  const days = [];
  for (let i = 0; i < 15; i++) {
    const date = addDays(startDate, i);
    days.push({ date: toISO(date), l: null, d: null });
  }
  const eaters = weekdayLunchEaters(profile);
  for (let i = 0; i < 15; i++) {
    const dow = parseISO(days[i].date).getDay();
    // Soir
    if (dow === 0) {
      const from = [];
      if (i >= 2) from.push([i - 2, 'd']);
      if (i >= 1) from.push([i - 1, 'd']);
      from.push([i, 'l']);
      days[i].d = from.length >= 2 ? { kind: 'restes', from, restesFrom: from, t: 'soir' } : { kind: 'recipe', t: 'soir' };
    } else days[i].d = { kind: 'recipe', t: 'soir' };
    // Midi
    if (dow === 0) days[i].l = { kind: 'recipe', t: 'dim' };
    else if (dow === 6) days[i].l = { kind: 'recipe', t: 'midi' };
    else if (eaters === 0) days[i].l = { kind: 'out', t: 'midi' };
    else if ((dow === 2 || dow === 4) && i >= 1 && days[i - 1].d.kind === 'recipe') {
      const from = [[i - 1, 'd']];
      days[i].l = { kind: 'restes', from, restesFrom: from, t: 'midi' };
    } else days[i].l = { kind: 'recipe', t: 'midi' };
  }
  return days;
}

/* Jours de viande : un tous les 3 ou 4 jours, de préférence le dimanche */
function meatDays(days, rand) {
  const isSun = i => parseISO(days[i].date).getDay() === 0;
  const res = [];
  let cands = [0, 1, 2];
  while (true) {
    cands = cands.filter(i => i < days.length);
    if (!cands.length) break;
    const sun = cands.find(isSun);
    const pick = sun !== undefined ? sun : cands[Math.floor(rand() * cands.length)];
    res.push(pick);
    cands = [pick + 3, pick + 4];
  }
  return res;
}

function generatePlan(profile, startISO, seed, history) {
  history = history || {};
  seed = seed || Math.floor(Math.random() * 1e9);
  const rand = rng(seed);
  const start = parseISO(startISO);
  const days = buildStructure(start, profile);
  const meat = new Set(meatDays(days, rand));
  const bannis = new Set(profile.bannis || []), favoris = new Set(profile.favoris || []);
  const compatible = RECETTES.filter(r => isCompatible(r, profile) && !bannis.has(r.id));
  // Une recette préférée peut revenir 4 semaines après sa dernière apparition
  const ago = id => (parseISO(startISO) - parseISO(history[id])) / 864e5;
  const seen = id => history[id] && !(favoris.has(id) && ago(id) >= 28);
  const used = new Map();
  const usedFam = new Map();
  let lastFec = [];
  let fishThisWeek = 0, fattyThisWeek = 0;
  const nonMeatCycle = ['poisson', 'vege', 'oeuf', 'vege', 'poisson', 'vege'];
  let cyc = Math.floor(rand() * nonMeatCycle.length);

  function pick(t, wantP, date, avoidP) {
    const pool = compatible.filter(r => r.t === t);
    const okP = (r, p) => (p === 'nonviande' ? r.p !== 'viande' : r.p === p);
    const fresh = r => !used.has(r.id) && !seen(r.id);
    const season = r => inSeason(r, date);
    // Du plus exigeant au plus souple : nouveauté + saison + type de protéine d'abord
    const tiers = [
      r => fresh(r) && season(r) && okP(r, wantP),
      r => fresh(r) && season(r) && okP(r, wantP === 'viande' ? 'viande' : 'nonviande'),
      r => !used.has(r.id) && season(r) && okP(r, wantP === 'viande' ? 'viande' : 'nonviande'),
      r => !used.has(r.id) && okP(r, wantP === 'viande' ? 'viande' : 'nonviande'),
      () => true
    ];
    let cands = [];
    for (const f of tiers) { cands = pool.filter(f); if (cands.length) break; }
    if (!cands.length) return null;
    let best = null, bestScore = -1e9;
    for (const r of cands) {
      let s = rand();
      if (used.has(r.id)) s -= 3 * used.get(r.id);
      if (seen(r.id)) s -= 2 + 3 / (1 + Math.max(0, parseISO(startISO) - parseISO(history[r.id])) / 864e5 / 30);   // plus c'est récent, plus on évite
      if (usedFam.has(r.fam)) s -= 1.2 * usedFam.get(r.fam);
      const fec = r.fec.split(',')[0].trim();
      if (lastFec.includes(fec)) s -= 0.7;
      if (!inSeason(r, date)) s -= 1.5;
      if (t === 'soir' && r.prep + r.cuis > 35) s -= 0.5;   // les soirs, on privilégie le plus rapide
      if (avoidP && r.p === avoidP) s -= 0.8;
      if (r.p === 'poisson' && r.gras && fattyThisWeek === 0) s += 0.4;
      if (r.p === 'poisson' && fishThisWeek >= 2) s -= 0.6;
      if (s > bestScore) { bestScore = s; best = r; }
    }
    used.set(best.id, (used.get(best.id) || 0) + 1);
    usedFam.set(best.fam, (usedFam.get(best.fam) || 0) + 1);
    lastFec = [best.fec.split(',')[0].trim(), ...lastFec].slice(0, 2);
    if (best.p === 'poisson') { fishThisWeek++; if (best.gras) fattyThisWeek++; }
    return best.id;
  }

  for (let i = 0; i < days.length; i++) {
    if (i % 7 === 0) { fishThisWeek = 0; fattyThisWeek = 0; }
    const date = parseISO(days[i].date);
    const dow = date.getDay();
    const isMeat = meat.has(i);
    // Repas qui porte la viande ce jour-là
    const meatSlot = isMeat ? (dow === 0 || days[i].d.kind !== 'recipe' ? 'l' : 'd') : null;
    // Midi d'abord (ordre chronologique)
    const L = days[i].l;
    let lunchP = null;
    if (L.kind === 'recipe') {
      const want = meatSlot === 'l' ? 'viande' : 'nonviande';
      L.id = pick(L.t, want, date, null);
      lunchP = L.id ? RECETTES_BY_ID[L.id].p : null;
      if (L.t === 'midi' && !L.id) L.kind = 'out';
    }
    const D = days[i].d;
    if (D.kind === 'recipe') {
      let want;
      if (meatSlot === 'd') want = 'viande';
      else { want = nonMeatCycle[cyc % nonMeatCycle.length]; cyc++; }
      D.id = pick('soir', want, date, lunchP);
    }
  }
  return { start: startISO, seed, created: Date.now(), days };
}

/* ---------- Portions ---------- */
function slotLabel(plan, i, s) {
  const d = parseISO(plan.days[i].date);
  return JOURS[d.getDay()].toLowerCase() + (s === 'l' ? ' midi' : ' soir');
}

function basePortions(plan, profile, i, s) {
  const dow = parseISO(plan.days[i].date).getDay();
  if (s === 'l' && dow >= 1 && dow <= 5) return weekdayLunchEaters(profile);
  return householdSize(profile);
}

/* Portions à cuisiner pour un repas = mangeurs du repas + restes prévus pour d'autres repas */
function portionsFor(plan, profile, i, s) {
  let p = basePortions(plan, profile, i, s);
  const extras = [];
  plan.days.forEach((day, j) => {
    for (const s2 of ['l', 'd']) {
      const m = day[s2];
      if (m.kind !== 'restes') continue;
      const src = m.from.filter(([a, b]) => plan.days[a] && plan.days[a][b].kind === 'recipe');
      if (!src.some(([a, b]) => a === i && b === s)) continue;
      const need = basePortions(plan, profile, j, s2);
      const share = Math.ceil(need / src.length);
      p += share;
      extras.push({ i: j, s: s2, n: share });
    }
  });
  return { portions: Math.max(1, p), extras };
}

/* ---------- Liste de courses ---------- */
function shoppingList(plan, profile, fromDay, toDay) {
  const agg = new Map();
  for (let i = fromDay; i <= toDay && i < plan.days.length; i++) {
    for (const s of ['l', 'd']) {
      const m = plan.days[i][s];
      if (m.kind !== 'recipe' || !m.id) continue;
      const r = RECETTES_BY_ID[m.id];
      const { portions } = portionsFor(plan, profile, i, s);
      const { list } = adaptedIngredients(r, profile, portions);
      for (const it of list) {
        const key = it.name + '|' + it.unit;
        const cur = agg.get(key) || { name: it.name, unit: it.unit, qty: 0, cat: it.cat, int: it.int, usedIn: [] };
        cur.qty += it.qty;
        cur.usedIn.push(r.n);
        agg.set(key, cur);
      }
    }
  }
  const byCat = {};
  for (const [cat] of RAYONS) byCat[cat] = [];
  for (const it of agg.values()) (byCat[it.cat] || byCat.ep).push(it);
  for (const cat in byCat) byCat[cat].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  return byCat;
}

/* ---------- Bilan d'équilibre ---------- */
function balance(plan) {
  const c = { viande: 0, poisson: 0, oeuf: 0, vege: 0, gras: 0 };
  plan.days.forEach(day => ['l', 'd'].forEach(s => {
    const m = day[s];
    if (m.kind === 'recipe' && m.id) { const r = RECETTES_BY_ID[m.id]; c[r.p]++; if (r.gras) c.gras++; }
  }));
  return c;
}

if (typeof module !== 'undefined') {
  module.exports = { inSeason, isNew, generatePlan, portionsFor, shoppingList, adaptedIngredients, isCompatible, fmtQty, scaleText, balance, parseISO, toISO, addDays, nextMonday, dateLongue, householdSize, slotLabel };
}

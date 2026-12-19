/* LES RECETTES DANS NOTRE FAMILLE — difficulté des recettes et place des enfants en cuisine.
   Calculé à partir des étapes : nombre d'étapes, temps total, gestes techniques. */

const GESTES_TECHNIQUES = [
  [/béchamel|roux/, 1.5], [/pâte (brisée|feuilletée)|étalez la pâte|roulez la pâte/, 1], [/rôti|découpez la viande|tranchez le rôti/, 1],
  [/blancs en neige|caramel/, 2], [/boulettes|façonnez|formez/, 1], [/purée/, 0.5], [/gratinez|gratiner/, 0.3],
  [/frire|friture/, 1.5], [/démoulez|démouler/, 0.5], [/mi-cuisson|retournez/, 0.3]
];

const _diffCache = {};
function difficulte(r) {
  if (_diffCache[r.id]) return _diffCache[r.id];
  const txt = norm(r.e.join(' '));
  let score = r.e.length * 0.9 + (r.prep + r.cuis) / 20 + (r.prep >= 20 ? 1 : 0);
  for (const [re, w] of GESTES_TECHNIQUES) if (re.test(txt) || re.test(r.e.join(' ').toLowerCase())) score += w;
  const niv = score < 5.8 ? 1 : score < 8.6 ? 2 : 3;
  const res = { niv, label: ['', 'Très facile', 'Facile', 'Demande un peu de technique'][niv], dots: '●'.repeat(niv) + '○'.repeat(3 - niv) };
  return (_diffCache[r.id] = res);
}

/* Tâches confiables aux enfants : [motif dans les étapes ou les ingrédients, âge minimum, texte] */
const TACHES_ENFANTS = [
  [/lavez|salade verte|rincez/, 4, 'Laver les fruits et légumes, essorer la salade'],
  [/(?<![a-zàâäéèêëîïôöùûüç])(œ|oe)ufs?/, 6, 'Casser les œufs dans un bol'],
  [/mélangez|fouettez|remuez|incorporez/, 4, 'Mélanger, fouetter (hors du feu)'],
  [/pesez|farine|sucre|levure|cuillère/, 6, 'Peser et verser les ingrédients'],
  [/parsemez|saupoudrez|couvrez d'emmental|emmental râpé|garnissez|répartissez/, 4, 'Parsemer et garnir (fromage, sucre, fruits…)'],
  [/roulez|wrap|tortilla|pita|croque|tartine/, 5, 'Garnir et rouler les wraps ou tartines'],
  [/boulettes|façonnez|formez|boules/, 5, 'Façonner les boulettes ou les boules de pâte'],
  [/moule|caissette|empreinte/, 5, 'Remplir les moules ou les caissettes'],
  [/épluchez|économe/, 8, "Éplucher à l'économe (assis, avec un adulte)"],
  [/râpez/, 8, 'Râper à la main (râpe posée sur une assiette)'],
  [/coupez|émincez|tranchez|en dés|en rondelles/, 10, 'Couper les légumes tendres avec un couteau à bout rond'],
  [/pressez|citron/, 6, 'Presser le citron'],
  [/servez|dressez/, 4, 'Dresser les assiettes et mettre la table']
];
const GESTES_ADULTE = [
  [/four|préchauffez/, 'du four'], [/air fryer/, "de l'air fryer"], [/poêle|sauteuse|faites (revenir|dorer|sauter)/, 'de la poêle'],
  [/bouillante|ébullition|égouttez/, "de l'eau bouillante"], [/mixez|mixeur/, 'du mixeur'], [/cookeo|pression/, 'du Cookeo'], [/thermomix|vitesse \d/, 'du Thermomix'],
  [/huile chaude|friture/, "de l'huile chaude"]
];

function avecEnfants(r, ages) {
  ages = (ages && ages.length) ? ages : [7, 10];
  const maxAge = Math.max(...ages), minAge = Math.min(...ages);
  const txt = (r.e.join(' ') + ' ' + r.i.map(i => i[0]).join(' ')).toLowerCase();
  const taches = [];
  for (const [re, age, label] of TACHES_ENFANTS) {
    if (!re.test(txt) || age > maxAge) continue;
    taches.push({ label, age, qui: age <= minAge ? 'tous' : ages.filter(a => a >= age) });
  }
  const adulte = [];
  for (const [re, label] of GESTES_ADULTE) if (re.test(txt) && !adulte.includes(label)) adulte.push(label);
  const n = taches.filter(t => !/Dresser/.test(t.label)).length;
  const niv = n >= 5 || (r.t === 'dessert' && n >= 2) || (n >= 4 && adulte.length <= 1) ? 3 : n >= 2 ? 2 : 1;
  return {
    niv, taches, adulte,
    label: ['', 'Plutôt pour un adulte', 'Possible avec les enfants', 'Idéal à faire avec les enfants'][niv],
    icon: ['', '🧑‍🍳', '👍', '👧👦']
  };
}

function enfantsQui(t, ages) {
  if (t.qui === 'tous') return ages.length > 1 ? (ages.length === 2 ? 'les 2 enfants' : 'tous les enfants') : ages[0] + ' ans';
  return t.qui.length > 1 ? 'les enfants de ' + listeFr(t.qui.map(String)) + ' ans' : "l'enfant de " + t.qui[0] + ' ans';
}

/* Bloc HTML affiché juste après la liste des ingrédients */
function blocFamilleHTML(r, profile) {
  const d = difficulte(r), ages = (profile.enfants && profile.enfants.length) ? profile.enfants : [7, 10];
  const k = avecEnfants(r, ages);
  return `<div class="famille">
    <div class="fam-row"><span class="fam-k">Difficulté</span><span class="dots d${d.niv}" aria-hidden="true">${d.dots}</span><b>${esc(d.label)}</b></div>
    <div class="fam-row"><span class="fam-k">Avec les enfants</span><b>${k.icon[k.niv]} ${esc(k.label)}</b></div>
    ${k.taches.length ? `<ul class="fam-list">${k.taches.map(t => `<li>${esc(t.label)} <span class="muted small">(${esc(enfantsQui(t, ages))})</span></li>`).join('')}</ul>` : ''}
    ${k.adulte.length ? `<p class="small muted" style="margin:6px 0 0">🧑 L'adulte s'occupe ${esc(listeFr(k.adulte))}.</p>` : ''}
  </div>`;
}

/* Version texte pour l'impression et Word */
function familleTexte(r, profile) {
  const d = difficulte(r), ages = (profile.enfants && profile.enfants.length) ? profile.enfants : [7, 10];
  const k = avecEnfants(r, ages);
  return {
    diff: `Difficulté : ${d.dots} ${d.label}`,
    enf: `Avec les enfants : ${k.label}` + (k.taches.length ? ' — ' + k.taches.map(t => `${t.label.charAt(0).toLowerCase() + t.label.slice(1)} (${enfantsQui(t, ages)})`).join(' ; ') : ''),
    adulte: k.adulte.length ? `L'adulte s'occupe ${listeFr(k.adulte)}.` : ''
  };
}

function listeFr(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1]; }

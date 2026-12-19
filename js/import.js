/* LES RECETTES DANS NOTRE FAMILLE — import de vos propres recettes (PDF ou texte collé).
   1. Lecture du PDF dans le navigateur (pdf.js, aucun envoi sur Internet)
   2. Découpage : un PDF peut contenir plusieurs recettes
   3. Analyse : dessert ou plat, difficulté, place des enfants, allergies du foyer
   4. Optimisations proposées (à cocher), puis ajout au catalogue */
'use strict';

/* ---------- Lecture du PDF ---------- */
function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  return new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = 'lib/pdfjs/pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdfjs/pdf.worker.min.js'; ok(window.pdfjsLib); };
    s.onerror = () => ko(new Error('pdfjs'));
    document.head.appendChild(s);
  });
}

async function pdfToLines(file) {
  const lib = await loadPdfJs();
  const doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  const lines = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    // Regroupe les morceaux de texte par ligne (même hauteur), de haut en bas puis de gauche à droite
    const rows = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) { if (it.hasEOL && rows.length) rows[rows.length - 1].eol = true; continue; }
      const y = it.transform[5], x = it.transform[4];
      let row = rows.find(r => Math.abs(r.y - y) < Math.max(2, (it.height || 10) * 0.4));
      if (!row) { row = { y, parts: [] }; rows.push(row); }
      row.parts.push({ x, s: it.str, w: it.width || 0 });
    }
    rows.sort((a, b) => b.y - a.y);
    for (const r of rows) {
      r.parts.sort((a, b) => a.x - b.x);
      let txt = '', end = null;
      for (const pt of r.parts) { if (end !== null && pt.x - end > 1.5 && !txt.endsWith(' ')) txt += ' '; txt += pt.s; end = pt.x + pt.w; }
      txt = txt.replace(/\s+/g, ' ').trim();
      if (txt && !/^(page\s*)?\d+(\s*\/\s*\d+)?$/i.test(txt)) lines.push(txt);   // on retire les numéros de page
    }
    lines.push('');
  }
  return lines;
}

/* ---------- Reconnaissance du texte ---------- */
const RE_ING_HEAD = /^\s*(ingr[ée]dients?|il vous faut|liste des ingr[ée]dients)\b[^a-z]*$/i;
const RE_ING_HEAD_LOOSE = /^\s*(ingr[ée]dients?)\b/i;
const RE_STEP_HEAD = /^\s*(pr[ée]paration|[ée]tapes?|instructions?|r[ée]alisation|d[ée]roulement|la recette|m[ée]thode|progression)\s*:?\s*$/i;
const RE_META = /(pr[ée]paration|cuisson|repos|total|temps|pour\s+\d+|\d+\s*(personnes?|portions?|parts?|pers\.?)\b|difficult[ée]|co[uû]t|budget)/i;
const RE_TIME = /(\d+)\s*h(?:eures?)?\s*(\d+)?|(\d+)\s*min/i;

function minutesOf(txt) {
  const h = txt.match(/(\d+)\s*h(?:eures?)?\s*(\d{1,2})?(?!\w)/i);
  if (h) return +h[1] * 60 + (h[2] ? +h[2] : 0);
  const m = txt.match(/(\d+)\s*(?:à|-)?\s*(\d+)?\s*min/i);
  return m ? +(m[2] || m[1]) : 0;
}
function isMeta(l) { return RE_META.test(l) && (/\d/.test(l) || /difficult|co[uû]t/i.test(l)) && l.length < 90; }

/* Découpe un texte en recettes : une rubrique « Ingrédients » = une recette */
function splitRecipes(lines, fallbackTitle) {
  const heads = [];
  lines.forEach((l, k) => { if (RE_ING_HEAD.test(l) || (RE_ING_HEAD_LOOSE.test(l) && l.length < 40)) heads.push(k); });
  if (!heads.length) return [{ title: firstTitle(lines) || fallbackTitle, lines }];
  // Le titre d'une recette : la dernière ligne « normale » avant sa rubrique Ingrédients
  const starts = heads.map((h, n) => {
    const min = n ? heads[n - 1] + 1 : 0;
    let k = h - 1;
    while (k >= min && (!lines[k] || isMeta(lines[k]))) k--;
    return Math.max(min, k);
  });
  return heads.map((h, n) => {
    const from = n === 0 ? 0 : starts[n], to = n + 1 < heads.length ? starts[n + 1] : lines.length;
    let title = lines[starts[n]] && starts[n] < h && !isMeta(lines[starts[n]]) ? lines[starts[n]] : '';
    if (n === 0 && !title) title = firstTitle(lines.slice(0, h));
    return { title: cleanTitle(title) || fallbackTitle, lines: lines.slice(from, to) };
  });
}
function firstTitle(lines) { const l = lines.find(x => x && !isMeta(x) && !RE_ING_HEAD_LOOSE.test(x) && x.length < 80); return l ? cleanTitle(l) : ''; }
function cleanTitle(t) { t = (t || '').replace(/^[#*\-–•\s]+|[:\s]+$/g, '').trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''; }

/* Lit une recette : métadonnées, ingrédients, étapes */
function parseBlock(block) {
  const d = { title: block.title, portions: 0, prep: 0, cuis: 0, timesFound: false, ing: [], steps: [] };
  let zone = 'avant';
  const stepsRaw = [];
  for (let raw of block.lines) {
    const l = raw.trim();
    if (!l) continue;
    if (cleanTitle(l) === d.title && zone === 'avant') continue;
    if (RE_ING_HEAD_LOOSE.test(l) && l.length < 40) { zone = 'ing'; const rest = l.replace(RE_ING_HEAD_LOOSE, '').replace(/^[^a-z0-9]+/i, ''); if (/\d/.test(rest) && /pers|portion|part/i.test(rest)) d.portions = +rest.match(/\d+/)[0]; continue; }
    if (RE_STEP_HEAD.test(l)) { zone = 'steps'; continue; }
    if (isMeta(l) && zone !== 'steps') {
      const pm = l.match(/(?:pour\s*)?(\d+)\s*(personnes?|portions?|parts?|pers\b)/i) || l.match(/(?:portions?|personnes?|parts?)\s*:?\s*(\d+)/i);
      if (pm) d.portions = +pm[1];
      const prep = l.match(/pr[ée]paration\s*:?\s*([^,;|]*)/i), cuis = l.match(/cuisson\s*:?\s*([^,;|]*)/i);
      if (prep && minutesOf(prep[1])) { d.prep = minutesOf(prep[1]); d.timesFound = true; }
      if (cuis && minutesOf(cuis[1])) { d.cuis = minutesOf(cuis[1]); d.timesFound = true; }
      continue;
    }
    if (zone === 'ing') {
      // Sans rubrique « Préparation », une longue phrase marque le début des étapes
      if (/^(\d+\s*[.)]\s+|étape\s*\d+)/i.test(l) || (l.length > 90 && /[.!]$/.test(l) && !/^\d/.test(l))) { zone = 'steps'; stepsRaw.push(l); continue; }
      l.split(/\s*[;•]\s*/).filter(Boolean).forEach(x => { x = x.replace(/^[^\p{L}\p{N}½¼¾]+/u, ''); if (x) d.ing.push(x); });
    } else if (zone === 'steps') stepsRaw.push(l);
    else if (looksLikeIngredient(l)) d.ing.push(l.replace(/^[^\p{L}\p{N}½¼¾]+/u, ''));
  }
  d.steps = joinSteps(stepsRaw);
  return d;
}
function looksLikeIngredient(l) {
  return l.length < 70 && /^[^\p{L}\p{N}½¼¾]*(\d|½|¼|¾|une?\s|deux|trois|quatre|cinq|six|quelques|sel|poivre)/iu.test(l);
}
/* Recolle les lignes coupées par la mise en page : une nouvelle étape commence par un numéro, une puce ou « Étape » */
function joinSteps(raw) {
  const steps = [];
  const numbered = raw.filter(l => /^(\d+\s*[.)\-–:]|étape\s*\d+|[-–•*])\s*/i.test(l)).length >= 2;
  for (const l of raw) {
    const isNew = numbered ? /^(\d+\s*[.)\-–:]|étape\s*\d+\s*:?|[-–•*])\s*/i.test(l) : (!steps.length || /[.!?]$/.test(steps[steps.length - 1]));
    const txt = l.replace(/^(\d+\s*[.)\-–:]|étape\s*\d+\s*:?|[-–•*])\s*/i, '').trim();
    if (!txt) continue;
    if (isNew || !steps.length) steps.push(txt); else steps[steps.length - 1] += ' ' + txt;
  }
  return steps.map(s => s.replace(/\s+/g, ' ').trim()).filter(s => s.length > 2);
}

/* ---------- Ingrédients ---------- */
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10, douze: 12, quelques: 3 };
const UNITES = [
  [/^(kg|kilos?|kilogrammes?)\b/i, 'g', 1000], [/^(g|gr|grs|grammes?)\b\.?/i, 'g', 1],
  [/^(l|litres?)\b/i, 'ml', 1000], [/^(cl|centilitres?)\b/i, 'ml', 10], [/^(dl)\b/i, 'ml', 100], [/^(ml|millilitres?)\b/i, 'ml', 1],
  [/^(c\.?\s*à\s*s\.?|c\.?\s*s\.?|cs|cuill[eè]res?\s*à\s*soupe|c\.?\s*à\s*soupe|cuil\.?\s*à\s*soupe)(?=\s|$|\.)/i, 'cs', 1],
  [/^(c\.?\s*à\s*c\.?|c\.?\s*c\.?|cc|cuill[eè]res?\s*à\s*caf[ée]|c\.?\s*à\s*caf[ée]|cuil\.?\s*à\s*caf[ée])(?=\s|$|\.)/i, 'cc', 1],
  [/^(pinc[ée]es?)\b/i, 'pincee', 1]
];
const CONTENANTS = /^(sachets?|bo[iî]tes?|tranches?|verres?|pots?|briques?|bottes?|paquets?|gousses?|feuilles?|brins?|morceaux?|tasses?|filets?|rouleaux?|tablettes?|carr[ée]s?|barquettes?|bouquets?|branches?|t[eê]tes?|pav[ée]s?|blancs?|escalopes?|cubes?|noisettes?|noix)\b/i;

function parseIngLine(line) {
  let l = line.replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}½¼¾]+/u, '').trim();
  // « Farine : 200 g » → « 200 g farine »
  const sw = l.match(/^([^\d:]{2,40})\s*[:–]\s*(\d.*)$/);
  if (sw) l = sw[2] + ' ' + sw[1];
  let qty = null, m;
  if ((m = l.match(/^(\d+)\s*\/\s*(\d+)\s*/))) { qty = +m[1] / +m[2]; l = l.slice(m[0].length); }
  else if ((m = l.match(/^(\d+(?:[.,]\d+)?)\s*(?:à|-)\s*(\d+(?:[.,]\d+)?)\s*/))) { qty = parseFloat(m[2].replace(',', '.')); l = l.slice(m[0].length); }
  else if ((m = l.match(/^(\d+(?:[.,]\d+)?)\s*/))) { qty = parseFloat(m[1].replace(',', '.')); l = l.slice(m[0].length); }
  else if ((m = l.match(/^(½|¼|¾)\s*/))) { qty = { '½': 0.5, '¼': 0.25, '¾': 0.75 }[m[1]]; l = l.slice(m[0].length); }
  else if ((m = l.match(/^(une?|deux|trois|quatre|cinq|six|sept|huit|dix|douze|quelques)\s+/i))) { qty = NOMBRES[m[1].toLowerCase()]; l = l.slice(m[0].length); }
  let unit = 'p', factor = 1, cont = '';
  for (const [re, u, f] of UNITES) { const mm = l.match(re); if (mm) { unit = u; factor = f; l = l.slice(mm[0].length).trim(); break; } }
  if (unit === 'p') { const mm = l.match(CONTENANTS); if (mm) { cont = mm[1].toLowerCase().replace(/x$/, '').replace(/s$/, ''); l = l.slice(mm[0].length).trim(); } }
  l = l.replace(/^(de\s+la\s+|de\s+l['’]|d['’]|de\s+|des\s+|du\s+)/i, '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/[,.;]+$/, '').trim();
  if (!l) return null;
  if (qty === null) {
    if (/sel|poivre|[ée]pices?|muscade|cannelle|herbes|piment|paprika|curry|cumin|vanille/i.test(l)) { qty = 1; unit = 'pincee'; }
    else qty = 1;
  }
  let name = l.charAt(0).toLowerCase() + l.slice(1);
  if (cont) name = `${name} (${cont})`;
  return { qty: qty * factor, unit, name, raw: line };
}

/* Rapproche un ingrédient du dictionnaire de l'application (rayon, allergies, remplacements) */
let ING_INDEX = null;
function ingIndex() {
  if (ING_INDEX) return ING_INDEX;
  ING_INDEX = Object.keys(ING).map(k => ({ k, n: sing(k.replace(/\s*\(.*\)/, '')) })).filter(x => x.n.length >= 3).sort((a, b) => b.n.length - a.n.length);
  return ING_INDEX;
}
/* Noms courants → ingrédient de l'application */
const ALIAS = {
  'lait': 'lait demi-écrémé', 'lait entier': 'lait demi-écrémé', 'lait demi ecreme': 'lait demi-écrémé', 'lait ecreme': 'lait demi-écrémé',
  'gruyere': 'emmental râpé', 'gruyere rape': 'emmental râpé', 'fromage rape': 'emmental râpé', 'emmental': 'emmental râpé', 'comte rape': 'emmental râpé',
  'boeuf hache': 'bœuf haché 5 %', 'viande hachee': 'bœuf haché 5 %', 'steak hache': 'bœuf haché 5 %', 'viande hachee de boeuf': 'bœuf haché 5 %',
  'creme fraiche': 'crème fraîche légère', 'creme': 'crème fraîche légère', 'creme liquide': 'crème fraîche légère', 'creme epaisse': 'crème fraîche légère',
  'huile': 'huile de tournesol', 'huile neutre': 'huile de tournesol', 'sucre en poudre': 'sucre', 'sucre semoule': 'sucre',
  'oeuf': 'œufs', 'blanc de poulet': 'blancs de poulet', 'escalope de poulet': 'blancs de poulet', 'riz': 'riz basmati',
  'chocolat': 'chocolat noir pâtissier', 'chocolat noir': 'chocolat noir pâtissier', 'chocolat patissier': 'chocolat noir pâtissier',
  'pate': 'pâtes (penne, coquillettes…)', 'tomates concassees': 'tomates concassées (conserve)', 'saumon': 'pavés de saumon', 'pave de saumon': 'pavés de saumon'
};
function matchIng(name, unit) {
  if (ING[name]) return name;
  const hasCont = /\(.*\)/.test(name);
  const n = sing(name.replace(/\s*\(.*\)/, ''));
  if (hasCont) return null;   // « sucre (pot) » : une mesure à part, on la garde telle quelle
  for (const [a, k] of Object.entries(ALIAS)) if (sing(a) === n && ING[k]) return k;
  const words = ' ' + n + ' ';
  const okUnit = x => unit === 'p' || !/\(/.test(x.k);   // « ail (gousse) » se compte en pièces
  for (const x of ingIndex()) if (n === x.n && okUnit(x)) return x.k;
  for (const x of ingIndex()) {
    if (okUnit(x) && words.includes(' ' + x.n + ' ') && !(x.n === 'pomme' && /pomme de terre/.test(n)) && !(x.n === 'lait' && /coco/.test(n))) return x.k;
  }
  for (const [a, k] of Object.entries(ALIAS)) if (words.includes(' ' + sing(a) + ' ') && ING[k]) return k;
  return null;
}
const RAYON_MOTS = [
  ['vi', /poulet|b[œo]e?uf|porc|veau|dinde|agneau|jambon|lardon|saucisse|viande|steak|canard|chorizo|merguez|r[ôo]ti|escalope/],
  ['po', /saumon|thon|cabillaud|colin|poisson|sardine|truite|merlu|crevette|moule|calamar|lieu|maquereau/],
  ['cr', /lait|beurre|cr[èe]me|fromage|yaourt|mascarpone|ricotta|mozzarella|emmental|parmesan|comt[ée]|ch[èe]vre|feta|[œo]e?ufs?|gruy[èe]re|raclette|reblochon/],
  ['bo', /pain|baguette|brioche|bun/],
  ['su', /surgel[ée]/],
  ['pl', /sel|poivre|[ée]pice|huile|vinaigre|sucre|farine|levure|vanille|herbes|bouillon|moutarde|cannelle|muscade|paprika|curry|cumin|cacao|miel|ma[iï]zena|f[ée]cule|bicarbonate|ar[ôo]me|gingembre en poudre|sirop/],
  ['fl', /carotte|courgette|tomate|oignon|ail|[ée]chalote|poireau|chou|salade|[ée]pinard|brocoli|poivron|aubergine|champignon|haricot vert|petits? pois|potiron|courge|navet|radis|concombre|persil|basilic|ciboulette|coriandre|menthe|citron|orange|pomme|poire|banane|fraise|framboise|myrtille|abricot|p[êe]che|prune|cerise|raisin|kiwi|mangue|ananas|fruits?|l[ée]gumes?|patate|betterave|c[ée]leri|fenouil|avocat|pomme de terre/]
];
const ALLERGENES_MOTS = [
  ['gluten', /farine|bl[ée]|pain|p[âa]tes?|biscuit|chapelure|semoule|boulgour|orge|seigle|sp[ée]culoos|brioche|cr[êe]pe|tortilla|nouilles|couscous/],
  ['lait', /lait(?! de coco)|beurre|cr[èe]me(?! de marron)|fromage|yaourt|mascarpone|ricotta|mozzarella|emmental|parmesan|comt[ée]|ch[èe]vre|feta|gruy[èe]re/],
  ['oeuf', /(?<![\p{L}])(œ|oe)ufs?|mayonnaise/u],
  ['poisson', /saumon|thon|cabillaud|colin|poisson|sardine|truite|merlu|maquereau|anchois/],
  ['crustaces', /crevette|crabe|homard|langoustine/],
  ['arachide', /cacahu[èe]te|arachide/],
  ['fruitscoque', /amande|noisette|noix(?! de coco)|pistache|cajou|p[ée]can/],
  ['soja', /soja|tofu/], ['sesame', /s[ée]same|tahin/], ['moutarde', /moutarde/], ['celeri', /c[ée]leri/], ['porc', /porc|jambon|lardon|chorizo|saucisse/]
];
function guessIngDef(name) {
  const n = name.toLowerCase();
  let rayon = 'ep';
  for (const [r, re] of RAYON_MOTS) if (re.test(n)) { rayon = r; break; }
  const als = ALLERGENES_MOTS.filter(([, re]) => re.test(n)).map(([a]) => a);
  return [rayon, als.join(' '), {}, 0];
}

/* ---------- Analyse et construction de la recette ---------- */
const MOTS_DESSERT = /g[âa]teau|cake(?!.*sal[ée])|muffin|cookie|crumble|mousse au|mousse chocolat|cr[èe]me (br[ûu]l[ée]e|dessert|anglaise|caramel)|clafoutis|brownie|madeleine|compote|flan|tiramisu|biscuit|sabl[ée]s?|fondant|moelleux|quatre-quarts|panna cotta|smoothie|glace|beignet|gaufre|pancake|tarte (aux|à la) (pomme|poire|fraise|abricot|chocolat|citron|framboise|myrtille|prune|rhubarbe|banane)|tartelette|cupcake|financier|macaron|charlotte|bavarois|riz au lait|semoule au lait|p[âa]te à tartiner|cr[êe]pes? sucr[ée]es?|brioche|chouquette|far breton|galette des rois|meringue|verrine sucr[ée]e|dessert/i;
const FECULENTS = [['pâtes', /p[âa]tes|spaghetti|tagliatelle|penne|coquillette|macaroni|lasagne|fusilli|nouilles|vermicelle|ravioli|gnocchi/], ['riz', /\briz\b/], ['pommes de terre', /pommes? de terre|patate|frites|grenaille/], ['semoule', /semoule|couscous/], ['quinoa', /quinoa/], ['boulgour', /boulgour/], ['pain', /pain|baguette|tortilla|wrap|pita|burger/], ['lentilles', /lentilles/], ['pois chiches', /pois chiches/], ['haricots secs', /haricots (rouges|blancs|secs)/], ['polenta', /polenta/], ['pâte à tarte', /p[âa]te (bris[ée]e|feuillet[ée]e|sabl[ée]e|à pizza)/], ['crêpes', /cr[êe]pes?|galettes? de sarrasin/]];
const PAS_LEGUMES = /^(oignon|ail|[ée]chalote|persil|basilic|ciboulette|coriandre|menthe|citron|herbes|thym|laurier|romarin)/;

function analyseDraft(d, opts) {
  opts = opts || {};
  const portions = d.portions > 0 ? d.portions : 4;
  const parsed = d.ing.map(parseIngLine).filter(Boolean);
  const ingNew = {};
  const items = parsed.map(p => {
    const k = matchIng(p.name, p.unit);
    if (k) return { ...p, key: k, known: true };
    const key = p.name;
    if (!ING[key] && !ingNew[key]) ingNew[key] = guessIngDef(key);
    return { ...p, key, known: false };
  });
  const defOf = k => ING[k] || ingNew[k] || ['ep', '', {}, 0];
  const allTxt = (d.title + ' ' + items.map(x => x.key).join(' ') + ' ' + d.steps.join(' ')).toLowerCase();
  const ingTxt = items.map(x => x.key).join(' | ').toLowerCase();

  // 1. Dessert ou plat ?
  let score = 0;
  if (MOTS_DESSERT.test(d.title)) score += 4;
  if (/sucre|cassonade|vergeoise|sucre glace/.test(ingTxt)) score += 2;
  if (/chocolat|cacao|vanille|levure chimique|levure|confiture|miel|compote|pâte à tartiner/.test(ingTxt)) score += 1;
  if (/oignon|ail\b|[ée]chalote|poivre|bouillon|lardons|jambon/.test(ingTxt)) score -= 2;
  if (items.some(x => ['vi', 'po'].includes(defOf(x.key)[0]))) score -= 4;
  const autoType = score >= 3 ? 'dessert' : null;

  // 2. Temps
  const stepMin = d.steps.reduce((s, e) => s + minutesOf(e), 0);
  const cuis = d.cuis || Math.min(180, stepMin);
  const prep = d.prep || Math.min(30, 8 + 2 * d.steps.length);
  const total = prep + cuis;
  const type = opts.type || autoType || (total <= 15 ? 'midi' : total <= 50 ? 'soir' : 'dim');

  // 3. Four : température et durée (pour la version air fryer)
  let ovenT = 0, ovenMin = 0;
  const thermo = allTxt.match(/(?:four|enfourne[rz]?)[^.]*?(\d{3})\s*°/) || allTxt.match(/(\d{3})\s*°\s*c?[^.]*four/) || allTxt.match(/thermostat\s*(\d)/);
  if (thermo) ovenT = +thermo[1] < 10 ? +thermo[1] * 30 : +thermo[1];
  const sentences = d.steps.flatMap(e => e.split(/(?<=[.!])\s+/));
  const ovenSentence = sentences.find(e => /enfourn|au four|four (chaud|préchauffé)|cuire.*four|gratiner/i.test(e) && minutesOf(e));
  ovenMin = ovenSentence ? minutesOf(ovenSentence) : (ovenT ? cuis : 0);
  const usesOven = /\bfour\b|enfourn/.test(allTxt);

  // 4. Protéine, légumes, féculent
  const isMeat = items.some(x => defOf(x.key)[0] === 'vi'), isFish = items.some(x => defOf(x.key)[0] === 'po');
  const eggs = items.find(x => /(?<![\p{L}])(œ|oe)ufs?/u.test(x.key));
  const p = type === 'dessert' ? 'dessert' : isMeat ? 'viande' : isFish ? 'poisson' : (eggs && (eggs.qty >= 3 || /omelette|quiche|frittata|[œo]eufs?/i.test(d.title))) ? 'oeuf' : 'vege';
  const veg = [...new Set(items.filter(x => defOf(x.key)[0] === 'fl' && !PAS_LEGUMES.test(x.key) && !/pomme de terre/.test(x.key)).map(x => cap1(x.key.replace(/\s*\(.*\)/, ''))))].slice(0, 3);
  const fecs = FECULENTS.filter(([, re]) => re.test(ingTxt)).map(([n]) => n);

  // 5. Matériel nécessaire
  const eq = [];
  if (/po[êe]le|casserole|sauteuse|faites (revenir|dorer|bouillir|fondre|cuire)|à feu|ébullition|bouillante|wok|cocotte/.test(allTxt)) eq.push(['plaques']);
  if (usesOven) eq.push(ovenT ? ['four', 'airfryer'] : ['four']);
  if (/mixe[rz]?|mixeur|blender|robot/.test(allTxt)) eq.push(['mixeur', 'thermomix']);
  if (/micro-?ondes?/.test(allTxt) && !eq.length) eq.push(['microondes']);

  // 6. Construction (quantités ramenées à 6 portions, la base de l'application)
  const f = BASE_PORTIONS / portions;
  const id = opts.id || 'perso-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  const r = {
    id, n: d.title || 'Ma recette', t: type, p, prep, cuis, eq,
    leg: type === 'dessert' ? veg.join(', ') : veg.join(', '), fec: type === 'dessert' ? '' : cap1(fecs.join(', ')),
    fam: type === 'dessert' ? 'dessert-perso' : 'perso', m: null,
    i: items.map(x => [x.key, x.unit === 'pincee' ? 1 : round2(x.qty * f), x.unit]),
    e: d.steps.slice(), k: '', perso: true, src: opts.src || '', portionsOrig: portions, timesEstimated: !d.timesFound
  };
  if (type === 'dessert') r.cat = 'Mes desserts';

  // 7. Optimisations proposées
  const optims = [];
  const longSteps = r.e.some(e => e.length > 200);
  if (longSteps) optims.push({ id: 'split', on: true, label: 'Découper les étapes trop longues', detail: 'Une action par étape : plus facile à suivre, surtout en mode « Cuisiner pas à pas ».' });
  if (ovenT && ovenMin) optims.push({ id: 'airfryer', on: true, label: `Ajouter une version air fryer (${ovenT - 20} °C, environ ${Math.round(ovenMin * 0.8)} min)`, detail: `Repère : 20 °C de moins et environ 20 % de temps en moins qu'au four (${ovenT} °C, ${ovenMin} min). À surveiller la première fois.` });
  if (type !== 'dessert' && !veg.length) optims.push({ id: 'legume', on: true, label: 'Ajouter une salade verte', detail: "La règle de l'application : chaque plat associe des légumes et un féculent. Aucun légume n'a été trouvé." });
  if (type !== 'dessert' && !fecs.length) optims.push({ id: 'feculent', on: true, label: 'Ajouter du pain', detail: "Aucun féculent n'a été trouvé (pâtes, riz, pommes de terre, pain…)." });
  const sucre = items.find(x => /^sucre|cassonade/.test(x.key) && x.unit === 'g' && x.qty >= 40);
  if (type === 'dessert' && sucre) optims.push({ id: 'sucre', on: false, label: 'Réduire le sucre de 20 %', detail: 'Facultatif. Le goût change peu dans la plupart des gâteaux, mais goûtez la première fois.' });
  optims.push({ id: 'enfants', on: true, label: 'Ajouter une astuce « avec les enfants »', detail: 'Rappel des tâches que les enfants peuvent faire dans cette recette.' });

  return { r, ingNew, items, optims, ovenT, ovenMin, portions, autoType };
}
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const round2 = v => Math.round(v * 100) / 100;

/* Applique les optimisations cochées */
function applyOptims(an, chosen) {
  const r = JSON.parse(JSON.stringify(an.r));
  if (chosen.includes('split')) r.e = r.e.flatMap(e => e.length <= 200 ? [e] : e.split(/(?<=[.!])\s+(?=[A-ZÀ-Ý])/).reduce((acc, s) => { if (acc.length && (acc[acc.length - 1] + ' ' + s).length < 160) acc[acc.length - 1] += ' ' + s; else acc.push(s); return acc; }, []));
  if (chosen.includes('legume')) { r.i.push(['salade verte', 1, 'p']); r.e.push('Servez avec une salade verte.'); r.leg = 'Salade verte'; }
  if (chosen.includes('feculent')) { r.i.push(['baguette', 1, 'p']); r.e.push('Servez avec du pain.'); r.fec = 'Pain'; }
  if (chosen.includes('sucre')) r.i = r.i.map(x => /^sucre|cassonade/.test(x[0]) && x[2] === 'g' ? [x[0], Math.round(x[1] * 0.8), x[2]] : x);
  if (chosen.includes('airfryer')) {
    const t = an.ovenT - 20, m = Math.round(an.ovenMin * 0.8);
    if (r.t === 'dessert') { r.af = [t, m]; r.four = [an.ovenT, an.ovenMin]; if (!r.eq.some(g => g.includes('four'))) r.eq.push(['four', 'airfryer']); }
    else {
      r.alt = { airfryer: [`Suivez les étapes de la recette, mais faites cuire à l'air fryer à ${t} °C pendant environ ${m} min (au lieu de ${an.ovenT} °C et ${an.ovenMin} min au four), dans un plat qui rentre dans le panier.`, 'Vérifiez la cuisson quelques minutes avant la fin. Si le panier est petit, faites 2 fournées.'], airfryerNote: 'Version calculée automatiquement à partir de votre recette : temps indicatifs.' };
    }
  }
  if (chosen.includes('enfants')) {
    const k = avecEnfants(r, state.profile.enfants);
    const t = k.taches.filter(x => !/Dresser/.test(x.label)).slice(0, 3).map(x => x.label.charAt(0).toLowerCase() + x.label.slice(1));
    r.k = t.length ? 'Les enfants peuvent : ' + listeFr(t) + '.' : 'Les enfants peuvent mettre la table et goûter pour rectifier l\'assaisonnement.';
  }
  return r;
}

/* ---------- Catalogue personnel ---------- */
function registerRecipe(entry) {
  for (const [k, def] of Object.entries(entry.ing || {})) if (!ING[k]) ING[k] = def;
  if (!RECETTES_BY_ID[entry.r.id]) { RECETTES.push(entry.r); RECETTES_BY_ID[entry.r.id] = entry.r; }
  ING_INDEX = null;
}
function registerMesRecettes() { (state.mesRecettes || []).forEach(registerRecipe); }
function removeMaRecette(id) {
  const plan = state.plan;
  if (plan && plan.days.some(d => ['l', 'd'].some(s => d[s].kind === 'recipe' && d[s].id === id))) { toast('Cette recette est dans le menu actuel : changez d\'abord ce repas.'); return false; }
  state.mesRecettes = (state.mesRecettes || []).filter(e => e.r.id !== id);
  state.extras = (state.extras || []).filter(x => x.id !== id);
  const k = RECETTES.findIndex(r => r.id === id); if (k >= 0) RECETTES.splice(k, 1);
  delete RECETTES_BY_ID[id];
  if (state.notes) delete state.notes[id];
  save(); return true;
}

function mesRecettesCard() {
  const mine = (state.mesRecettes || []).map(e => RECETTES_BY_ID[e.r.id]).filter(Boolean);
  return `<div class="card import-card"><h3 style="margin:0 0 6px">📥 Mes recettes de famille</h3>
    <p class="small muted" style="margin-top:0">Envoyez un PDF contenant une ou plusieurs recettes. L'application les lit sur votre appareil (rien n'est envoyé sur Internet), vérifie si ce sont des desserts à faire avec les enfants, propose des améliorations, puis les ajoute à votre catalogue.</p>
    <div class="actions"><label class="btn" for="fPdf">📄 Envoyer un PDF</label><input type="file" id="fPdf" accept="application/pdf,.pdf" multiple hidden>
      <button class="btn secondary" id="bPaste">📋 Coller le texte d'une recette</button></div>
    ${mine.length ? `<p class="small" style="margin:12px 0 6px"><b>${mine.length} recette${mine.length > 1 ? 's' : ''} ajoutée${mine.length > 1 ? 's' : ''}</b></p>${mine.map(r => `<div class="item" style="cursor:default"><button class="linkbtn nm" data-mine="${r.id}">${r.t === 'dessert' ? '🍰' : '🍽️'} ${esc(r.n)}</button><span class="pill p-diff">${difficulte(r).dots}</span><button class="btn ghost small" data-delmine="${r.id}" aria-label="Supprimer ${esc(r.n)}">✕</button></div>`).join('')}` : ''}</div>`;
}
function bindMesRecettes(main) {
  const inp = main.querySelector('#fPdf');
  if (inp) inp.onchange = () => { const files = [...inp.files]; inp.value = ''; importFiles(files); };
  const bp = main.querySelector('#bPaste');
  if (bp) bp.onclick = () => modal('Coller une recette', `<p class="small muted" style="margin-top:-6px">Copiez le texte d'une recette (site, e-mail, document) et collez-le ici : titre, ingrédients, puis étapes.</p>
      <textarea id="pTxt" style="width:100%;min-height:260px" placeholder="Gâteau au yaourt de mamie&#10;Pour 6 personnes&#10;Ingrédients&#10;1 pot de yaourt nature&#10;3 œufs&#10;…&#10;Préparation&#10;1. Préchauffez le four à 180 °C.&#10;…"></textarea>
      <button class="btn block" id="pGo" style="margin-top:10px">🔎 Analyser la recette</button>`, (root, close) => {
    root.querySelector('#pGo').onclick = () => {
      const txt = root.querySelector('#pTxt').value.trim();
      if (txt.length < 20) { toast('Collez le texte complet de la recette.'); return; }
      close();
      const lines = txt.split(/\r?\n/).map(s => s.trim());
      startReview(splitRecipes(lines, 'Ma recette').map(b => ({ block: b, src: 'texte collé' })));
    };
  });
  main.querySelectorAll('[data-mine]').forEach(b => b.onclick = () => openFound(b.dataset.mine));
  main.querySelectorAll('[data-delmine]').forEach(b => b.onclick = () => {
    const r = RECETTES_BY_ID[b.dataset.delmine];
    if (confirm(`Supprimer « ${r.n} » de votre catalogue ?`) && removeMaRecette(r.id)) { render(); toast('Recette supprimée.'); }
  });
}

async function importFiles(files) {
  if (!files.length) return;
  const closeWait = modal('Lecture en cours…', '<p>📄 Lecture du PDF sur votre appareil…</p><div class="progress"><div style="width:60%"></div></div>');
  const queue = [], errors = [];
  for (const f of files) {
    try {
      const lines = await pdfToLines(f);
      const chars = lines.join('').replace(/\s/g, '').length;
      if (chars < 40) { errors.push(`« ${f.name} » semble être une image scannée : son texte ne peut pas être lu. Utilisez « Coller le texte ».`); continue; }
      splitRecipes(lines, f.name.replace(/\.pdf$/i, '')).forEach(b => queue.push({ block: b, src: f.name }));
    } catch (e) {
      errors.push(e && e.message === 'pdfjs' ? 'Le lecteur de PDF n\'a pas pu se charger. Connectez-vous à Internet une première fois, puis réessayez.' : `« ${f.name} » n'a pas pu être lu (fichier protégé ou abîmé ?).`);
    }
  }
  closeWait();
  if (errors.length) toast(errors[0]);
  if (queue.length) startReview(queue, errors);
  else if (errors.length) modal('Import impossible', errors.map(e => `<p>${esc(e)}</p>`).join(''));
}

/* ---------- Écran d'analyse et de validation ---------- */
function startReview(queue, errors) {
  let n = 0, added = 0;
  const next = () => {
    if (n >= queue.length) {
      render();
      if (added) toast(`${added} recette${added > 1 ? 's' : ''} ajoutée${added > 1 ? 's' : ''} à votre catalogue.`);
      return;
    }
    const q = queue[n++];
    reviewOne(parseBlock(q.block), q.src, n, queue.length, ok => { if (ok) added++; next(); });
  };
  next();
}

function reviewOne(draft, src, idx, total, done) {
  let typeChoice = null;
  const draw = (root, close) => {
    const an = analyseDraft(draft, { type: typeChoice, src });
    const chosen = an.optims.filter(o => o.on).map(o => o.id);
    const preview = applyOptims(an, chosen);
    const k = avecEnfants(preview, state.profile.enfants), dif = difficulte(preview);
    const compatible = isCompatible(preview, state.profile);
    const isD = preview.t === 'dessert';
    const verdict = isD
      ? (k.niv === 3 ? '🍰 <b>C\'est un dessert idéal à faire avec les enfants.</b>' : k.niv === 2 ? '🍰 <b>C\'est un dessert</b>, faisable avec les enfants pour certaines étapes.' : '🍰 <b>C\'est un dessert</b>, plutôt à préparer par un adulte.')
      : `🍽️ <b>C'est un plat</b> (${({ midi: 'midi rapide', soir: 'dîner', dim: 'plat du dimanche' })[preview.t]}), ${k.niv === 3 ? 'idéal à faire avec les enfants' : k.niv === 2 ? 'possible avec les enfants' : 'plutôt pour un adulte'}.`;
    const newIng = an.items.filter(x => !x.known);
    root.querySelector('.rv-body').innerHTML = `
      <p class="small muted" style="margin-top:-6px">Recette ${idx} sur ${total} · ${esc(src)}</p>
      <div class="notice">${verdict}</div>
      ${!compatible ? `<div class="notice warn">⚠️ Avec les allergies ou le matériel de votre foyer, cette recette ne pourra pas être proposée dans les menus. Vous pourrez quand même la consulter.</div>` : ''}
      <div class="field"><label for="rvN">Nom de la recette</label><input id="rvN" type="text" value="${esc(draft.title)}"></div>
      <div class="rv-grid">
        <div class="field"><label for="rvT">Type</label><select id="rvT">${[['dessert', '🍰 Dessert'], ['midi', 'Midi rapide (15 min)'], ['soir', 'Dîner'], ['dim', 'Plat du dimanche']].map(([v, l]) => `<option value="${v}" ${preview.t === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field"><label for="rvP">Recette prévue pour</label><input id="rvP" type="number" min="1" max="20" value="${an.portions}"> <span class="small muted">personnes</span></div>
        <div class="field"><label for="rvPr">Préparation (min)</label><input id="rvPr" type="number" min="0" value="${preview.prep}"></div>
        <div class="field"><label for="rvCu">Cuisson (min)</label><input id="rvCu" type="number" min="0" value="${preview.cuis}"></div>
      </div>
      ${preview.timesEstimated ? '<p class="small muted" style="margin-top:-6px">Temps non indiqués dans le PDF : ils ont été estimés, corrigez-les si besoin.</p>' : ''}
      <h4>Notre analyse</h4>
      ${blocFamilleHTML(preview, state.profile)}
      <p class="small">${isD ? '' : `<b>Protéine :</b> ${PROT[preview.p][0]} · <b>Légumes :</b> ${esc(preview.leg || 'aucun trouvé')} · <b>Féculent :</b> ${esc(preview.fec || 'aucun trouvé')}<br>`}<b>Ingrédients reconnus :</b> ${an.items.length - newIng.length} sur ${an.items.length}${newIng.length ? ` <span class="muted">(nouveaux : ${esc(newIng.map(x => x.key).join(', '))})</span>` : ''}</p>
      <h4>Améliorations proposées</h4>
      ${an.optims.map(o => `<label class="optim"><input type="checkbox" data-opt="${o.id}" ${o.on ? 'checked' : ''}><span><b>${esc(o.label)}</b><br><span class="small muted">${esc(o.detail)}</span></span></label>`).join('')}
      <p class="small muted">✔️ Les quantités sont recalculées automatiquement pour votre foyer (${householdSize(state.profile)} personnes) et adaptées à vos allergies quand c'est possible.</p>
      <details class="rv-edit"><summary><b>✏️ Corriger les ingrédients et les étapes</b> <span class="small muted">(${an.items.length} ingrédients, ${draft.steps.length} étapes)</span></summary>
        <label class="small" for="rvI">Un ingrédient par ligne</label><textarea id="rvI">${esc(draft.ing.join('\n'))}</textarea>
        <label class="small" for="rvE">Une étape par ligne</label><textarea id="rvE">${esc(draft.steps.join('\n'))}</textarea>
        <button class="btn secondary small" id="rvRe">🔄 Réanalyser</button></details>
      <div class="actions" style="margin-top:14px"><button class="btn" id="rvOk">✅ Ajouter à mon catalogue</button><button class="btn secondary" id="rvSkip">${idx < total ? 'Passer à la suivante' : 'Ne pas ajouter'}</button></div>`;
    const sync = () => {
      draft.title = root.querySelector('#rvN').value.trim() || draft.title;
      draft.portions = Math.max(1, +root.querySelector('#rvP').value || 4);
      draft.prep = Math.max(0, +root.querySelector('#rvPr').value || 0); draft.cuis = Math.max(0, +root.querySelector('#rvCu').value || 0);
      if (draft.prep || draft.cuis) draft.timesFound = true;
      typeChoice = root.querySelector('#rvT').value;
    };
    root.querySelector('#rvT').onchange = () => { sync(); draw(root, close); };
    root.querySelector('#rvRe').onclick = () => {
      sync();
      draft.ing = root.querySelector('#rvI').value.split('\n').map(s => s.trim()).filter(Boolean);
      draft.steps = root.querySelector('#rvE').value.split('\n').map(s => s.trim()).filter(Boolean);
      draw(root, close);
      toast('Recette réanalysée.');
    };
    root.querySelector('#rvSkip').onclick = () => { close(); done(false); };
    root.querySelector('#rvOk').onclick = () => {
      sync();
      if (root.querySelector('details.rv-edit').open) {
        draft.ing = root.querySelector('#rvI').value.split('\n').map(s => s.trim()).filter(Boolean);
        draft.steps = root.querySelector('#rvE').value.split('\n').map(s => s.trim()).filter(Boolean);
      }
      if (!draft.ing.length || !draft.steps.length) { toast('Il faut au moins un ingrédient et une étape : ouvrez « Corriger ».'); return; }
      const an2 = analyseDraft(draft, { type: typeChoice, src });
      const opts = [...root.querySelectorAll('[data-opt]')].filter(c => c.checked).map(c => c.dataset.opt);
      const r = applyOptims(an2, opts.filter(o => an2.optims.some(x => x.id === o)));
      const entry = { r, ing: an2.ingNew };
      state.mesRecettes = state.mesRecettes || [];
      state.mesRecettes.push(entry);
      registerRecipe(entry);
      state.notes = state.notes || {}; state.notes[r.id] = 1;   // une recette de famille peut revenir dans les menus
      save(); close(); done(true);
    };
  };
  modal('Analyse de votre recette', '<div class="rv-body"></div>', (root, close) => draw(root, close));
}

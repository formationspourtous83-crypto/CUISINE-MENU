/* LES RECETTES DANS NOTRE FAMILLE — catalogue de recettes familiales de saison.
   Les recettes sont assemblées à partir de modèles éprouvés (sauté, curry doux, gratin, velouté, papillote, plaque au four,
   mijoté, parmentier, lasagnes, salades composées…) et des légumes du mois.
   Chaque recette garde les règles de l'application : légumes + féculent, plats appréciés des enfants, soirs rapides.
   Versions Cookeo et air fryer : temps INDICATIFS, à vérifier dans la notice de l'appareil.
   Repères air fryer : environ 20 °C de moins et 20 % de temps en moins qu'au four, en secouant à mi-cuisson. */
'use strict';

(() => {
  /* ---------- Ingrédients supplémentaires ---------- */
  Object.assign(ING, {
    'chou-fleur': ['fl', '', {}, 1],
    'panais': ['fl', '', {}, 0],
    'pavés de truite': ['po', 'poisson', {}, 0],
    'boulgour': ['ep', 'gluten', { gluten: 'quinoa' }, 0],
    'cuisses de poulet': ['vi', '', {}, 1],
    'bœuf à braiser': ['vi', '', {}, 0],
    'sauté de porc': ['vi', 'porc', { porc: 'sauté de dinde' }, 0],
    'rôti de porc': ['vi', 'porc', { porc: 'rôti de dinde' }, 0]
  });

  /* ---------- Saisons (mois 1 à 12) ---------- */
  const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const M = (a, b) => { const r = []; let m = a; while (true) { r.push(m); if (m === b) break; m = m % 12 + 1; } return r; };
  const inter = (...ls) => ls.reduce((a, b) => a.filter(x => b.includes(x)));

  /* ---------- Légumes ---------- */
  const V = {
    carotte: { le: 'les carottes', ing: 'carotte', u: 'g', q: 600, nom: 'carottes', aux: 'aux carottes', de: 'de carottes', m: ALL, cut: 'Épluchez les carottes et coupez-les en fines rondelles.', cook: 10 },
    courgette: { le: 'les courgettes', ing: 'courgette', u: 'g', q: 700, nom: 'courgettes', aux: 'aux courgettes', de: 'de courgettes', m: M(6, 9), cut: 'Lavez les courgettes et coupez-les en dés, sans les éplucher.', cook: 8 },
    poireau: { le: 'les poireaux', ing: 'poireau', u: 'p', q: 4, nom: 'poireaux', aux: 'aux poireaux', de: 'de poireaux', m: M(9, 4), cut: 'Lavez soigneusement les poireaux et coupez-les en fines rondelles.', cook: 10 },
    brocoli: { le: 'le brocoli', ing: 'brocoli', u: 'g', q: 700, nom: 'brocoli', aux: 'au brocoli', de: 'de brocoli', m: M(6, 11), cut: 'Coupez le brocoli en petits bouquets.', cook: 8 },
    choufleur: { le: 'le chou-fleur', ing: 'chou-fleur', u: 'p', q: 1, nom: 'chou-fleur', aux: 'au chou-fleur', de: 'de chou-fleur', m: M(9, 4), cut: 'Coupez le chou-fleur en petits bouquets.', cook: 10 },
    potiron: { le: 'le potiron', ing: 'potiron', u: 'g', q: 1000, nom: 'potiron', aux: 'au potiron', de: 'de potiron', m: M(9, 2), cut: 'Épluchez le potiron, retirez les graines et coupez la chair en cubes.', cook: 15 },
    butternut: { le: 'la butternut', ing: 'courge butternut', u: 'g', q: 1000, nom: 'butternut', aux: 'à la butternut', de: 'de butternut', m: M(9, 2), cut: 'Épluchez la butternut, retirez les graines et coupez-la en cubes.', cook: 15 },
    champignons: { le: 'les champignons', ing: 'champignons de Paris', u: 'g', q: 400, nom: 'champignons', aux: 'aux champignons', de: 'de champignons', m: ALL, cut: 'Nettoyez les champignons et coupez-les en lamelles.', cook: 8 },
    epinards: { le: 'les épinards', ing: 'épinards hachés surgelés', u: 'g', q: 600, nom: 'épinards', aux: 'aux épinards', de: "d'épinards", m: ALL, cut: 'Sortez les épinards du congélateur.', cook: 8 },
    petitspois: { le: 'les petits pois', ing: 'petits pois surgelés', u: 'g', q: 500, nom: 'petits pois', aux: 'aux petits pois', de: 'de petits pois', m: ALL, cut: 'Sortez les petits pois du congélateur.', cook: 6 },
    haricotsverts: { le: 'les haricots verts', ing: 'haricots verts surgelés', u: 'g', q: 600, nom: 'haricots verts', aux: 'aux haricots verts', de: 'de haricots verts', m: ALL, cut: 'Coupez les haricots verts en tronçons.', cook: 10 },
    tomatescerises: { le: 'les tomates cerises', ing: 'tomates cerises', u: 'g', q: 400, nom: 'tomates cerises', aux: 'aux tomates cerises', de: 'de tomates cerises', m: M(6, 9), cut: 'Coupez les tomates cerises en deux.', cook: 5 },
    poivron: { le: 'les poivrons', ing: 'poivron', u: 'p', q: 3, nom: 'poivrons', aux: 'aux poivrons', de: 'de poivrons', m: M(6, 9), cut: 'Épépinez les poivrons et coupez-les en fines lanières.', cook: 8 },
    panais: { le: 'les panais', ing: 'panais', u: 'g', q: 600, nom: 'panais', aux: 'aux panais', de: 'de panais', m: M(10, 3), cut: 'Épluchez les panais et coupez-les en rondelles.', cook: 12 }
  };
  const vq = (v, f = 1) => [v.ing, v.u === 'p' ? Math.max(1, Math.round(v.q * f)) : Math.round(v.q * f / 10) * 10, v.u];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- Protéines ---------- */
  const P = {
    poulet: { ing: 'blancs de poulet', q: 700, u: 'g', p: 'viande', de: 'de poulet', a: 'au poulet', cut: 'Coupez le poulet en petits dés.', ck: 8 },
    dinde: { ing: 'escalopes de dinde', q: 700, u: 'g', p: 'viande', de: 'de dinde', a: 'à la dinde', cut: 'Coupez la dinde en fines lanières.', ck: 8 },
    boeuf: { ing: 'émincé de bœuf', q: 600, u: 'g', p: 'viande', de: 'de bœuf', a: 'au bœuf', cut: '', ck: 0 },
    hache: { ing: 'bœuf haché 5 %', q: 600, u: 'g', p: 'viande', de: 'de bœuf', a: 'au bœuf', cut: '', ck: 8 },
    saucisse: { ing: 'saucisses de volaille', q: 8, u: 'p', p: 'viande', de: 'de saucisses de volaille', a: 'aux saucisses de volaille', cut: 'Coupez les saucisses en rondelles.', ck: 0 },
    jambon: { ing: 'jambon blanc (tranche)', q: 6, u: 'p', p: 'viande', de: 'de jambon', a: 'au jambon', cut: 'Coupez le jambon en lanières.', ck: 0 },
    cabillaud: { ing: 'filets de cabillaud (ou colin)', q: 750, u: 'g', p: 'poisson', de: 'de cabillaud', a: 'au cabillaud', nom: 'cabillaud', cut: 'Coupez le poisson en gros cubes.', ck: 0 },
    saumon: { ing: 'pavés de saumon', q: 650, u: 'g', p: 'poisson', gras: 1, de: 'de saumon', a: 'au saumon', nom: 'saumon', cut: 'Retirez la peau du saumon et coupez-le en cubes.', ck: 0 },
    truite: { ing: 'pavés de truite', q: 650, u: 'g', p: 'poisson', gras: 1, de: 'de truite', a: 'à la truite', nom: 'truite', cut: 'Retirez la peau de la truite et coupez-la en cubes.', ck: 0 },
    thon: { ing: 'thon au naturel (conserve)', q: 400, u: 'g', p: 'poisson', de: 'de thon', a: 'au thon', cut: 'Égouttez et émiettez le thon.', ck: 0 },
    crevettes: { ing: 'crevettes décortiquées surgelées', q: 600, u: 'g', p: 'poisson', de: 'de crevettes', a: 'aux crevettes', cut: "Faites décongeler les crevettes dans une passoire sous l'eau froide.", ck: 0 },
    poischiches: { ing: 'pois chiches (conserve)', q: 500, u: 'g', p: 'vege', de: 'de pois chiches', a: 'aux pois chiches', cut: 'Rincez et égouttez les pois chiches.', ck: 5 },
    lentilles: { ing: 'lentilles corail', q: 300, u: 'g', p: 'vege', de: 'de lentilles corail', a: 'aux lentilles corail', cut: 'Rincez les lentilles.', ck: 10 },
    fromage: { ing: 'emmental râpé', q: 150, u: 'g', p: 'vege', de: 'au fromage', a: "à l'emmental", cut: '', ck: 0 }
  };

  /* ---------- Féculents ---------- */
  const S = {
    riz: { ing: 'riz basmati', q: 450, nom: 'riz', cook: "Faites cuire le riz dans une grande casserole d'eau bouillante salée (environ 11 min), puis égouttez." },
    pates: { ing: 'pâtes (penne, coquillettes…)', q: 600, nom: 'pâtes', cook: "Faites cuire les pâtes dans l'eau bouillante salée (temps indiqué sur le paquet), puis égouttez." },
    semoule: { ing: 'semoule de blé', q: 450, nom: 'semoule', cook: "Versez {450 ml} d'eau bouillante salée sur la semoule avec 1 cuillère d'huile, couvrez 5 min puis égrainez à la fourchette." },
    quinoa: { ing: 'quinoa', q: 400, nom: 'quinoa', cook: "Rincez le quinoa, puis faites-le cuire 12 min dans 2 fois son volume d'eau salée. Égouttez." },
    boulgour: { ing: 'boulgour', q: 450, nom: 'boulgour', cook: "Faites cuire le boulgour 12 min dans 2 fois son volume d'eau salée, puis égouttez." },
    pdt: { ing: 'pomme de terre', q: 1200, nom: 'pommes de terre vapeur', cook: "Épluchez les pommes de terre, coupez-les en morceaux et faites-les cuire 18 min dans l'eau bouillante salée." },
    puree: { ing: 'pomme de terre', q: 1400, nom: 'purée', cook: "Épluchez les pommes de terre, faites-les cuire 20 min dans l'eau salée, puis écrasez-les avec {200 ml} de lait chaud et 30 g de beurre.", extra: [['lait demi-écrémé', 200, 'ml'], ['beurre', 30, 'g']] }
  };
  const SL = 'sel, poivre';
  const AF = 'Temps indicatifs : vérifiez la cuisson quelques minutes avant la fin. Si le panier est petit, faites 2 fournées.';
  const TM = 'Réglages indicatifs pour Thermomix TM5, TM6 ou TM7. Le bol contient 2,2 litres au maximum : si tout ne rentre pas, faites la recette en 2 fois. Gobelet en place, sauf indication contraire.';
  const CK = 'Temps indicatifs, à adapter selon votre modèle. Mettez toujours au moins 200 ml de liquide dans la cuve et ne dépassez pas le repère maximum.';

  const out = [];
  const seen = new Set(RECETTES.map(r => r.n.toLowerCase()));
  function add(r) {
    const key = r.n.toLowerCase();
    if (seen.has(key)) return;
    if (r.m && !r.m.length) return;          // aucune saison commune
    seen.add(key);
    r.i.push([SL, 1, 'pincee']);
    out.push(r);
  }
  const ids = (...parts) => 'g-' + parts.join('-');
  const cookOf = (...vs) => Math.max(...vs.map(v => v.cook));
  const legOf = (...vs) => vs.map(v => cap(v.nom)).join(', ');

  /* ======================= SOIRS ======================= */

  /* 1. Curry doux au lait de coco */
  for (const pk of ['poulet', 'dinde', 'crevettes', 'cabillaud', 'poischiches', 'lentilles']) {
    for (const vk of ['carotte', 'courgette', 'potiron', 'butternut', 'choufleur', 'epinards', 'petitspois', 'haricotsverts']) {
      const p = P[pk], v = V[vk];
      const fish = p.p === 'poisson', meat = p.p === 'viande';
      const cuisson = Math.max(v.cook, pk === 'lentilles' ? 15 : 10);
      add({
        id: ids('curry', pk, vk), n: `Curry doux ${p.de} ${v.aux}, riz`, t: 'soir', p: p.p, gras: p.gras, prep: 10, cuis: 20, eq: [['plaques']],
        leg: legOf(v), fec: 'Riz', fam: 'curry', m: v.m,
        i: [[p.ing, p.q, p.u], vq(v), ['oignon', 1, 'p'], ['lait de coco', 400, 'ml'], ['curry doux', 2, 'cs'], ['riz basmati', 450, 'g'], ['huile de tournesol', 1, 'cs']],
        e: [S.riz.cook,
          `Émincez l'oignon. ${v.cut} ${p.cut}`.trim(),
          meat ? "Dans une sauteuse, faites dorer l'oignon et la viande 5 min dans l'huile." : "Dans une sauteuse, faites revenir l'oignon 3 min dans l'huile.",
          `Ajoutez les légumes, le curry et le lait de coco${pk === 'lentilles' ? ", les lentilles et {400 ml} d'eau" : ''}. Laissez mijoter ${cuisson} min à feu doux, en remuant de temps en temps.`,
          ...(fish ? ['Ajoutez le poisson et laissez cuire 4 min sans trop remuer.'] : pk === 'poischiches' ? ['Ajoutez les pois chiches et réchauffez 3 min.'] : []),
          'Salez, goûtez et servez avec le riz.'],
        k: 'Le curry doux ne pique pas. Pour une première fois, mettez-en moitié moins.',
        alt: {
          cookeo: [S.riz.cook,
            `Émincez l'oignon. ${v.cut} ${p.cut}`.trim(),
            `Mode « Dorer » : faites revenir l'oignon${meat ? ' et la viande' : ''} 5 min avec l'huile.`,
            `Ajoutez les légumes, le curry, le lait de coco${pk === 'lentilles' ? ", les lentilles et {300 ml} d'eau" : pk === 'poischiches' ? ' et les pois chiches' : ''}. Fermez et lancez la cuisson sous pression ${meat ? 8 : pk === 'lentilles' ? 10 : 5} min.`,
            ...(fish ? ['Ouvrez, repassez en mode « Dorer », ajoutez le poisson et laissez cuire 4 min.'] : []),
            'Salez et servez avec le riz.'],
          cookeoNote: CK,
          thermomix: [S.riz.cook,
            `${v.cut} ${p.cut}`.trim(),
            "Mettez l'oignon coupé en 4 dans le bol : 5 s / vitesse 5. Raclez les parois avec la spatule.",
            `Ajoutez l'huile${meat ? ' et la viande' : ''} : ${meat ? '5 min / 120 °C / sens inverse / vitesse cuillère' : '3 min / 120 °C / vitesse 1'}.`,
            `Ajoutez les légumes, le curry et le lait de coco${pk === 'lentilles' ? ", les lentilles et {400 ml} d'eau" : pk === 'poischiches' ? ' et les pois chiches' : ''} : ${cuisson} min / 100 °C / sens inverse / vitesse cuillère.`,
            ...(fish ? ['Ajoutez le poisson en gros morceaux : 5 min / 90 °C / sens inverse / vitesse cuillère.'] : []),
            'Salez, goûtez et servez avec le riz.'],
          thermomixNote: TM
        }
      });
    }
  }

  /* 2. Sautés à la poêle (protéine + 2 légumes + sauce + féculent) */
  const SAUTE = ['carotte', 'courgette', 'poivron', 'champignons', 'brocoli', 'petitspois', 'haricotsverts', 'poireau'];
  const PAIRS = [];
  for (let a = 0; a < SAUTE.length; a++) for (let b = a + 1; b < SAUTE.length; b++) PAIRS.push([SAUTE[a], SAUTE[b]]);
  const SAUCES = [
    { k: 'tomate', suf: 'à la tomate', ing: [['coulis de tomate', 400, 'ml']], step: 'ajoutez le coulis de tomate' },
    { k: 'paprika', suf: 'au paprika doux', ing: [['paprika doux', 2, 'cc'], ['crème fraîche légère', 150, 'ml']], step: 'ajoutez le paprika et la crème' },
    { k: 'soja', suf: 'sauce soja-miel', ing: [['sauce soja', 4, 'cs'], ['miel', 1, 'cs']], step: 'ajoutez la sauce soja et le miel' },
    { k: 'creme', suf: 'à la crème', ing: [['crème fraîche légère', 250, 'ml']], step: 'ajoutez la crème' },
    { k: 'herbes', suf: 'aux herbes', ing: [['herbes de Provence', 2, 'cc'], ['ail (gousse)', 1, 'p']], step: "ajoutez l'ail haché, les herbes et {100 ml} d'eau" }
  ];
  const SFEC = ['riz', 'pates', 'semoule', 'quinoa', 'boulgour'];
  ['poulet', 'dinde', 'boeuf', 'crevettes', 'saucisse'].forEach((pk, pi) => {
    const p = P[pk];
    PAIRS.forEach((pair, k) => {
      if ((k + pi) % 2) return;                                   // une paire sur deux par protéine : variété sans doublons
      const [v1, v2] = pair.map(x => V[x]);
      const sauce = SAUCES[(k + pi * 2) % SAUCES.length], s = S[SFEC[(k + pi) % SFEC.length]];
      add({
        id: ids('saute', pk, pair.join('-')), n: `Sauté ${p.de} ${v1.aux} et ${v2.aux} ${sauce.suf}, ${s.nom}`, t: 'soir', p: p.p, prep: 15, cuis: 15, eq: [['plaques']],
        leg: legOf(v1, v2), fec: cap(s.nom), fam: 'saute-' + pk, m: inter(v1.m, v2.m),
        i: [[p.ing, p.q, p.u], vq(v1, 0.6), vq(v2, 0.6), ['oignon', 1, 'p'], ...sauce.ing, [s.ing, s.q, 'g'], ['huile de tournesol', 2, 'cs']],
        e: [s.cook,
          `Émincez l'oignon. ${v1.cut} ${v2.cut} ${p.cut}`.trim(),
          `Dans une grande poêle, faites dorer ${pk === 'crevettes' ? 'les crevettes 2 min' : pk === 'boeuf' ? 'le bœuf 2 min à feu vif' : 'la viande 5 min'} dans 1 cuillère d'huile, puis réservez sur une assiette.`,
          `Dans la même poêle, faites revenir l'oignon et les légumes ${cookOf(v1, v2)} min avec le reste d'huile, en remuant.`,
          `Remettez ${pk === 'crevettes' ? 'les crevettes' : 'la viande'}, ${sauce.step} et laissez mijoter 3 min. Salez, poivrez.`,
          `Servez avec ${s.nom === 'riz' ? 'le riz' : s.nom === 'pâtes' ? 'les pâtes' : s.nom === 'semoule' ? 'la semoule' : 'le ' + s.nom}.`],
        k: 'Coupez les légumes petits et de la même taille : ils cuisent vite et passent mieux.'
      });
    });
  });

  /* 3. Pâtes crémeuses */
  const QUICKV = { brocoli: 1, petitspois: 1, haricotsverts: 1 };
  for (const pk of ['jambon', 'saumon', 'thon', 'poulet', 'fromage']) {
    for (const vk of ['brocoli', 'courgette', 'epinards', 'petitspois', 'champignons', 'poireau']) {
      const p = P[pk], v = V[vk];
      const inWater = QUICKV[vk];
      add({
        id: ids('pates', pk, vk), n: `Pâtes crémeuses ${v.aux} et ${p.a}`, t: 'soir', p: p.p, gras: p.gras, prep: 10, cuis: 15, eq: [['plaques']],
        leg: legOf(v), fec: 'Pâtes', fam: 'creme', m: v.m,
        i: [['pâtes (penne, coquillettes…)', 600, 'g'], vq(v), ...(pk === 'fromage' ? [] : [[p.ing, p.q, p.u]]), ['crème fraîche légère', 250, 'ml'], ['emmental râpé', pk === 'fromage' ? 150 : 80, 'g'], ...(inWater ? [] : [["huile d'olive", 1, 'cs']])],
        e: ["Faites bouillir une grande casserole d'eau salée et faites cuire les pâtes." + (inWater ? ` Ajoutez ${v.le} dans la même eau 6 min avant la fin.` : ''),
          `${v.cut} ${p.cut}`.trim(),
          ...(inWater ? [] : [`Faites revenir ${v.le} ${v.cook} min dans une sauteuse avec l'huile.`]),
          pk === 'poulet' ? `Faites dorer le poulet 6 min ${inWater ? 'dans une sauteuse' : 'avec les légumes'}.` : pk === 'saumon' ? 'Ajoutez le saumon dans la sauteuse avec la crème et laissez cuire 4 min à feu doux.' : 'Versez la crème dans la sauteuse et chauffez 2 min.',
          `Égouttez les pâtes, mélangez-les avec la sauce${pk === 'jambon' || pk === 'thon' ? ' et ' + (pk === 'jambon' ? 'le jambon' : 'le thon') : ''}${pk === 'poulet' || pk === 'saumon' ? '' : ''} et l'emmental. Salez, poivrez et servez.`],
        k: 'Une sauce crémeuse aide à faire accepter les légumes verts.'
      });
    }
  }

  /* 4. Gratins de pâtes (four ou air fryer) */
  for (const vk of ['brocoli', 'choufleur', 'courgette', 'epinards', 'poireau', 'champignons', 'butternut']) {
    for (const pk of ['jambon', 'thon', 'poulet', 'fromage']) {
      const p = P[pk], v = V[vk];
      add({
        id: ids('gratin', pk, vk), n: `Gratin de pâtes ${v.aux} et ${p.a}`, t: 'soir', p: p.p, prep: 15, cuis: 25, eq: [['four', 'airfryer'], ['plaques']],
        leg: legOf(v), fec: 'Pâtes', fam: 'gratin', m: v.m,
        i: [['pâtes (penne, coquillettes…)', 500, 'g'], vq(v), ...(pk === 'fromage' ? [] : [[p.ing, p.q, p.u]]), ['lait demi-écrémé', 500, 'ml'], ['farine', 40, 'g'], ['beurre', 40, 'g'], ['emmental râpé', 150, 'g'], ['muscade', 1, 'pincee']],
        e: ['Préchauffez le four à 200 °C.',
          `${v.cut} Faites cuire les pâtes et les légumes ensemble 8 min dans l'eau bouillante salée, puis égouttez.`,
          ...(pk === 'poulet' ? ['Coupez le poulet en dés et faites-le dorer 6 min dans une poêle.'] : p.cut ? [p.cut] : []),
          'Béchamel : faites fondre le beurre, ajoutez la farine et mélangez 1 min. Versez le lait petit à petit en fouettant jusqu\'à ce que la sauce épaississe (5 min). Salez, ajoutez la muscade.',
          `Mélangez pâtes, légumes${pk === 'fromage' ? '' : ', ' + (pk === 'jambon' ? 'jambon' : pk === 'thon' ? 'thon' : 'poulet')} et béchamel dans un plat. Couvrez d'emmental.`,
          'Enfournez 15 min, jusqu\'à ce que le dessus soit doré.'],
        alt: {
          airfryer: ['Suivez les étapes 2 à 5 de la recette classique, dans un plat qui rentre dans le panier.', "Faites gratiner à l'air fryer 12 min à 180 °C."],
          airfryerNote: AF,
          thermomix: ['Préchauffez le four à 200 °C.',
            `${v.cut} Faites cuire les pâtes et les légumes ensemble 8 min dans l'eau bouillante salée, puis égouttez.`,
            ...(pk === 'poulet' ? ['Coupez le poulet en dés et faites-le dorer 6 min dans une poêle.'] : p.cut ? [p.cut] : []),
            'Béchamel au Thermomix : mettez le lait, la farine, le beurre, le sel et la muscade dans le bol : 7 min / 90 °C / vitesse 4.',
            `Mélangez pâtes, légumes${pk === 'fromage' ? '' : ', ' + (pk === 'jambon' ? 'jambon' : pk === 'thon' ? 'thon' : 'poulet')} et béchamel dans un plat. Couvrez d'emmental.`,
            'Enfournez 15 min, jusqu\'à ce que le dessus soit doré.'],
          thermomixNote: TM
        }
      });
    }
  }

  /* 5. Veloutés et leur accompagnement */
  const ACC = [
    { k: 'tartines', p: 'vege', n: 'et tartines gratinées au fromage', ing: [['baguette', 2, 'p'], ['emmental râpé', 150, 'g']], step: "Coupez les baguettes en tartines, parsemez-les d'emmental et faites-les gratiner 5 min au four (ou 2 min à la poêle, à couvert).", fec: 'Pommes de terre, pain' },
    { k: 'croque', p: 'viande', n: 'et croque-monsieur', ing: [['pain de mie (tranche)', 12, 'p'], ['jambon blanc (tranche)', 3, 'p'], ['emmental râpé', 120, 'g'], ['beurre', 30, 'g']], step: 'Garnissez le pain de mie de jambon et d\'emmental, beurrez l\'extérieur et faites dorer 3 min de chaque côté à la poêle.', fec: 'Pommes de terre, pain de mie' },
    { k: 'oeufs', p: 'oeuf', n: ', œufs mollets et mouillettes', ing: [['œufs', 6, 'p'], ['baguette', 1, 'p']], step: "Plongez les œufs 6 min dans l'eau bouillante, passez-les sous l'eau froide et écalez-les. Coupez le pain en mouillettes.", fec: 'Pommes de terre, pain' }
  ];
  const SOUPV = { potiron: 1500, butternut: 1500, carotte: 1000, poireau: 5, courgette: 1200, choufleur: 1, petitspois: 800, brocoli: 900, panais: 700 };
  for (const vk of Object.keys(SOUPV)) {
    for (const acc of ACC) {
      const v = V[vk];
      const vIng = [v.ing, SOUPV[vk], v.u];
      const extraV = vk === 'panais' ? [['carotte', 400, 'g']] : [];
      add({
        id: ids('veloute', vk, acc.k), n: `Velouté ${v.de} ${acc.n}`.replace(' ,', ','), t: 'soir', p: acc.p, prep: 15, cuis: 25, eq: [['plaques'], ['mixeur', 'thermomix']],
        leg: legOf(v) + (extraV.length ? ', Carottes' : ''), fec: acc.fec, fam: 'soupe', m: v.m,
        i: [vIng, ...extraV, ['pomme de terre', 400, 'g'], ['oignon', 1, 'p'], ['bouillon de légumes (cube)', 1, 'p'], ['crème fraîche légère', 100, 'ml'], ...acc.ing],
        e: [`${v.cut} Épluchez les pommes de terre et coupez-les en cubes. Émincez l'oignon.`,
          "Mettez le tout dans une grande casserole, couvrez juste d'eau et ajoutez le cube de bouillon.",
          'Laissez cuire 20 min à frémissement.',
          acc.step,
          'Mixez la soupe avec la crème. Salez, poivrez et servez bien chaud.'],
        k: 'Un velouté bien lisse se boit même chez les enfants qui boudent les légumes.',
        alt: {
          cookeo: [`${v.cut} Épluchez les pommes de terre et coupez-les en cubes. Émincez l'oignon.`,
            "Mode « Dorer » : faites revenir l'oignon 2 min avec un filet d'huile.",
            "Ajoutez les légumes, les pommes de terre, le cube et de l'eau juste à hauteur, sans dépasser le repère maximum. Fermez et lancez la cuisson sous pression 15 min.",
            acc.step,
            'Mixez la soupe avec la crème, salez, poivrez et servez.'],
          cookeoNote: CK,
          thermomix: [`${v.cut} Épluchez les pommes de terre et coupez-les en cubes.`,
            "Mettez l'oignon coupé en 4 dans le bol : 5 s / vitesse 5. Ajoutez un filet d'huile : 3 min / 120 °C / vitesse 1.",
            "Ajoutez les légumes, les pommes de terre, le cube et de l'eau juste à hauteur, sans dépasser le repère 2,2 L : 25 min / 100 °C / vitesse 1.",
            acc.step,
            'Ajoutez la crème et mixez 1 min en montant progressivement de la vitesse 5 à la vitesse 10. Salez, poivrez et servez.'],
          thermomixNote: TM
        }
      });
    }
  }

  /* 6. Frittatas (omelettes épaisses) */
  for (const vk of ['courgette', 'poireau', 'epinards', 'champignons', 'petitspois', 'poivron', 'brocoli', 'tomatescerises']) {
    for (const sk of ['pdt', 'pain']) {
      const v = V[vk];
      add({
        id: ids('frittata', vk, sk), n: `Frittata ${v.aux} et à l'emmental, ${sk === 'pdt' ? 'pommes de terre sautées' : 'pain et salade verte'}`, t: 'soir', p: 'oeuf', prep: 15, cuis: 20, eq: [['plaques']],
        leg: legOf(v) + (sk === 'pain' ? ', Salade' : ''), fec: sk === 'pdt' ? 'Pommes de terre' : 'Pain', fam: 'omelette', m: v.m,
        i: [['œufs', 10, 'p'], vq(v, 0.7), ['emmental râpé', 100, 'g'], ...(sk === 'pdt' ? [['pomme de terre', 900, 'g']] : [['baguette', 2, 'p'], ['salade verte', 1, 'p'], ['vinaigre', 1, 'cs']]), ["huile d'olive", 3, 'cs']],
        e: [...(sk === 'pdt' ? ["Épluchez les pommes de terre, coupez-les en petits cubes et faites-les dorer 15 min dans une poêle avec 2 cuillères d'huile, à couvert les 5 premières minutes."] : []),
          `${v.cut} Faites-les revenir ${v.cook} min dans une grande poêle avec 1 cuillère d'huile.`,
          "Battez les œufs avec l'emmental, du sel et du poivre. Versez sur les légumes.",
          "Laissez cuire 8 à 10 min à feu doux et à couvert, jusqu'à ce que le dessus soit pris.",
          sk === 'pdt' ? 'Servez la frittata coupée en parts avec les pommes de terre.' : 'Servez la frittata coupée en parts avec le pain et la salade assaisonnée.'],
        k: "Coupée en parts comme un gâteau, la frittata plaît beaucoup aux enfants."
      });
    }
  }

  /* 7. Poisson au four, légumes et féculent */
  const FISHV = ['carotte', 'courgette', 'brocoli', 'haricotsverts', 'poireau', 'tomatescerises', 'butternut', 'choufleur', 'epinards'];
  const FISHS = ['riz', 'pdt', 'semoule', 'quinoa'];
  ['cabillaud', 'saumon', 'truite'].forEach((pk, pi) => FISHV.forEach((vk, vi) => {
    const p = P[pk], v = V[vk], s = S[FISHS[(vi + pi) % FISHS.length]];
    const roast = !['epinards', 'haricotsverts', 'brocoli'].includes(vk);
    add({
      id: ids('poissonfour', pk, vk), n: `${cap(p.nom)} au four ${v.aux}, ${s.nom}`, t: 'soir', p: 'poisson', gras: p.gras, prep: 10, cuis: 25, eq: [['four', 'airfryer'], ['plaques']],
      leg: legOf(v), fec: cap(s.nom), fam: 'poissonfour', m: v.m,
      i: [[p.ing, p.q, p.u], vq(v), [s.ing, s.q, 'g'], ...(s.extra || []), ['citron', 1, 'p'], ["huile d'olive", 3, 'cs'], ['herbes de Provence', 1, 'cc']],
      e: ['Préchauffez le four à 200 °C.',
        s.cook,
        roast ? `${v.cut} Étalez-les dans un plat, arrosez de 2 cuillères d'huile, salez et enfournez 10 min.`
          : `${v.cut} Faites-les cuire ${v.cook} min dans l'eau bouillante salée (ou à la poêle avec un filet d'huile pour les épinards).`,
        `Posez le poisson ${roast ? 'sur les légumes' : 'dans un plat huilé'}, ajoutez les herbes, quelques rondelles de citron, sel et un filet d'huile. Enfournez 12 à 15 min.`,
        'Servez avec un filet de citron.'],
      k: 'Émiettez le poisson et retirez les arêtes pour les enfants.',
      alt: {
        airfryer: [s.cook,
          roast ? `${v.cut} Mélangez-les avec 2 cuillères d'huile et du sel, puis faites-les cuire 8 min à 180 °C à l'air fryer.` : `${v.cut} Faites-les cuire ${v.cook} min dans l'eau bouillante salée.`,
          `Ajoutez le poisson avec les herbes, le citron et un filet d'huile : 10 min à 180 °C.`,
          'Servez avec un filet de citron.'],
        airfryerNote: AF
      }
    });
  }));

  /* 8. Plaque au four : tout cuit ensemble */
  const ROAST = [['carotte', 'courgette'], ['courgette', 'poivron'], ['carotte', 'butternut'], ['potiron', 'carotte'], ['panais', 'carotte'], ['choufleur', 'carotte'], ['brocoli', 'carotte'], ['tomatescerises', 'courgette'], ['poireau', 'carotte']];
  const PLAQUEP = {
    poulet: { p: 'viande', label: 'poulet', ing: [['blancs de poulet', 700, 'g']], prep: 'Coupez le poulet en gros morceaux et mélangez-le avec 1 cuillère d\'huile et le paprika.', t: 18 },
    saucisse: { p: 'viande', label: 'saucisses de volaille', ing: [['saucisses de volaille', 8, 'p']], prep: 'Piquez les saucisses à la fourchette.', t: 20 },
    boulettes: { p: 'viande', label: 'boulettes de bœuf', ing: [['bœuf haché 5 %', 600, 'g']], prep: 'Formez {24} petites boulettes avec la viande salée et poivrée.', t: 15 },
    poischiches: { p: 'vege', label: 'pois chiches croustillants', ing: [['pois chiches (conserve)', 500, 'g'], ['feta', 150, 'g']], prep: "Rincez et séchez les pois chiches, mélangez-les avec 1 cuillère d'huile et le paprika. Émiettez la feta au moment de servir.", t: 18 }
  };
  for (const [pk, pd] of Object.entries(PLAQUEP)) {
    for (const pair of ROAST) {
      const [v1, v2] = pair.map(x => V[x]);
      add({
        id: ids('plaque', pk, pair.join('-')), n: `Plaque au four : ${pd.label}, ${v1.nom} et ${v2.nom} rôtis, pommes de terre`, t: 'soir', p: pd.p, prep: 15, cuis: 35, eq: [['four', 'airfryer']],
        leg: legOf(v1, v2), fec: 'Pommes de terre', fam: 'plaque', m: inter(v1.m, v2.m),
        i: [...pd.ing, vq(v1, 0.6), vq(v2, 0.6), ['pomme de terre', 1000, 'g'], ["huile d'olive", 4, 'cs'], ['paprika doux', 1, 'cc'], ['herbes de Provence', 1, 'cc']],
        e: ['Préchauffez le four à 210 °C.',
          `Lavez les pommes de terre et coupez-les en petits quartiers, sans les éplucher. ${v1.cut} ${v2.cut}`,
          "Étalez pommes de terre et légumes sur une grande plaque, arrosez de 3 cuillères d'huile, ajoutez les herbes et le sel, mélangez. Enfournez 15 min.",
          pd.prep,
          `Ajoutez-les sur la plaque et poursuivez la cuisson ${pd.t} min, en remuant à mi-cuisson.`,
          'Servez directement sur la plaque.'],
        k: "Un seul plat, peu de vaisselle : idéal les soirs chargés.",
        alt: {
          airfryer: [`Lavez les pommes de terre et coupez-les en petits quartiers. ${v1.cut} ${v2.cut}`,
            "Mélangez pommes de terre et légumes avec 3 cuillères d'huile, les herbes et le sel. Faites-les cuire 12 min à 190 °C à l'air fryer.",
            pd.prep,
            `Ajoutez-les dans le panier et poursuivez ${Math.round(pd.t * 0.8)} min à 190 °C, en secouant à mi-cuisson.`],
          airfryerNote: AF
        }
      });
    }
  }

  /* 9. Quiches */
  for (const vk of ['poireau', 'courgette', 'epinards', 'brocoli', 'champignons', 'tomatescerises', 'butternut']) {
    for (const pk of ['jambon', 'saumon', 'thon', 'fromage']) {
      const v = V[vk], p = P[pk];
      add({
        id: ids('quiche', vk, pk), n: `Quiche ${v.aux} et ${p.a}, salade verte`, t: 'soir', p: pk === 'fromage' ? 'oeuf' : p.p, gras: p.gras, prep: 15, cuis: 35, eq: [['four', 'airfryer'], ['plaques']],
        leg: legOf(v) + ', Salade', fec: 'Pâte brisée', fam: 'quiche', m: v.m,
        i: [['pâte brisée', 2, 'p'], vq(v, 0.8), ...(pk === 'fromage' ? [] : [[p.ing, Math.round(p.q * 0.6), p.u]]), ['œufs', 6, 'p'], ['crème fraîche légère', 300, 'ml'], ['lait demi-écrémé', 200, 'ml'], ['emmental râpé', 120, 'g'], ['salade verte', 1, 'p'], ['muscade', 1, 'pincee']],
        e: ['Préchauffez le four à 190 °C. Déroulez les pâtes dans les moules avec leur papier.',
          `${v.cut} Faites-les revenir ${v.cook} min dans une poêle avec un filet d'huile. ${p.cut}`.trim(),
          'Battez les œufs avec la crème, le lait, la muscade, le sel et le poivre.',
          `Répartissez les légumes${pk === 'fromage' ? '' : ' et ' + (pk === 'jambon' ? 'le jambon' : pk === 'thon' ? 'le thon' : 'le saumon')} sur les pâtes, versez l'appareil et parsemez d'emmental.`,
          'Enfournez 35 min (rien à faire pendant la cuisson).',
          'Servez avec la salade verte.'],
        alt: {
          airfryer: ['Suivez les étapes 2 à 4 dans un moule qui rentre dans le panier (une quiche à la fois).', "Faites cuire chaque quiche 25 à 28 min à 170 °C à l'air fryer."],
          airfryerNote: AF
        }
      });
    }
  }

  /* ======================= DIMANCHES MIDI ======================= */

  /* 10. Mijotés */
  const MIJP = {
    dinde: { ing: [['sauté de dinde', 900, 'g']], de: 'de dinde', cl: 40, ck: 10 },
    poulet: { ing: [['cuisses de poulet', 6, 'p']], de: 'de poulet', cl: 45, ck: 15 },
    boeuf: { ing: [['bœuf à braiser', 900, 'g']], de: 'de bœuf', cl: 120, ck: 35 },
    porc: { ing: [['sauté de porc', 900, 'g']], de: 'de porc', cl: 60, ck: 20 }
  };
  const MIJV = [['carotte', 'champignons'], ['carotte', 'petitspois'], ['carotte', 'potiron'], ['carotte', 'poireau'], ['courgette', 'poivron'], ['carotte', 'haricotsverts']];
  const MIJS = ['puree', 'riz', 'pates', 'pdt'];
  Object.entries(MIJP).forEach(([pk, pd], pi) => MIJV.forEach((pair, vi) => {
    const [v1, v2] = pair.map(x => V[x]);
    const s = S[MIJS[(vi + pi) % MIJS.length]];
    const fragile = ['petitspois', 'haricotsverts', 'champignons', 'courgette', 'poivron'].includes(pair[1]);
    add({
      id: ids('mijote', pk, pair.join('-')), n: `Mijoté ${pd.de} ${v1.aux} et ${v2.aux}, ${s.nom}`, t: 'dim', p: 'viande', prep: 20, cuis: pd.cl, eq: [['plaques']],
      leg: legOf(v1, v2), fec: cap(s.nom), fam: 'mijote', m: inter(v1.m, v2.m),
      i: [...pd.ing, vq(v1, 0.7), vq(v2, 0.7), ['oignon', 2, 'p'], ['farine', 2, 'cs'], ['bouillon de volaille (cube)', 1, 'p'], ['herbes de Provence', 1, 'cc'], ['huile de tournesol', 2, 'cs'], [s.ing, s.q, 'g'], ...(s.extra || []), ['salade verte', 1, 'p']],
      e: [`Coupez la viande en morceaux si besoin. Émincez les oignons. ${v1.cut} ${v2.cut}`,
        "Dans une cocotte, faites dorer la viande 5 min dans l'huile, puis ajoutez les oignons 3 min.",
        'Saupoudrez de farine, mélangez 1 min.',
        `Ajoutez ${v1.le}${fragile ? '' : ' et ' + v2.le}, le cube de bouillon, les herbes et {600 ml} d'eau. Couvrez et laissez mijoter ${pd.cl} min à feu doux.`,
        ...(fragile ? [`Ajoutez ${v2.le} 15 min avant la fin.`] : []),
        s.cook,
        'Servez avec une salade verte.'],
      k: 'Les mijotés sont encore meilleurs réchauffés : parfait pour les restes du dimanche soir.',
      alt: {
        cookeo: [`Coupez la viande en morceaux si besoin. Émincez les oignons. ${v1.cut} ${v2.cut}`,
          "Mode « Dorer » : faites dorer la viande 5 min dans l'huile, ajoutez les oignons 2 min, puis la farine 1 min.",
          `Ajoutez les légumes, le cube, les herbes et {400 ml} d'eau. Fermez et lancez la cuisson sous pression ${pd.ck} min.`,
          s.cook,
          'Servez avec une salade verte.'],
        cookeoNote: CK,
        thermomix: [`Coupez la viande en morceaux si besoin. ${v1.cut} ${v2.cut}`,
          "Mettez les oignons coupés en 4 dans le bol : 5 s / vitesse 5. Ajoutez l'huile : 3 min / 120 °C / vitesse 1.",
          "Ajoutez la viande et la farine : 5 min / 120 °C / sens inverse / vitesse cuillère.",
          `Ajoutez les légumes, le cube, les herbes et {400 ml} d'eau : ${Math.max(40, pd.cl)} min / 98 °C / sens inverse / vitesse cuillère, gobelet retiré et panier de cuisson posé sur le couvercle (pour éviter les projections).`,
          s.cook,
          'Servez avec une salade verte.'],
        thermomixNote: TM + ' Pour 6 portions, le bol est très plein : faites la recette en 2 fois, ou réduisez à 4 portions.'
      }
    });
  }));

  /* 11. Parmentiers à la purée de légumes */
  const PARMP = {
    boeuf: { p: 'viande', ing: [['bœuf haché 5 %', 600, 'g']], de: 'de bœuf', step: "Faites revenir l'oignon 3 min, ajoutez le bœuf, émiettez-le et faites cuire 7 min. Salez, poivrez." },
    cabillaud: { p: 'poisson', ing: [['filets de cabillaud (ou colin)', 700, 'g'], ['crème fraîche légère', 100, 'ml']], de: 'de cabillaud', step: "Faites pocher le poisson 8 min dans de l'eau frémissante salée, égouttez-le, émiettez-le et mélangez-le avec la crème." },
    saumon: { p: 'poisson', gras: 1, ing: [['pavés de saumon', 650, 'g'], ['crème fraîche légère', 100, 'ml']], de: 'de saumon', step: "Faites pocher le saumon 8 min dans de l'eau frémissante salée, retirez la peau, émiettez-le et mélangez-le avec la crème." },
    lentilles: { p: 'vege', ing: [['lentilles vertes cuites (conserve)', 800, 'g'], ['coulis de tomate', 300, 'ml']], de: 'végétarien aux lentilles', step: "Faites revenir l'oignon 3 min, ajoutez les lentilles rincées et le coulis, laissez cuire 5 min." }
  };
  for (const [pk, pd] of Object.entries(PARMP)) {
    for (const vk of ['carotte', 'potiron', 'butternut', 'panais', 'choufleur', 'brocoli']) {
      const v = V[vk];
      add({
        id: ids('parmentier', pk, vk), n: `Parmentier ${pd.de} à la purée ${v.de}`.replace('purée de a', "purée d'a"), t: 'dim', p: pd.p, gras: pd.gras, prep: 25, cuis: 30, eq: [['four', 'airfryer'], ['plaques']],
        leg: legOf(v) + ', Salade', fec: 'Pommes de terre', fam: 'parmentier', m: v.m,
        i: [...pd.ing, vq(v, 0.8), ['pomme de terre', 1000, 'g'], ['oignon', 1, 'p'], ['lait demi-écrémé', 250, 'ml'], ['beurre', 40, 'g'], ['emmental râpé', 100, 'g'], ['salade verte', 1, 'p']],
        e: [`Épluchez les pommes de terre et coupez-les en morceaux. ${v.cut} Faites-les cuire ensemble 20 min dans l'eau bouillante salée.`,
          pd.step,
          'Préchauffez le four à 200 °C.',
          'Égouttez et écrasez pommes de terre et légumes avec le lait chaud et le beurre.',
          "Dans un plat, étalez la garniture, couvrez de purée et parsemez d'emmental.",
          'Enfournez 20 min. Servez avec la salade verte.'],
        k: "La purée colorée cache les légumes : les enfants la mangent sans discuter.",
        alt: {
          airfryer: ['Suivez les étapes 1, 2, 4 et 5 de la recette classique, dans un plat qui rentre dans le panier.', "Faites gratiner 15 min à 180 °C à l'air fryer."],
          airfryerNote: AF
        }
      });
    }
  }

  /* 12. Lasagnes */
  const LASP = {
    boeuf: { p: 'viande', ing: [['bœuf haché 5 %', 600, 'g'], ['coulis de tomate', 700, 'ml']], n: 'au bœuf', step: "Faites revenir l'oignon 3 min, ajoutez le bœuf 5 min, puis le coulis. Laissez mijoter 10 min." },
    poulet: { p: 'viande', ing: [['blancs de poulet', 600, 'g'], ['crème fraîche légère', 200, 'ml']], n: 'au poulet', step: "Coupez le poulet en petits dés, faites-le dorer 6 min avec l'oignon, puis ajoutez la crème." },
    saumon: { p: 'poisson', gras: 1, ing: [['pavés de saumon', 600, 'g']], n: 'au saumon', step: 'Retirez la peau du saumon et coupez-le en petits dés (il cuira au four).' },
    ricotta: { p: 'vege', ing: [['ricotta', 400, 'g'], ['coulis de tomate', 500, 'ml']], n: 'végétariennes à la ricotta', step: "Mélangez la ricotta avec un peu de sel et de muscade. Faites chauffer le coulis avec l'oignon 5 min." }
  };
  for (const [pk, pd] of Object.entries(LASP)) {
    for (const vk of ['courgette', 'epinards', 'butternut', 'champignons', 'carotte', 'poireau']) {
      const v = V[vk];
      add({
        id: ids('lasagnes', pk, vk), n: pk === 'ricotta' ? `Lasagnes végétariennes ${v.aux} et à la ricotta` : `Lasagnes ${pd.n} et ${v.aux}`, t: 'dim', p: pd.p, gras: pd.gras, prep: 30, cuis: 40, eq: [['four'], ['plaques']],
        leg: legOf(v) + ', Salade', fec: 'Pâtes', fam: 'lasagne', m: v.m,
        i: [...pd.ing, vq(v), ['oignon', 1, 'p'], ['feuilles de lasagne', 300, 'g'], ['lait demi-écrémé', 750, 'ml'], ['beurre', 60, 'g'], ['farine', 60, 'g'], ['emmental râpé', 150, 'g'], ['muscade', 1, 'pincee'], ['salade verte', 1, 'p'], ["huile d'olive", 1, 'cs']],
        e: [`${v.cut} Faites-les revenir ${v.cook} min dans une sauteuse avec l'huile.`,
          pd.step,
          "Béchamel : faites fondre le beurre, ajoutez la farine, mélangez 1 min. Versez le lait petit à petit en fouettant jusqu'à épaississement (5 min). Salez, ajoutez la muscade.",
          'Préchauffez le four à 180 °C.',
          'Dans un grand plat : béchamel, feuilles de lasagne, garniture, légumes, béchamel. Recommencez 3 fois et terminez par la béchamel et l\'emmental.',
          'Enfournez 40 min. Laissez reposer 5 min et servez avec la salade verte.'],
        k: 'Les enfants peuvent monter les couches de lasagnes.'
      });
    }
  }

  /* 13. Rôtis du dimanche */
  const ROTIP = {
    poulet: { ing: [['poulet entier (1,8 kg)', 1, 'p'], ['beurre', 30, 'g']], n: 'Poulet rôti', t: 75, step: "Posez le poulet au centre des légumes, badigeonnez-le de beurre, salez, poivrez. Enfournez 1 h 15 en l'arrosant toutes les 20 min." },
    dinde: { ing: [['rôti de dinde', 1000, 'g']], n: 'Rôti de dinde', t: 55, step: 'Posez le rôti sur les légumes avec un filet d\'huile et les herbes. Enfournez 55 min en l\'arrosant de temps en temps.' },
    porc: { ing: [['rôti de porc', 1000, 'g']], n: 'Rôti de porc', t: 60, step: 'Posez le rôti sur les légumes avec un filet d\'huile et les herbes. Enfournez 1 h en l\'arrosant de temps en temps.' }
  };
  const ROTIV = [['carotte', 'panais'], ['carotte', 'butternut'], ['carotte', 'courgette'], ['potiron', 'carotte'], ['tomatescerises', 'courgette'], ['choufleur', 'carotte']];
  Object.entries(ROTIP).forEach(([pk, pd], pi) => ROTIV.forEach((pair, vi) => {
    const [v1, v2] = pair.map(x => V[x]);
    const grenaille = (vi + pi) % 2 === 0;
    add({
      id: ids('roti', pk, pair.join('-')), n: `${pd.n}, ${v1.nom} et ${v2.nom} rôtis, ${grenaille ? 'pommes de terre grenaille' : 'purée maison'}`, t: 'dim', p: 'viande', prep: 20, cuis: pd.t, eq: [['four'], ['plaques']],
      leg: legOf(v1, v2), fec: 'Pommes de terre', fam: 'roti', m: inter(v1.m, v2.m),
      i: [...pd.ing, vq(v1, 0.7), vq(v2, 0.7), ['oignon', 2, 'p'], ['ail (gousse)', 3, 'p'], ['herbes de Provence', 2, 'cc'], ["huile d'olive", 3, 'cs'], ...(grenaille ? [['pomme de terre grenaille', 1200, 'g']] : [['pomme de terre', 1400, 'g'], ['lait demi-écrémé', 250, 'ml'], ['beurre', 30, 'g']])],
      e: ['Préchauffez le four à 200 °C.',
        `${v1.cut} ${v2.cut} Coupez les oignons en quartiers.${grenaille ? ' Lavez les grenailles.' : ''}`,
        `Mettez les légumes${grenaille ? ' et les grenailles' : ''} dans un grand plat avec l'huile, l'ail, les herbes et le sel. Mélangez.`,
        pd.step,
        ...(grenaille ? [] : ["Pendant la cuisson, faites cuire les pommes de terre épluchées 20 min dans l'eau salée, puis écrasez-les avec le lait chaud et le beurre."]),
        'Laissez reposer la viande 10 min avant de la découper. Servez avec les légumes.'],
      k: 'Gardez la viande restante : elle servira pour les restes du dimanche soir.'
    });
  }));

  /* 14. Couscous du dimanche */
  const COUSP = {
    poulet: { p: 'viande', ing: [['cuisses de poulet', 6, 'p']], n: 'au poulet', step: 'Faites dorer les cuisses de poulet 8 min dans la cocotte avec l\'huile.', ck: 15 },
    boulettes: { p: 'viande', ing: [['bœuf haché 5 %', 600, 'g']], n: 'aux boulettes de bœuf', step: 'Formez {24} boulettes avec la viande salée, faites-les dorer 5 min dans la cocotte, puis réservez-les (remettez-les 10 min avant la fin).', ck: 10 },
    vege: { p: 'vege', ing: [['pois chiches (conserve)', 800, 'g']], n: 'aux légumes et pois chiches', step: 'Rincez les pois chiches (ils seront ajoutés 10 min avant la fin).', ck: 8 }
  };
  const COUSV = [['courgette', 'poivron'], ['potiron', 'poireau'], ['butternut', 'petitspois']];
  for (const [pk, pd] of Object.entries(COUSP)) {
    for (const pair of COUSV) {
      const [v1, v2] = pair.map(x => V[x]);
      add({
        id: ids('couscous', pk, pair.join('-')), n: `Couscous ${pd.n}, carottes, ${v1.nom} et ${v2.nom}`, t: 'dim', p: pd.p, prep: 25, cuis: 45, eq: [['plaques']],
        leg: 'Carottes, ' + legOf(v1, v2), fec: 'Semoule', fam: 'couscous', m: inter(v1.m, v2.m),
        i: [...pd.ing, ['carotte', 500, 'g'], vq(v1, 0.6), vq(v2, 0.6), ['oignon', 2, 'p'], ['tomates concassées (conserve)', 400, 'g'], ['cumin', 2, 'cc'], ['paprika doux', 1, 'cc'], ['bouillon de légumes (cube)', 2, 'p'], ["huile d'olive", 3, 'cs'], ['semoule de blé', 500, 'g'], ['beurre', 30, 'g']],
        e: [`Épluchez les carottes et coupez-les en tronçons. ${v1.cut} ${v2.cut} Émincez les oignons.`,
          pd.step,
          'Ajoutez les oignons et les épices dans la cocotte, faites revenir 3 min.',
          "Ajoutez les carottes, les tomates, les cubes et {1500 ml} d'eau. Laissez mijoter 25 min.",
          `Ajoutez ${v1.le} et ${v2.le}${pk === 'vege' ? ' et les pois chiches' : ''}, laissez cuire encore 15 min.`,
          "Semoule : versez le même volume d'eau bouillante salée sur la semoule avec le beurre, couvrez 5 min et égrainez.",
          'Servez la semoule avec les légumes et beaucoup de bouillon.'],
        alt: {
          cookeo: [`Épluchez les carottes et coupez-les en tronçons. ${v1.cut} ${v2.cut} Émincez les oignons.`,
            `Mode « Dorer » : ${pk === 'vege' ? "faites revenir les oignons et les épices 3 min dans l'huile" : (pk === 'poulet' ? 'faites dorer le poulet' : 'faites dorer les boulettes') + " 5 min dans l'huile, puis ajoutez les oignons et les épices 2 min"}.`,
            `Ajoutez tous les légumes, ${pk === 'vege' ? 'les pois chiches, ' : ''}les tomates, les cubes et {800 ml} d'eau sans dépasser le repère maximum. Fermez et lancez la cuisson sous pression ${pd.ck} min.`,
            "Semoule : versez le même volume d'eau bouillante salée sur la semoule avec le beurre, couvrez 5 min et égrainez."],
          cookeoNote: CK
        }
      });
    }
  }

  /* ======================= MIDIS EN 15 MINUTES ======================= */
  const CRUD = [
    { k: 'ete', m: M(6, 9), n: 'tomates et concombre', ing: [['tomate', 4, 'p'], ['concombre', 1, 'p']], cut: 'Coupez les tomates et le concombre en dés.', leg: 'Tomates, concombre' },
    { k: 'hiver', m: M(10, 5), n: 'carottes râpées et maïs', ing: [['carotte', 400, 'g'], ['maïs (conserve)', 300, 'g']], cut: 'Râpez les carottes et égouttez le maïs.', leg: 'Carottes, maïs' }
  ];

  /* 15. Salades composées */
  const SALS = {
    pates: { ing: 'pâtes (penne, coquillettes…)', q: 500, n: 'pâtes', cook: "Faites cuire les pâtes 10 min dans l'eau bouillante salée, puis rincez-les à l'eau froide.", c: 10 },
    riz: { ing: 'riz basmati', q: 400, n: 'riz', cook: "Faites cuire le riz 11 min dans l'eau bouillante salée, puis rincez-le à l'eau froide.", c: 11 },
    semoule: { ing: 'semoule de blé', q: 400, n: 'semoule', cook: "Versez {400 ml} d'eau bouillante salée sur la semoule, couvrez 5 min puis égrainez.", c: 5 },
    quinoa: { ing: 'quinoa', q: 400, n: 'quinoa', cook: "Faites cuire le quinoa rincé 12 min dans 2 fois son volume d'eau salée, puis rincez à l'eau froide.", c: 12 },
    boulgour: { ing: 'boulgour', q: 400, n: 'boulgour', cook: "Faites cuire le boulgour 12 min dans 2 fois son volume d'eau salée, puis rincez à l'eau froide.", c: 12 },
    lentilles: { ing: 'lentilles vertes cuites (conserve)', q: 800, n: 'lentilles', cook: 'Rincez et égouttez les lentilles.', c: 0 }
  };
  const SALP = {
    thon: { p: 'poisson', ing: [['thon au naturel (conserve)', 300, 'g']], a: 'au thon', step: 'Ajoutez le thon émietté.' },
    oeufs: { p: 'oeuf', ing: [['œufs', 6, 'p']], a: 'aux œufs durs', step: "Faites cuire les œufs 10 min dans l'eau bouillante en même temps, écalez-les et coupez-les en quartiers." },
    feta: { p: 'vege', ing: [['feta', 200, 'g']], a: 'à la feta', step: 'Ajoutez la feta en dés.' },
    poischiches: { p: 'vege', ing: [['pois chiches (conserve)', 400, 'g']], a: 'aux pois chiches', step: 'Ajoutez les pois chiches rincés.' },
    mozzarella: { p: 'vege', ing: [['mozzarella (boule)', 2, 'p']], a: 'à la mozzarella', step: 'Ajoutez la mozzarella en dés.' }
  };
  for (const [sk, s] of Object.entries(SALS)) {
    for (const [pk, pd] of Object.entries(SALP)) {
      if (sk === 'lentilles' && (pk === 'mozzarella' || pk === 'poischiches')) continue;
      for (const c of CRUD) {
        add({
          id: ids('salade', sk, pk, c.k), n: `Salade de ${s.n} ${pd.a}, ${c.n}`, t: 'midi', p: pd.p, prep: 4, cuis: Math.max(s.c, pk === 'oeufs' ? 10 : 0), eq: s.c ? [['plaques']] : (pk === 'oeufs' ? [['plaques']] : []),
          leg: c.leg, fec: cap(s.n), fam: 'salade-' + sk, m: c.m,
          i: [[s.ing, s.q, 'g'], ...pd.ing, ...c.ing, ["huile d'olive", 4, 'cs'], ['vinaigre', 2, 'cs'], ['moutarde', 1, 'cc']],
          e: [s.cook, c.cut, 'Préparez la vinaigrette : huile, vinaigre, moutarde, sel et poivre.', `Mélangez le tout avec la vinaigrette. ${pd.step}`]
        });
      }
    }
  }

  /* 16. Wraps */
  const WRAPP = {
    thon: { p: 'poisson', ing: [['thon au naturel (conserve)', 300, 'g'], ['fromage frais (type carré frais)', 150, 'g']], n: 'au thon', step: 'Écrasez le thon avec le fromage frais.' },
    oeufs: { p: 'oeuf', ing: [['œufs', 6, 'p'], ['fromage frais (type carré frais)', 150, 'g']], n: 'aux œufs durs', step: "Faites cuire les œufs 10 min dans l'eau bouillante, écalez-les et écrasez-les avec le fromage frais." },
    poischiches: { p: 'vege', ing: [['pois chiches (conserve)', 400, 'g'], ['fromage frais (type carré frais)', 150, 'g'], ['citron', 1, 'p']], n: 'aux pois chiches écrasés', step: 'Écrasez les pois chiches rincés avec le fromage frais et le jus du citron.' },
    haricots: { p: 'vege', ing: [['haricots rouges (conserve)', 400, 'g'], ['emmental râpé', 150, 'g']], n: 'aux haricots rouges et fromage', step: "Écrasez les haricots rouges rincés à la fourchette et ajoutez l'emmental." }
  };
  for (const [pk, pd] of Object.entries(WRAPP)) {
    for (const c of CRUD) {
      add({
        id: ids('wrap', pk, c.k), n: `Wraps ${pd.n}, ${c.n}`, t: 'midi', p: pd.p, prep: 10, cuis: pk === 'oeufs' ? 5 : 0, eq: pk === 'oeufs' ? [['plaques']] : [],
        leg: c.leg + ', Salade', fec: 'Tortillas', fam: 'tortilla', m: c.m,
        i: [['tortillas de blé', 12, 'p'], ...pd.ing, ...c.ing, ['salade verte', 1, 'p']],
        e: [pd.step, c.cut + ' Lavez quelques feuilles de salade.', 'Étalez la garniture sur chaque tortilla, ajoutez les crudités et la salade.', 'Roulez bien serré et coupez en deux.']
      });
    }
  }

  /* 17. Pâtes express */
  const PEXP = {
    thon: { p: 'poisson', ing: [['thon au naturel (conserve)', 300, 'g'], ['crème fraîche légère', 150, 'ml']], a: 'au thon', step: 'Ajoutez le thon émietté et la crème.' },
    fromagefrais: { p: 'vege', ing: [['fromage frais (type carré frais)', 250, 'g'], ['parmesan', 50, 'g']], a: 'au fromage frais', step: 'Ajoutez le fromage frais et un peu d\'eau de cuisson pour rendre la sauce crémeuse, puis le parmesan.' },
    oeuf: { p: 'oeuf', ing: [['œufs', 4, 'p'], ['parmesan', 60, 'g']], a: "à l'œuf et au parmesan", step: 'Hors du feu, ajoutez les œufs battus avec le parmesan et mélangez vite : la chaleur des pâtes les rend crémeux.' }
  };
  for (const [pk, pd] of Object.entries(PEXP)) {
    for (const vk of ['petitspois', 'brocoli', 'haricotsverts', 'tomatescerises', 'epinards']) {
      const v = V[vk];
      if (pk === 'fromagefrais' && vk === 'petitspois') continue;   // déjà dans les recettes de base
      add({
        id: ids('pexp', pk, vk), n: `Pâtes express ${v.aux} et ${pd.a}`, t: 'midi', p: pd.p, prep: 3, cuis: 12, eq: [['plaques']],
        leg: legOf(v), fec: 'Pâtes', fam: 'pexp', m: v.m,
        i: [['pâtes (penne, coquillettes…)', 550, 'g'], vq(v, 0.7), ...pd.ing],
        e: ["Faites cuire les pâtes dans l'eau bouillante salée.",
          vk === 'tomatescerises' ? v.cut : vk === 'epinards' ? 'Faites chauffer les épinards 6 min dans une casserole.' : `Ajoutez ${v.le} dans l'eau des pâtes 6 min avant la fin.`,
          "Gardez une demi-tasse d'eau de cuisson, puis égouttez et remettez dans la casserole avec les légumes.",
          pd.step + ' Salez, poivrez.']
      });
    }
  }

  /* 18. Omelettes du midi */
  for (const vk of ['champignons', 'courgette', 'epinards', 'petitspois', 'tomatescerises', 'poivron', 'poireau']) {
    const v = V[vk];
    add({
      id: ids('omelette', vk), n: `Omelette ${v.aux}, salade verte et pain`, t: 'midi', p: 'oeuf', prep: 5, cuis: 10, eq: [['plaques']],
      leg: legOf(v) + ', Salade', fec: 'Pain', fam: 'omelette', m: v.m,
      i: [['œufs', 10, 'p'], vq(v, 0.5), ['emmental râpé', 60, 'g'], ['salade verte', 1, 'p'], ['baguette', 2, 'p'], ['huile de tournesol', 1, 'cs']],
      e: [`${v.cut} Faites-les revenir ${Math.min(v.cook, 6)} min dans une poêle avec l'huile.`, "Battez les œufs avec l'emmental, du sel et du poivre, versez dans la poêle.", 'Laissez cuire 4 min à feu moyen en ramenant les bords vers le centre.', 'Servez avec la salade et du pain.']
    });
  }

  /* 19. Bowls */
  const BOWLS = { riz: SALS.riz, semoule: SALS.semoule, quinoa: SALS.quinoa };
  const BOWLP = {
    thon: { p: 'poisson', ing: [['thon au naturel (conserve)', 300, 'g']], n: 'thon' },
    poischiches: { p: 'vege', ing: [['pois chiches (conserve)', 400, 'g'], ['feta', 100, 'g']], n: 'pois chiches et feta' },
    oeufs: { p: 'oeuf', ing: [['œufs', 6, 'p']], n: 'œufs mollets' }
  };
  for (const [sk, s] of Object.entries(BOWLS)) {
    for (const [pk, pd] of Object.entries(BOWLP)) {
      for (const c of CRUD) {
        add({
          id: ids('bowl', sk, pk, c.k), n: `Bowl de ${s.n}, ${pd.n}, ${c.n}`, t: 'midi', p: pd.p, prep: 4, cuis: Math.max(s.c, pk === 'oeufs' ? 6 : 0), eq: [['plaques']],
          leg: c.leg, fec: cap(s.n), fam: 'bowl', m: c.m,
          i: [[s.ing, s.q, 'g'], ...pd.ing, ...c.ing, ["huile d'olive", 3, 'cs'], ['citron', 1, 'p']],
          e: [s.cook, ...(pk === 'oeufs' ? ["Plongez les œufs 6 min dans l'eau bouillante, passez-les sous l'eau froide et écalez-les."] : []), c.cut,
            `Dans chaque bol : le ${s.n === 'semoule' ? 'la semoule' : s.n}, les crudités, ${pd.n === 'thon' ? 'le thon émietté' : pk === 'oeufs' ? 'un œuf coupé en deux' : 'les pois chiches et la feta'}. Arrosez d'huile et de citron, salez.`.replace('le la semoule', 'la semoule')]
        });
      }
    }
  }

  /* 20. Croques du midi */
  const CROQ = [['tomatescerises', 'mozzarella (boule)', 3, 'p', 'à la tomate et à la mozzarella'], ['epinards', 'emmental râpé', 150, 'g', "aux épinards et à l'emmental"], ['champignons', 'emmental râpé', 150, 'g', "aux champignons et à l'emmental"], ['courgette', 'mozzarella (boule)', 3, 'p', 'à la courgette et à la mozzarella'], ['poireau', 'emmental râpé', 150, 'g', "aux poireaux fondus et à l'emmental"]];
  for (const [vk, fi, fq, fu, label] of CROQ) {
    const v = V[vk];
    add({
      id: ids('croque', vk), n: `Croques ${label}, salade verte`, t: 'midi', p: 'vege', prep: 5, cuis: 10, eq: [['plaques', 'four', 'airfryer']],
      leg: legOf(v) + ', Salade', fec: 'Pain de mie', fam: 'croque', m: v.m,
      i: [['pain de mie (tranche)', 24, 'p'], vq(v, 0.5), [fi, fq, fu], ['beurre', 40, 'g'], ['salade verte', 1, 'p']],
      e: [`${v.cut}${vk === 'tomatescerises' ? '' : ` Faites-les revenir ${Math.min(v.cook, 6)} min dans une poêle.`}`, 'Garnissez une tranche de pain de mie de légumes et de fromage, couvrez d\'une autre tranche.', "Beurrez légèrement l'extérieur.", 'Faites dorer 3 min de chaque côté à la poêle (ou 6 min à 180 °C à l\'air fryer). Servez avec la salade.']
    });
  }

  for (const r of out) { RECETTES.push(r); RECETTES_BY_ID[r.id] = r; }
})();

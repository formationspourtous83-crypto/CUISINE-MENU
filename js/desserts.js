/* LES RECETTES DANS NOTRE FAMILLE — 60 desserts à l'air fryer.
   Quantités pour 6 portions. Temps et températures indicatifs : chaque air fryer chauffe différemment,
   vérifiez la cuisson quelques minutes avant la fin. Sans air fryer, la version four est calculée
   avec le repère inverse de la conversion four → air fryer : environ +20 °C et +25 % de temps. */
'use strict';

(() => {
  Object.assign(ING, {
    'pomme': ['fl', '', {}, 1],
    'poire': ['fl', '', {}, 1],
    'banane': ['fl', '', {}, 1],
    'ananas': ['fl', '', {}, 1],
    'pêche': ['fl', '', {}, 1],
    'abricot': ['fl', '', {}, 1],
    'prune': ['fl', '', {}, 1],
    'cerises': ['fl', '', {}, 0],
    'orange': ['fl', '', {}, 1],
    'fruits rouges surgelés': ['su', '', {}, 0],
    'myrtilles surgelées': ['su', '', {}, 0],
    'framboises surgelées': ['su', '', {}, 0],
    'sucre': ['pl', '', {}, 0],
    'cassonade': ['pl', '', {}, 0],
    'sucre glace': ['pl', '', {}, 0],
    'sucre vanillé (sachet)': ['pl', '', {}, 1],
    'levure chimique (sachet)': ['pl', '', {}, 1],
    'cannelle': ['pl', '', {}, 0],
    'cacao en poudre non sucré': ['pl', '', {}, 0],
    'chocolat noir pâtissier': ['ep', '', {}, 0],
    'pépites de chocolat': ['ep', '', {}, 0],
    'noix de coco râpée': ['ep', '', {}, 0],
    "flocons d'avoine": ['ep', 'gluten', {}, 0],
    'poudre d\'amande': ['ep', 'fruitscoque', {}, 0],
    'compote de pommes': ['ep', '', {}, 0],
    'confiture de fraises': ['ep', '', {}, 0],
    'yaourt nature': ['cr', 'lait', { lait: 'yaourt végétal nature' }, 1],
    'pâte feuilletée': ['ep', 'gluten lait', { gluten: 'pâte feuilletée sans gluten', lait: 'pâte feuilletée sans beurre' }, 1],
    'pâte feuilletée sans gluten': ['ep', '', {}, 1],
    'pâte feuilletée sans beurre': ['ep', 'gluten', { gluten: 'pâte feuilletée sans gluten' }, 1],
    'brioche tranchée (tranche)': ['bo', 'gluten lait oeuf', { gluten: 'pain de mie sans gluten (tranche)' }, 1],
    'feuilles de brick': ['ep', 'gluten', {}, 1]
  });

  const ALL = null;
  const ETE = [6, 7, 8], ETE_LONG = [6, 7, 8, 9], AUT_HIV = [9, 10, 11, 12, 1, 2, 3];
  const out = [];
  function D(id, n, cat, af, prep, i, e, o = {}) {
    out.push({
      id: 'x-' + id, n, t: 'dessert', p: 'dessert', cat, prep, cuis: af[1], af, four: [af[0] + 20, Math.round(af[1] * 1.25)],
      eq: [['airfryer', 'four']], leg: o.fruit || '', fec: '', fam: 'dessert-' + cat, m: o.m || ALL,
      i: [...i, ...(o.noSalt ? [] : [])], e, k: o.k
    });
  }
  const T = (t, m) => `${t} °C pendant ${m} min`;

  /* ---------- Fruits rôtis (8) ---------- */
  D('pommes-four', 'Pommes au four à la cannelle', 'Fruits rôtis', [180, 18], 10,
    [['pomme', 6, 'p'], ['beurre', 30, 'g'], ['cassonade', 30, 'g'], ['cannelle', 1, 'cc']],
    ['Lavez les pommes et retirez le trognon avec un vide-pomme ou un petit couteau, sans les traverser.',
      'Posez-les dans un plat qui rentre dans le panier (ou directement sur une feuille de papier cuisson).',
      'Garnissez le centre de beurre, de cassonade et de cannelle.',
      `Faites cuire à l'air fryer à ${T(180, 18)}, jusqu'à ce que la pointe d'un couteau s'enfonce facilement.`,
      'Laissez tiédir 5 min avant de servir.'], { fruit: 'Pommes', k: 'Servez avec une cuillère de fromage blanc ou de yaourt.' });
  D('poires-miel', 'Poires rôties au miel et à la vanille', 'Fruits rôtis', [180, 15], 10,
    [['poire', 6, 'p'], ['miel', 3, 'cs'], ['sucre vanillé (sachet)', 1, 'p'], ['beurre', 20, 'g']],
    ['Épluchez les poires, coupez-les en deux et retirez le cœur avec une cuillère.',
      'Posez-les face coupée vers le haut dans un plat qui rentre dans le panier.',
      'Arrosez de miel, saupoudrez de sucre vanillé et ajoutez une noisette de beurre sur chaque moitié.',
      `Faites cuire à l'air fryer à ${T(180, 15)}.`, 'Servez tiède avec le jus de cuisson.'], { fruit: 'Poires', m: AUT_HIV });
  D('bananes-choco', 'Bananes rôties au chocolat', 'Fruits rôtis', [180, 8], 5,
    [['banane', 6, 'p'], ['chocolat noir pâtissier', 80, 'g']],
    ['Fendez chaque banane dans la longueur sans l\'éplucher et sans la couper complètement.',
      'Glissez quelques carrés de chocolat dans la fente.',
      'Emballez chaque banane dans du papier aluminium.',
      `Faites cuire à l'air fryer à ${T(180, 8)}.`, 'Ouvrez les papillotes et dégustez à la petite cuillère.'],
    { fruit: 'Bananes', k: 'Un dessert que les enfants préparent seuls, du début à la fin.' });
  D('ananas-roti', 'Ananas rôti à la cassonade', 'Fruits rôtis', [200, 10], 10,
    [['ananas', 1, 'p'], ['cassonade', 40, 'g'], ['cannelle', 1, 'pincee']],
    ["Épluchez l'ananas, coupez-le en 6 tranches épaisses et retirez le cœur dur.",
      'Saupoudrez chaque tranche de cassonade et d\'une pincée de cannelle.',
      'Posez les tranches dans le panier, sur une feuille de papier cuisson.',
      `Faites cuire à l'air fryer à ${T(200, 10)}, en les retournant à mi-cuisson : elles doivent caraméliser.`, 'Servez chaud ou tiède.'], { fruit: 'Ananas' });
  D('peches-roties', 'Pêches rôties au miel', 'Fruits rôtis', [180, 10], 5,
    [['pêche', 6, 'p'], ['miel', 3, 'cs'], ['beurre', 20, 'g']],
    ['Coupez les pêches en deux et retirez le noyau.', 'Posez-les face coupée vers le haut, arrosez de miel et ajoutez une noisette de beurre.',
      `Faites cuire à l'air fryer à ${T(180, 10)}.`, 'Servez tiède avec un yaourt nature.'], { fruit: 'Pêches', m: ETE });
  D('abricots-rotis', 'Abricots rôtis à la vanille', 'Fruits rôtis', [180, 10], 5,
    [['abricot', 12, 'p'], ['sucre vanillé (sachet)', 2, 'p'], ['beurre', 20, 'g']],
    ['Coupez les abricots en deux et retirez le noyau.', 'Posez-les dans un plat qui rentre dans le panier, saupoudrez de sucre vanillé et ajoutez quelques noisettes de beurre.',
      `Faites cuire à l'air fryer à ${T(180, 10)}.`, 'Servez tiède.'], { fruit: 'Abricots', m: ETE });
  D('brochettes-fruits', 'Brochettes de fruits caramélisées', 'Fruits rôtis', [190, 8], 15,
    [['banane', 2, 'p'], ['ananas', 1, 'p'], ['pomme', 2, 'p'], ['miel', 2, 'cs'], ['cannelle', 1, 'pincee']],
    ['Coupez les fruits en gros cubes.', 'Piquez-les sur des pics en bois courts (qui rentrent dans le panier), en alternant les couleurs.',
      'Badigeonnez de miel et saupoudrez de cannelle.', `Faites cuire à l'air fryer à ${T(190, 8)}, en retournant à mi-cuisson.`, 'Laissez tiédir 2 min avant de les donner aux enfants.'],
    { fruit: 'Banane, ananas, pomme', k: 'Les enfants adorent composer leurs brochettes.' });
  D('pommes-confiture', 'Pommes farcies à la confiture', 'Fruits rôtis', [180, 16], 10,
    [['pomme', 6, 'p'], ['confiture de fraises', 6, 'cs'], ['beurre', 20, 'g']],
    ['Lavez les pommes, retirez le trognon sans les traverser.', 'Remplissez le centre de confiture et ajoutez une noisette de beurre.',
      `Faites cuire à l'air fryer à ${T(180, 16)}.`, 'Servez tiède.'], { fruit: 'Pommes' });

  /* ---------- Crumbles (10) ---------- */
  const crumble = (id, n, fruitIng, fruitStep, opts = {}) => D(id, n, 'Crumbles', [170, 18], 15,
    [...fruitIng, ['farine', 120, 'g'], ['cassonade', 100, 'g'], ['beurre', 90, 'g'], ...(opts.extra || [])],
    [fruitStep,
      'Répartissez les fruits dans un plat qui rentre dans le panier (ou dans 6 ramequins).' + (opts.inFruit ? ' ' + opts.inFruit : ''),
      `Dans un saladier, mélangez la farine, la cassonade${opts.inPate ? ', ' + opts.inPate : ''} et le beurre froid coupé en dés. Frottez du bout des doigts jusqu'à obtenir un sable grossier.`,
      'Recouvrez les fruits de cette pâte, sans tasser.',
      `Faites cuire à l'air fryer à ${T(170, 18)}, jusqu'à ce que le dessus soit bien doré.`,
      'Laissez tiédir 10 min avant de servir.'], { fruit: opts.fruit, m: opts.m, k: opts.k || 'Les enfants peuvent faire le sable avec leurs doigts.' });
  crumble('crumble-pomme', 'Crumble pommes-cannelle', [['pomme', 6, 'p'], ['cannelle', 1, 'cc']], 'Épluchez les pommes et coupez-les en petits dés. Mélangez-les avec la cannelle.', { fruit: 'Pommes' });
  crumble('crumble-poire-choco', 'Crumble poires-chocolat', [['poire', 6, 'p'], ['pépites de chocolat', 60, 'g']], 'Épluchez les poires et coupez-les en dés.', { fruit: 'Poires', m: AUT_HIV, inFruit: 'Parsemez de pépites de chocolat.' });
  crumble('crumble-pomme-banane', 'Crumble pommes-bananes', [['pomme', 4, 'p'], ['banane', 2, 'p']], 'Épluchez et coupez les pommes en dés et les bananes en rondelles.', { fruit: 'Pommes, bananes' });
  crumble('crumble-fruits-rouges', 'Crumble aux fruits rouges', [['fruits rouges surgelés', 500, 'g'], ['pomme', 2, 'p']], 'Épluchez les pommes et coupez-les en dés. Mélangez-les avec les fruits rouges encore surgelés.', { fruit: 'Fruits rouges, pommes', k: 'Avec des fruits surgelés, ce crumble se fait toute l\'année.' });
  crumble('crumble-abricot', 'Crumble aux abricots', [['abricot', 14, 'p']], 'Coupez les abricots en quartiers et retirez les noyaux.', { fruit: 'Abricots', m: ETE });
  crumble('crumble-peche', 'Crumble aux pêches', [['pêche', 6, 'p']], 'Coupez les pêches en dés et retirez les noyaux.', { fruit: 'Pêches', m: ETE });
  crumble('crumble-ananas-coco', 'Crumble ananas-coco', [['ananas', 1, 'p']], "Épluchez l'ananas, retirez le cœur et coupez la chair en dés.", { fruit: 'Ananas', extra: [['noix de coco râpée', 40, 'g']], inPate: 'la noix de coco' });
  crumble('crumble-pomme-poire', 'Crumble pommes-poires', [['pomme', 3, 'p'], ['poire', 3, 'p']], 'Épluchez les pommes et les poires et coupez-les en dés.', { fruit: 'Pommes, poires', m: AUT_HIV });
  crumble('crumble-prune', 'Crumble aux prunes', [['prune', 16, 'p']], 'Coupez les prunes en deux et retirez les noyaux.', { fruit: 'Prunes', m: [7, 8, 9] });
  crumble('crumble-banane-choco', 'Crumble bananes-chocolat', [['banane', 6, 'p'], ['pépites de chocolat', 60, 'g']], 'Coupez les bananes en rondelles.', { fruit: 'Bananes', inFruit: 'Parsemez de pépites de chocolat.' });

  /* ---------- Muffins (8) ---------- */
  const muffin = (id, n, extraIng, extraStep, opts = {}) => D(id, n, 'Muffins', [160, 13], 15,
    [['farine', 200, 'g'], ['sucre', opts.sucre || 100, 'g'], ['levure chimique (sachet)', 1, 'p'], ['œufs', 2, 'p'], ['lait demi-écrémé', 120, 'ml'], ['beurre', 80, 'g'], ...extraIng],
    ['Faites fondre le beurre (30 secondes au micro-ondes ou à la casserole).',
      'Dans un saladier, mélangez la farine, le sucre et la levure.',
      'Dans un bol, battez les œufs avec le lait et le beurre fondu.',
      'Versez le liquide sur la farine et mélangez juste ce qu\'il faut : la pâte peut rester un peu grumeleuse.',
      extraStep,
      'Remplissez aux deux tiers 12 caissettes en silicone ou en papier (doublées).',
      `Faites cuire à l'air fryer à ${T(160, 13)}, en 2 fournées. Vérifiez avec un couteau : il doit ressortir sec.`],
    { fruit: opts.fruit, m: opts.m, k: opts.k || 'Les muffins se congèlent très bien pour les goûters.' });
  muffin('muffin-choco', 'Muffins aux pépites de chocolat', [['pépites de chocolat', 100, 'g']], 'Ajoutez les pépites de chocolat.');
  muffin('muffin-myrtille', 'Muffins aux myrtilles', [['myrtilles surgelées', 150, 'g']], 'Ajoutez les myrtilles encore surgelées, en mélangeant doucement.', { fruit: 'Myrtilles' });
  muffin('muffin-banane', 'Muffins à la banane', [['banane', 2, 'p']], 'Écrasez les bananes bien mûres à la fourchette et ajoutez-les.', { fruit: 'Bananes', sucre: 70, k: 'Prenez des bananes très mûres : elles sucrent naturellement.' });
  muffin('muffin-pomme', 'Muffins pommes-cannelle', [['pomme', 1, 'p'], ['cannelle', 1, 'cc']], 'Ajoutez la pomme coupée en tout petits dés et la cannelle.', { fruit: 'Pomme' });
  muffin('muffin-citron', 'Muffins au citron', [['citron', 1, 'p']], 'Ajoutez le zeste râpé et le jus du citron.', { fruit: 'Citron' });
  muffin('muffin-framboise', 'Muffins aux framboises', [['framboises surgelées', 150, 'g']], 'Ajoutez les framboises encore surgelées, en mélangeant doucement.', { fruit: 'Framboises' });
  muffin('muffin-carotte', 'Muffins carotte-cannelle (façon carrot cake)', [['carotte', 200, 'g'], ['cannelle', 1, 'cc']], 'Ajoutez les carottes finement râpées et la cannelle.', { fruit: 'Carottes', k: 'Un goûter avec des légumes cachés, qui plaît toujours.' });
  muffin('muffin-marbre', 'Muffins marbrés chocolat-vanille', [['cacao en poudre non sucré', 20, 'g'], ['sucre vanillé (sachet)', 1, 'p']], 'Partagez la pâte en deux : ajoutez le cacao dans une moitié, le sucre vanillé dans l\'autre. Alternez les deux pâtes dans les caissettes.');

  /* ---------- Gâteaux (8) — moule de 18 à 20 cm qui rentre dans le panier ---------- */
  const gateau = (id, n, i, steps, af, opts = {}) => D(id, n, 'Gâteaux', af, 15, i,
    [...steps, 'Versez dans un moule beurré de 18 à 20 cm qui rentre dans le panier.',
      `Faites cuire à l'air fryer à ${T(af[0], af[1])}. Si le dessus dore trop vite, couvrez-le d'une feuille d'aluminium. Vérifiez avec un couteau : il doit ressortir sec${opts.fondant ? ' sur les bords et encore humide au centre' : ''}.`,
      'Laissez tiédir avant de démouler.'], opts);
  gateau('gateau-yaourt', 'Gâteau au yaourt', [['yaourt nature', 1, 'p'], ['sucre', 150, 'g'], ['farine', 200, 'g'], ['œufs', 3, 'p'], ['huile de tournesol', 80, 'ml'], ['levure chimique (sachet)', 1, 'p'], ['sucre vanillé (sachet)', 1, 'p']],
    ['Dans un saladier, mélangez le yaourt, le sucre, le sucre vanillé et les œufs.', "Ajoutez la farine et la levure, puis l'huile. Mélangez jusqu'à ce que la pâte soit lisse."], [155, 28],
    { k: 'Le gâteau idéal à faire avec les enfants : on mesure presque tout avec le pot de yaourt.' });
  gateau('fondant-choco', 'Fondant au chocolat', [['chocolat noir pâtissier', 200, 'g'], ['beurre', 120, 'g'], ['sucre', 100, 'g'], ['œufs', 3, 'p'], ['farine', 50, 'g']],
    ['Faites fondre le chocolat et le beurre ensemble (1 min au micro-ondes, en remuant toutes les 20 secondes).', 'Ajoutez le sucre, puis les œufs un par un, puis la farine. Mélangez bien.'], [160, 16], { fondant: true });
  gateau('banana-bread', 'Banana bread', [['banane', 3, 'p'], ['farine', 200, 'g'], ['sucre', 80, 'g'], ['œufs', 2, 'p'], ['beurre', 80, 'g'], ['levure chimique (sachet)', 1, 'p'], ['cannelle', 1, 'cc']],
    ['Faites fondre le beurre. Écrasez les bananes bien mûres à la fourchette.', 'Mélangez bananes, sucre, œufs et beurre fondu, puis ajoutez la farine, la levure et la cannelle.'], [155, 32], { fruit: 'Bananes' });
  gateau('quatre-quarts', 'Quatre-quarts', [['œufs', 3, 'p'], ['farine', 150, 'g'], ['sucre', 150, 'g'], ['beurre', 150, 'g'], ['levure chimique (sachet)', 1, 'p']],
    ['Faites fondre le beurre.', 'Battez les œufs avec le sucre jusqu\'à ce que le mélange blanchisse, puis ajoutez le beurre fondu, la farine et la levure.'], [155, 30]);
  gateau('gateau-pommes', 'Gâteau moelleux aux pommes', [['pomme', 3, 'p'], ['farine', 150, 'g'], ['sucre', 100, 'g'], ['œufs', 3, 'p'], ['lait demi-écrémé', 100, 'ml'], ['beurre', 80, 'g'], ['levure chimique (sachet)', 1, 'p']],
    ['Faites fondre le beurre. Épluchez les pommes et coupez-les en fines lamelles.', 'Mélangez les œufs et le sucre, puis le lait, le beurre fondu, la farine et la levure. Ajoutez les pommes.'], [160, 28], { fruit: 'Pommes' });
  gateau('gateau-citron', 'Gâteau moelleux au citron', [['citron', 2, 'p'], ['farine', 180, 'g'], ['sucre', 130, 'g'], ['œufs', 3, 'p'], ['beurre', 100, 'g'], ['levure chimique (sachet)', 1, 'p'], ['sucre glace', 60, 'g']],
    ['Faites fondre le beurre. Râpez le zeste des citrons et pressez leur jus.', 'Mélangez les œufs et le sucre, puis le beurre fondu, le zeste, le jus d\'un citron, la farine et la levure. (Gardez le jus du second citron pour le glaçage : mélangez-le avec le sucre glace et versez sur le gâteau refroidi.)'], [160, 25], { fruit: 'Citrons' });
  gateau('marbre', 'Gâteau marbré', [['œufs', 3, 'p'], ['farine', 180, 'g'], ['sucre', 150, 'g'], ['beurre', 120, 'g'], ['lait demi-écrémé', 50, 'ml'], ['levure chimique (sachet)', 1, 'p'], ['cacao en poudre non sucré', 25, 'g']],
    ['Faites fondre le beurre. Mélangez œufs et sucre, puis le beurre, le lait, la farine et la levure.', 'Partagez la pâte en deux et ajoutez le cacao dans une moitié. Alternez les deux pâtes dans le moule et tracez des vagues avec un couteau.'], [155, 30]);
  gateau('moelleux-coco', 'Moelleux à la noix de coco', [['noix de coco râpée', 100, 'g'], ['sucre', 100, 'g'], ['œufs', 3, 'p'], ['beurre', 60, 'g'], ['farine', 60, 'g'], ['lait demi-écrémé', 100, 'ml']],
    ['Faites fondre le beurre.', 'Mélangez les œufs et le sucre, puis le beurre fondu, le lait, la noix de coco et la farine.'], [160, 20]);

  /* ---------- Biscuits (8) ---------- */
  D('cookies', 'Cookies aux pépites de chocolat', 'Biscuits', [160, 9], 15,
    [['farine', 200, 'g'], ['beurre', 100, 'g'], ['cassonade', 100, 'g'], ['œufs', 1, 'p'], ['pépites de chocolat', 100, 'g'], ['levure chimique (sachet)', 0.5, 'p']],
    ['Mélangez le beurre mou et la cassonade jusqu\'à obtenir une crème.', "Ajoutez l'œuf, puis la farine et la levure, puis les pépites.",
      'Formez 18 boules et aplatissez-les légèrement sur du papier cuisson, en les espaçant.',
      `Faites cuire à l'air fryer à ${T(160, 9)}, en plusieurs fournées : ils sont encore mous en sortant, ils durcissent en refroidissant.`, 'Laissez-les refroidir 10 min sur une grille.'],
    { k: 'Les enfants peuvent rouler les boules de pâte.' });
  D('cookies-avoine', 'Cookies banane-flocons d\'avoine', 'Biscuits', [170, 10], 10,
    [['banane', 2, 'p'], ["flocons d'avoine", 150, 'g'], ['pépites de chocolat', 50, 'g']],
    ['Écrasez les bananes bien mûres à la fourchette.', "Ajoutez les flocons d'avoine et les pépites, mélangez.", 'Formez 15 petits tas aplatis sur du papier cuisson.',
      `Faites cuire à l'air fryer à ${T(170, 10)}.`, 'Laissez refroidir avant de les décoller.'], { fruit: 'Bananes', k: 'Sans sucre ajouté : la banane suffit.' });
  D('sables', 'Sablés à l\'emporte-pièce', 'Biscuits', [160, 9], 20,
    [['farine', 250, 'g'], ['beurre', 125, 'g'], ['sucre', 100, 'g'], ['œufs', 1, 'p'], ['sucre vanillé (sachet)', 1, 'p']],
    ['Mélangez la farine, le sucre et le sucre vanillé. Ajoutez le beurre mou en dés et frottez du bout des doigts.', "Ajoutez l'œuf et formez une boule sans trop pétrir. Laissez reposer 10 min au frais.",
      'Étalez la pâte sur 5 mm entre deux feuilles de papier cuisson et découpez des formes à l\'emporte-pièce.',
      `Faites cuire à l'air fryer à ${T(160, 9)}, en plusieurs fournées, jusqu'à ce que les bords dorent.`, 'Laissez refroidir sur une grille.'], { k: 'Sortez tous les emporte-pièces : c\'est l\'atelier préféré des enfants.' });
  D('sables-confiture', 'Sablés à la confiture', 'Biscuits', [160, 9], 25,
    [['farine', 250, 'g'], ['beurre', 125, 'g'], ['sucre', 100, 'g'], ['œufs', 1, 'p'], ['confiture de fraises', 6, 'cs'], ['sucre glace', 20, 'g']],
    ['Préparez la pâte : farine, sucre, beurre mou en dés frotté du bout des doigts, puis l\'œuf. Formez une boule et laissez reposer 10 min au frais.',
      'Étalez sur 4 mm et découpez des ronds. Dans la moitié des ronds, découpez un petit trou au centre.',
      `Faites cuire à l'air fryer à ${T(160, 9)}, en plusieurs fournées.`,
      'Une fois refroidis, tartinez les ronds pleins de confiture, posez les ronds troués dessus et saupoudrez de sucre glace.'], { fruit: 'Fraises (confiture)' });
  D('madeleines', 'Madeleines au citron', 'Biscuits', [170, 9], 15,
    [['œufs', 2, 'p'], ['sucre', 100, 'g'], ['farine', 100, 'g'], ['beurre', 100, 'g'], ['levure chimique (sachet)', 0.5, 'p'], ['citron', 1, 'p']],
    ['Faites fondre le beurre. Battez les œufs et le sucre jusqu\'à ce que le mélange blanchisse.', 'Ajoutez le zeste du citron, la farine, la levure, puis le beurre fondu.',
      'Laissez reposer la pâte 15 min au réfrigérateur (la bosse sera plus belle).', 'Remplissez des moules à madeleines en silicone aux trois quarts.',
      `Faites cuire à l'air fryer à ${T(170, 9)}, en plusieurs fournées.`], { fruit: 'Citron' });
  D('palmiers', 'Palmiers au sucre', 'Biscuits', [180, 9], 10,
    [['pâte feuilletée', 1, 'p'], ['sucre', 60, 'g']],
    ['Déroulez la pâte feuilletée et saupoudrez-la de sucre des deux côtés.', 'Roulez les deux bords vers le centre jusqu\'à ce qu\'ils se rejoignent.',
      'Coupez en tranches de 1 cm et posez-les à plat sur du papier cuisson.', `Faites cuire à l'air fryer à ${T(180, 9)}, en les retournant à mi-cuisson.`, 'Laissez refroidir : ils deviennent croustillants.']);
  D('rochers-coco', 'Rochers à la noix de coco', 'Biscuits', [160, 11], 10,
    [['noix de coco râpée', 200, 'g'], ['sucre', 100, 'g'], ['œufs', 2, 'p']],
    ['Mélangez la noix de coco, le sucre et les œufs.', 'Formez 18 petites pyramides avec les mains mouillées et posez-les sur du papier cuisson.',
      `Faites cuire à l'air fryer à ${T(160, 11)}, jusqu'à ce que les pointes dorent.`, 'Laissez refroidir avant de les décoller.']);
  D('sables-cacao', 'Sablés au cacao', 'Biscuits', [160, 9], 20,
    [['farine', 220, 'g'], ['cacao en poudre non sucré', 30, 'g'], ['beurre', 125, 'g'], ['sucre', 100, 'g'], ['œufs', 1, 'p']],
    ['Mélangez la farine, le cacao et le sucre. Ajoutez le beurre mou en dés et frottez du bout des doigts.', "Ajoutez l'œuf et formez une boule. Laissez reposer 10 min au frais.",
      'Étalez sur 5 mm et découpez à l\'emporte-pièce.', `Faites cuire à l'air fryer à ${T(160, 9)}, en plusieurs fournées.`, 'Laissez refroidir sur une grille.']);

  /* ---------- Feuilletés (8) ---------- */
  D('chaussons-pommes', 'Chaussons aux pommes', 'Feuilletés', [180, 14], 15,
    [['pâte feuilletée', 2, 'p'], ['compote de pommes', 400, 'g'], ['œufs', 1, 'p']],
    ['Découpez 6 grands disques dans les pâtes feuilletées (avec un bol).', 'Déposez 2 cuillères de compote sur une moitié de chaque disque.',
      'Repliez, soudez les bords en appuyant avec une fourchette et badigeonnez de jaune d\'œuf battu.', `Faites cuire à l'air fryer à ${T(180, 14)}, en 2 fournées.`, 'Laissez tiédir : la compote est brûlante.'], { fruit: 'Pommes (compote)' });
  D('roules-cannelle', 'Roulés à la cannelle', 'Feuilletés', [180, 11], 10,
    [['pâte feuilletée', 1, 'p'], ['beurre', 30, 'g'], ['cassonade', 50, 'g'], ['cannelle', 2, 'cc']],
    ['Déroulez la pâte, badigeonnez-la de beurre fondu, puis saupoudrez de cassonade et de cannelle.', 'Roulez-la bien serré et coupez des tranches de 2 cm.',
      'Posez-les à plat sur du papier cuisson.', `Faites cuire à l'air fryer à ${T(180, 11)}.`]);
  D('torsades-choco', 'Torsades au chocolat', 'Feuilletés', [180, 10], 10,
    [['pâte feuilletée', 2, 'p'], ['pépites de chocolat', 80, 'g'], ['œufs', 1, 'p']],
    ['Déroulez une pâte, parsemez-la de pépites de chocolat et couvrez avec la seconde pâte. Appuyez avec le rouleau.', 'Coupez des bandes de 2 cm et torsadez-les.',
      'Badigeonnez de jaune d\'œuf battu.', `Faites cuire à l'air fryer à ${T(180, 10)}, en 2 fournées.`]);
  D('tartelettes-pommes', 'Tartelettes fines aux pommes', 'Feuilletés', [190, 12], 15,
    [['pâte feuilletée', 1, 'p'], ['pomme', 3, 'p'], ['beurre', 20, 'g'], ['sucre', 30, 'g']],
    ['Découpez 6 disques de pâte feuilletée et piquez-les à la fourchette.', 'Épluchez les pommes et coupez-les en lamelles très fines.',
      'Disposez les lamelles en rosace sur les disques, ajoutez une noisette de beurre et saupoudrez de sucre.', `Faites cuire à l'air fryer à ${T(190, 12)}, en 2 fournées.`], { fruit: 'Pommes' });
  D('feuilletes-poire-choco', 'Feuilletés poire-chocolat', 'Feuilletés', [180, 13], 15,
    [['pâte feuilletée', 2, 'p'], ['poire', 3, 'p'], ['chocolat noir pâtissier', 60, 'g'], ['œufs', 1, 'p']],
    ['Découpez 6 rectangles dans chaque pâte.', 'Sur 6 rectangles, posez des lamelles de poire et un carré de chocolat.',
      'Couvrez avec les 6 autres rectangles, soudez les bords et dorez au jaune d\'œuf.', `Faites cuire à l'air fryer à ${T(180, 13)}, en 2 fournées.`], { fruit: 'Poires', m: AUT_HIV });
  D('galette-rois', 'Galette des rois à la frangipane', 'Feuilletés', [170, 25], 20,
    [['pâte feuilletée', 2, 'p'], ["poudre d'amande", 100, 'g'], ['sucre', 80, 'g'], ['beurre', 70, 'g'], ['œufs', 2, 'p']],
    ['Mélangez la poudre d\'amande, le sucre, le beurre mou et 1 œuf : c\'est la frangipane.', 'Découpez deux disques de 20 cm dans les pâtes. Étalez la frangipane sur le premier en laissant 2 cm de bord, ajoutez la fève.',
      'Humidifiez le bord, couvrez avec le second disque et soudez. Dorez avec l\'autre œuf battu et dessinez des motifs avec un couteau.',
      `Faites cuire à l'air fryer à ${T(170, 25)}. Couvrez d'aluminium si elle dore trop vite.`], { m: [1], k: 'Le plus jeune se met sous la table pour distribuer les parts.' });
  D('brick-banane', 'Croustillants banane-chocolat', 'Feuilletés', [180, 7], 10,
    [['feuilles de brick', 6, 'p'], ['banane', 3, 'p'], ['chocolat noir pâtissier', 60, 'g'], ['beurre', 30, 'g']],
    ['Coupez les bananes en deux dans la longueur.', 'Badigeonnez les feuilles de brick de beurre fondu. Posez une demi-banane et un carré de chocolat sur chacune.',
      'Roulez en rentrant les côtés, comme un nem.', `Faites cuire à l'air fryer à ${T(180, 7)}, en retournant à mi-cuisson.`], { fruit: 'Bananes' });
  D('chaussons-fraise', 'Mini-chaussons à la confiture de fraises', 'Feuilletés', [180, 11], 15,
    [['pâte feuilletée', 1, 'p'], ['confiture de fraises', 6, 'cs'], ['œufs', 1, 'p']],
    ['Découpez 12 petits disques dans la pâte.', 'Déposez une petite cuillère de confiture au centre de chacun.', 'Repliez, soudez à la fourchette et dorez au jaune d\'œuf.',
      `Faites cuire à l'air fryer à ${T(180, 11)}, en 2 fournées.`], { fruit: 'Fraises (confiture)' });

  /* ---------- Gourmandises (10) ---------- */
  D('brownies', 'Brownies au chocolat', 'Gourmandises', [160, 20], 15,
    [['chocolat noir pâtissier', 150, 'g'], ['beurre', 100, 'g'], ['sucre', 120, 'g'], ['œufs', 2, 'p'], ['farine', 60, 'g']],
    ['Faites fondre le chocolat et le beurre (1 min au micro-ondes, en remuant toutes les 20 secondes).', 'Ajoutez le sucre, les œufs puis la farine.',
      'Versez dans un moule carré de 18 à 20 cm recouvert de papier cuisson.', `Faites cuire à l'air fryer à ${T(160, 20)} : le centre doit rester un peu fondant.`, 'Laissez refroidir avant de couper en carrés.']);
  D('pain-perdu', 'Pain perdu brioché', 'Gourmandises', [180, 8], 10,
    [['brioche tranchée (tranche)', 8, 'p'], ['œufs', 3, 'p'], ['lait demi-écrémé', 250, 'ml'], ['sucre', 40, 'g'], ['cannelle', 1, 'pincee']],
    ['Battez les œufs avec le lait, le sucre et la cannelle dans une assiette creuse.', 'Trempez rapidement les tranches de brioche des deux côtés.',
      'Posez-les sur une feuille de papier cuisson percée dans le panier.', `Faites cuire à l'air fryer à ${T(180, 8)}, en retournant à mi-cuisson.`, 'Servez tiède, avec des fruits frais.'],
    { k: 'Parfait pour utiliser une brioche ou un pain un peu rassis.' });
  D('clafoutis-cerises', 'Clafoutis aux cerises', 'Gourmandises', [160, 25], 15,
    [['cerises', 500, 'g'], ['œufs', 3, 'p'], ['sucre', 80, 'g'], ['farine', 60, 'g'], ['lait demi-écrémé', 300, 'ml'], ['beurre', 10, 'g']],
    ['Lavez et équeutez les cerises (dénoyautez-les pour les enfants).', 'Battez les œufs et le sucre, ajoutez la farine puis le lait.',
      'Beurrez un plat qui rentre dans le panier, répartissez les cerises et versez la pâte.', `Faites cuire à l'air fryer à ${T(160, 25)}, jusqu'à ce que le centre soit pris.`, 'Servez tiède ou froid.'], { fruit: 'Cerises', m: [5, 6, 7] });
  D('clafoutis-poires', 'Clafoutis aux poires', 'Gourmandises', [160, 25], 15,
    [['poire', 4, 'p'], ['œufs', 3, 'p'], ['sucre', 80, 'g'], ['farine', 60, 'g'], ['lait demi-écrémé', 300, 'ml'], ['beurre', 10, 'g']],
    ['Épluchez les poires et coupez-les en lamelles.', 'Battez les œufs et le sucre, ajoutez la farine puis le lait.',
      'Beurrez un plat qui rentre dans le panier, répartissez les poires et versez la pâte.', `Faites cuire à l'air fryer à ${T(160, 25)}, jusqu'à ce que le centre soit pris.`], { fruit: 'Poires', m: AUT_HIV });
  D('chips-pommes', 'Chips de pommes à la cannelle', 'Gourmandises', [150, 15], 10,
    [['pomme', 4, 'p'], ['cannelle', 1, 'cc']],
    ['Lavez les pommes et coupez-les en rondelles très fines (2 mm), avec la peau.', 'Saupoudrez de cannelle.',
      'Étalez-les en une seule couche dans le panier.', `Faites cuire à l'air fryer à ${T(150, 15)}, en secouant toutes les 5 min, en plusieurs fournées.`, 'Elles deviennent croustillantes en refroidissant.'],
    { fruit: 'Pommes', k: 'Un goûter croquant sans sucre ajouté.' });
  D('granola', 'Yaourt et granola maison au miel', 'Gourmandises', [150, 10], 5,
    [["flocons d'avoine", 200, 'g'], ['miel', 4, 'cs'], ['huile de tournesol', 2, 'cs'], ['noix de coco râpée', 30, 'g'], ['yaourt nature', 6, 'p']],
    ["Mélangez les flocons d'avoine, la noix de coco, le miel et l'huile.", 'Étalez dans le panier sur une feuille de papier cuisson percée.',
      `Faites cuire à l'air fryer à ${T(150, 10)}, en remuant toutes les 3 min : il brûle vite.`, 'Laissez refroidir, puis servez sur les yaourts.'],
    { k: 'Le granola se garde 2 semaines dans un bocal fermé.' });
  D('coeurs-coulants', 'Petits cœurs coulants au chocolat', 'Gourmandises', [180, 9], 10,
    [['chocolat noir pâtissier', 150, 'g'], ['beurre', 90, 'g'], ['sucre', 60, 'g'], ['œufs', 3, 'p'], ['farine', 30, 'g']],
    ['Faites fondre le chocolat et le beurre.', 'Ajoutez le sucre, les œufs puis la farine.', 'Répartissez dans 6 ramequins beurrés.',
      `Faites cuire à l'air fryer à ${T(180, 9)} : le dessus doit être pris et le cœur encore coulant.`, 'Servez aussitôt (attention, les ramequins sont brûlants).']);
  D('barres-cereales', 'Barres de céréales banane-chocolat', 'Gourmandises', [160, 15], 10,
    [["flocons d'avoine", 200, 'g'], ['banane', 2, 'p'], ['miel', 2, 'cs'], ['pépites de chocolat', 50, 'g']],
    ["Écrasez les bananes, ajoutez les flocons d'avoine, le miel et les pépites.", 'Tassez la pâte sur 1,5 cm dans un moule carré recouvert de papier cuisson.',
      `Faites cuire à l'air fryer à ${T(160, 15)}.`, 'Laissez refroidir complètement avant de couper en barres.'], { fruit: 'Bananes', k: 'À glisser dans le cartable pour le goûter.' });
  D('bouchees-cannelle', 'Bouchées sucrées à la cannelle (façon beignets)', 'Gourmandises', [180, 7], 10,
    [['pâte à pizza', 1, 'p'], ['beurre', 30, 'g'], ['sucre', 50, 'g'], ['cannelle', 1, 'cc']],
    ['Découpez la pâte à pizza en petits carrés de 3 cm.', 'Posez-les dans le panier sur du papier cuisson percé.',
      `Faites cuire à l'air fryer à ${T(180, 7)}, jusqu'à ce qu'ils gonflent et dorent.`, 'Roulez-les aussitôt dans le beurre fondu puis dans le mélange sucre-cannelle.'],
    { k: 'Le goût des beignets sans friture.' });
  D('pommes-crumble-express', 'Pommes rôties façon crumble express', 'Gourmandises', [180, 15], 10,
    [['pomme', 6, 'p'], ["flocons d'avoine", 60, 'g'], ['cassonade', 40, 'g'], ['beurre', 40, 'g']],
    ['Coupez les pommes en deux et retirez le cœur.', "Mélangez les flocons d'avoine, la cassonade et le beurre fondu.",
      'Garnissez chaque demi-pomme de ce mélange.', `Faites cuire à l'air fryer à ${T(180, 15)}.`], { fruit: 'Pommes' });

  for (const r of out) { RECETTES.push(r); RECETTES_BY_ID[r.id] = r; }
  if (out.length !== 60) console.warn('Desserts :', out.length);
})();

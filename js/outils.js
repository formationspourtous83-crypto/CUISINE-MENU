/* LES RECETTES DANS NOTRE FAMILLE — outils pour simplifier la vie :
   aide de départ, carte « Aujourd'hui », mode cuisine pas à pas avec minuteurs,
   ajouts libres et partage de la liste de courses, recettes préférées, anciens menus. */
'use strict';

/* ---------- Aide de départ ---------- */
function helpCard() {
  return `<div class="card help">
    <h3>👋 Comment ça marche ?</h3>
    <ol>
      <li><b>Touchez un plat</b> pour voir la recette, les ingrédients et ce que les enfants peuvent faire.</li>
      <li>Un plat ne vous tente pas ? Touchez <b>⇄ Changer</b> : seules des recettes nouvelles vous sont proposées.</li>
      <li>Au moment de cuisiner, touchez <b>👩‍🍳 Cuisiner pas à pas</b> : une étape à la fois, en grand, avec minuteur.</li>
      <li>L'onglet <b>🛒 Courses</b> regroupe tout par rayon. Cochez au fur et à mesure, ou envoyez la liste par SMS.</li>
      <li><b>❤️ On adore</b> : la recette pourra revenir. <b>👎 Pas pour nous</b> : elle ne reviendra plus.</li>
      <li>Vos recettes de famille : onglet <b>📖 Recettes</b>, puis <b>📄 Envoyer un PDF</b>. Dans <b>🛒 Courses</b>, <b>📦 Saisir mon stock</b> calcule ce qu'il reste à acheter.</li>
    </ol>
    <button class="btn small" id="bHelpOk">J'ai compris</button>
  </div>`;
}

/* ---------- Aujourd'hui ---------- */
function todayCard() {
  const plan = state.plan, todayISO = toISO(new Date());
  const i = plan.days.findIndex(d => d.date === todayISO);
  if (i < 0) {
    if (todayISO < plan.start) return `<div class="notice">📅 Votre menu commence le <b>${esc(dateLongue(parseISO(plan.start)).toLowerCase())}</b>. Pensez à faire les courses n° 1 avant.</div>`;
    return '';
  }
  const line = s => {
    const m = plan.days[i][s], t = mealText(i, s);
    const cook = m.kind === 'recipe' ? `<button class="btn small" data-cookmeal="${i}${s}">👩‍🍳 Cuisiner</button>` : '';
    return `<div class="today-row"><span class="when">${s === 'l' ? 'Midi' : 'Soir'}</span><button class="today-what" data-open="${i}${s}"><b>${esc(t.main)}</b>${t.sub ? `<br><span class="small muted">${esc(t.sub)}</span>` : ''}</button>${cook}</div>`;
  };
  let tomorrow = '';
  if (i < 14) {
    const t = mealText(i + 1, 'd');
    tomorrow = `<p class="small muted" style="margin:8px 0 0">Demain soir : ${esc(t.main)}</p>`;
  }
  const courseTip = i === 6 ? '<p class="small" style="margin:8px 0 0">🛒 Demain commence la 2ᵉ semaine : pensez aux <b>courses n° 2</b>.</p>' : '';
  return `<div class="card today"><h3>Aujourd'hui, ${esc(dateLongue(parseISO(plan.days[i].date)).toLowerCase())}</h3>${line('l')}${line('d')}${tomorrow}${courseTip}</div>`;
}

/* Petites pastilles : difficulté, enfants, appareils */
function extraPills(r) {
  const d = difficulte(r), k = avecEnfants(r, state.profile.enfants);
  const apps = ['cookeo', 'thermomix', 'airfryer'].filter(a => r.alt && r.alt[a] && state.profile.materiel.includes(a));
  return `<span class="pill p-diff" title="Difficulté : ${esc(d.label)}">${d.dots}</span>${k.niv === 3 ? '<span class="pill p-kids" title="Idéal avec les enfants">👧 avec les enfants</span>' : ''}${apps.map(a => `<span class="pill p-time" title="Version ${MODE_LABEL[a]}">${MODE_ICON[a]}</span>`).join('')}`;
}

/* ---------- Mode cuisine pas à pas ---------- */
let cookTimer = null;
function openCook(r, portions) {
  const mode = modeOf(r);
  const steps = stepBlocks(r, mode).flatMap(b => b.steps).map(e => scaleText(e, portions));
  const { list } = adaptedIngredients(r, state.profile, portions);
  let n = -1, lock = null;
  const root = document.createElement('div');
  root.className = 'cook'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Cuisiner pas à pas');
  document.body.appendChild(root); document.body.style.overflow = 'hidden';
  if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { lock = l; }).catch(() => {});
  const minutesIn = txt => { const m = txt.match(/(\d+)\s*(?:à\s*(\d+)\s*)?min\b/); return m ? +(m[2] || m[1]) : 0; };
  function close() {
    root.remove(); document.body.style.overflow = '';
    if (lock) lock.release().catch(() => {});
    if (window.speechSynthesis) speechSynthesis.cancel();
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'Escape') close(); }
  document.addEventListener('keydown', onKey);
  function go(d) { n = Math.max(-1, Math.min(steps.length - 1, n + d)); draw(); }
  function speak(txt) {
    if (!window.speechSynthesis) { toast('La lecture à voix haute n\'est pas disponible sur cet appareil.'); return; }
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; speechSynthesis.speak(u);
  }
  function draw() {
    const last = n === steps.length - 1;
    const body = n < 0
      ? `<p class="cook-step-n">Avant de commencer · ${portions} portions${mode !== 'classique' ? ' · version ' + esc(MODE_LABEL[mode]) : ''}</p><h2 class="cook-q">Sortez les ingrédients</h2>
         <ul class="cook-ing">${list.map(it => `<li><label><input type="checkbox"> <span>${esc(capital(it.name))}</span> <b>${it.unit === 'pincee' ? '' : esc(fmtQty(it.qty, it.unit, it.int, 'recette'))}</b></label></li>`).join('')}</ul>`
      : `<p class="cook-step-n">Étape ${n + 1} sur ${steps.length}</p><p class="cook-text">${esc(steps[n])}</p>
         ${minutesIn(steps[n]) ? `<button class="btn green cook-timer-btn" data-timer="${minutesIn(steps[n])}">⏱ Lancer un minuteur de ${minutesIn(steps[n])} min</button>` : ''}`;
    root.innerHTML = `<div class="cook-in">
      <div class="cook-head"><b>${esc(r.n)}</b><button class="close" aria-label="Fermer">✕</button></div>
      <div class="cook-progress"><div style="width:${(n + 1) / steps.length * 100}%"></div></div>
      <div id="cookTimerBox"></div>
      <div class="cook-body">${body}</div>
      <div class="cook-nav">
        <button class="btn secondary" data-go="-1" ${n < 0 ? 'disabled' : ''}>◀ Retour</button>
        ${n >= 0 ? '<button class="btn secondary" data-say aria-label="Lire l\'étape à voix haute">🔊 Lire</button>' : ''}
        ${last ? '<button class="btn green" data-end>✅ Terminé</button>' : `<button class="btn" data-go="1">${n < 0 ? "C'est parti ▶" : 'Suivant ▶'}</button>`}
      </div></div>`;
    root.querySelector('.close').onclick = close;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(+b.dataset.go));
    if (root.querySelector('[data-say]')) root.querySelector('[data-say]').onclick = () => speak(steps[n]);
    if (root.querySelector('[data-end]')) root.querySelector('[data-end]').onclick = () => { close(); toast('Bon appétit ! 😋'); };
    if (root.querySelector('[data-timer]')) root.querySelector('[data-timer]').onclick = e => startTimer(+e.currentTarget.dataset.timer, n + 1);
    drawTimer();
  }
  function drawTimer() {
    const box = root.querySelector('#cookTimerBox'); if (!box) return;
    if (!cookTimer) { box.innerHTML = ''; return; }
    const left = Math.max(0, Math.round((cookTimer.end - Date.now()) / 1000));
    box.innerHTML = `<div class="cook-timer ${left === 0 ? 'ring' : ''}">⏱ ${left === 0 ? 'Temps écoulé !' : Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')} <span class="small">(étape ${cookTimer.step})</span> <button class="btn small secondary" id="tStop">${left === 0 ? 'OK' : 'Arrêter'}</button></div>`;
    box.querySelector('#tStop').onclick = () => { clearInterval(cookTimer.iv); cookTimer = null; drawTimer(); };
  }
  function startTimer(min, step) {
    if (cookTimer) clearInterval(cookTimer.iv);
    cookTimer = { end: Date.now() + min * 60000, step, rung: false };
    cookTimer.iv = setInterval(() => {
      if (!document.body.contains(root)) { clearInterval(cookTimer.iv); cookTimer = null; return; }
      if (Date.now() >= cookTimer.end && !cookTimer.rung) { cookTimer.rung = true; ring(); }
      drawTimer();
    }, 1000);
    drawTimer();
  }
  draw();
}
function ring() {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.4, 0.8].forEach(t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); g.gain.value = 0.3; o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.25); });
  } catch (e) { /* son indisponible */ }
  if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
}

/* ---------- Liste de courses : ajouts libres et partage ---------- */
function libresFor(c) { return (state.libres || []).filter(l => c === 0 || l.c === c); }
function libresCard(c) {
  const xs = (state.libres || []).map((l, k) => ({ ...l, k })).filter(l => c === 0 || l.c === c);
  return `<div class="card"><h3 style="font-size:15px;color:var(--green);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px">✏️ Mes ajouts</h3>
    ${xs.map(l => `<div class="item ${l.done ? 'done' : ''}" data-lib="${l.k}" role="checkbox" aria-checked="${!!l.done}" tabindex="0"><span class="box">✓</span><span class="nm">${esc(capital(l.name))}</span><button class="btn ghost small" data-rml="${l.k}" aria-label="Supprimer ${esc(l.name)}">✕</button></div>`).join('')}
    ${c === 0 ? '<p class="small muted">Choisissez « Courses 1 » ou « Courses 2 » pour ajouter un article.</p>' : `<form class="addlib" id="fLib"><input id="iLib" type="text" placeholder="Ex. café, lessive, goûters…" aria-label="Article à ajouter" autocomplete="off"><button class="btn" type="submit">Ajouter</button></form>`}</div>`;
}
function bindLibres(main, c) {
  const f = main.querySelector('#fLib');
  if (f) f.onsubmit = e => {
    e.preventDefault();
    const v = main.querySelector('#iLib').value.trim(); if (!v) return;
    state.libres = state.libres || [];
    v.split(',').map(x => x.trim()).filter(Boolean).forEach(name => state.libres.push({ name, c }));
    save(); render();
    const inp = $('#iLib'); if (inp) inp.focus();
  };
  main.querySelectorAll('[data-rml]').forEach(b => b.onclick = e => { e.stopPropagation(); state.libres.splice(+b.dataset.rml, 1); save(); render(); });
  main.querySelectorAll('[data-lib]').forEach(el => {
    const fn = () => { const l = state.libres[+el.dataset.lib]; l.done = !l.done; save(); render(); };
    el.onclick = fn; el.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fn(); } };
  });
}
async function shareList(c, list, keyOf) {
  let txt = `🛒 ${courseTitle(c)}\n(${householdSize(state.profile)} personnes)\n`;
  let n = 0;
  for (const [cat, label] of RAYONS) {
    const items = list[cat].filter(it => !state.checks[keyOf(it)] && toBuy(c, it) !== 0);
    if (!items.length) continue;
    txt += `\n${label.toUpperCase()}\n` + items.map(it => `• ${capital(it.name)} : ${buyTxt(c, it) || itemQty(it)}`).join('\n') + '\n';
    n += items.length;
  }
  const lib = libresFor(c).filter(l => !l.done);
  if (lib.length) { txt += '\nMES AJOUTS\n' + lib.map(l => '• ' + capital(l.name)).join('\n') + '\n'; n += lib.length; }
  if (!n) { toast('Tout est déjà coché : rien à envoyer.'); return; }
  txt += '\n— Les recettes dans notre famille';
  if (navigator.share) { try { await navigator.share({ title: 'Liste de courses', text: txt }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(txt); toast('Liste copiée : collez-la dans un SMS ou un message.'); }
  catch (e) { modal('Liste à copier', `<textarea style="width:100%;min-height:300px">${esc(txt)}</textarea>`); }
}

/* ---------- Recettes préférées et écartées ---------- */
function notesCard() {
  const n = state.notes || {};
  const fav = Object.keys(n).filter(k => n[k] > 0 && RECETTES_BY_ID[k]), nope = Object.keys(n).filter(k => n[k] < 0 && RECETTES_BY_ID[k]);
  return `<div class="card"><h3 style="margin-bottom:8px">❤️ Nos recettes préférées</h3>
    ${fav.length ? fav.map(id => `<button class="alt" data-fav="${id}"><span class="t">${esc(RECETTES_BY_ID[id].n)}</span>${timePill(RECETTES_BY_ID[id])}</button>`).join('') : '<p class="small muted" style="margin:0">Touchez « 🤍 On adore » sur une recette : elle apparaîtra ici et pourra revenir dans vos menus (4 semaines après au plus tôt).</p>'}
    ${nope.length ? `<h3 style="margin:14px 0 8px">👎 Recettes écartées (${nope.length})</h3>${nope.map(id => `<div class="item" style="cursor:default"><span class="nm">${esc(RECETTES_BY_ID[id].n)}</span><button class="btn ghost small" data-unnope="${id}">Réautoriser</button></div>`).join('')}` : ''}</div>`;
}

/* ---------- Anciens menus ---------- */
function withPlan(entry, fn) {
  const keep = { plan: state.plan, extras: state.extras, libres: state.libres };
  state.plan = entry.plan; state.extras = entry.extras || []; state.libres = [];
  try { return fn(); } finally { Object.assign(state, keep); }
}
function archiveCard() {
  const a = state.archive || [];
  if (!a.length) return '';
  return `<div class="card"><h3 style="margin-bottom:8px">🗂️ Mes menus précédents</h3><p class="small muted" style="margin-top:0">${a.length > 1 ? 'Les ' + a.length + ' derniers menus' : 'Votre menu précédent'}, à relire, imprimer ou télécharger.</p>
    ${a.map((e, k) => { const s = parseISO(e.plan.start), f = addDays(s, 14); return `<div class="exprow"><div><b>Du ${s.getDate()} ${MOIS[s.getMonth()]} au ${f.getDate()} ${MOIS[f.getMonth()]} ${f.getFullYear()}</b></div>
      <div class="exbtns"><button class="btn small secondary" data-arv="${k}">👀 Voir</button><button class="btn small secondary" data-arp="${k}" aria-label="Imprimer ce menu">🖨️</button><button class="btn small secondary" data-arw="${k}" aria-label="Télécharger ce menu en Word">📄</button></div></div>`; }).join('')}</div>`;
}
function bindProfilExtras(main) {
  main.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => openFound(b.dataset.fav));
  main.querySelectorAll('[data-unnope]').forEach(b => b.onclick = () => { setNote(b.dataset.unnope, -1); render(); toast('Recette de nouveau autorisée.'); });
  const a = state.archive || [];
  main.querySelectorAll('[data-arp]').forEach(b => b.onclick = () => withPlan(a[+b.dataset.arp], () => printDoc('menu')));
  main.querySelectorAll('[data-arw]').forEach(b => b.onclick = () => withPlan(a[+b.dataset.arw], () => download(docTout(), 'Menu_complet')));
  main.querySelectorAll('[data-arv]').forEach(b => b.onclick = () => {
    const e = a[+b.dataset.arv];
    const html = withPlan(e, () => `<p class="small muted" style="margin-top:-6px">${esc(periodText())}</p>` + e.plan.days.map((d, i) => `<div class="arch-day"><b>${esc(dateLongue(parseISO(d.date)))}</b>${['l', 'd'].map(s => { const t = mealText(i, s); const m = d[s]; return `<div class="small">${s === 'l' ? 'Midi' : 'Soir'} : ${m.kind === 'recipe' ? `<button class="linkbtn" data-arr="${m.id}">${esc(t.main)}</button>` : esc(t.main)}</div>`; }).join('')}</div>`).join(''));
    modal('Menu précédent', html + `<div class="actions" style="margin-top:12px"><button class="btn secondary" id="aP">🖨️ Imprimer</button><button class="btn secondary" id="aW">📄 Word complet</button></div>`, (root, close) => {
      root.querySelectorAll('[data-arr]').forEach(x => x.onclick = () => { close(); openFound(x.dataset.arr); });
      root.querySelector('#aP').onclick = () => { close(); withPlan(e, () => printDoc('menu')); };
      root.querySelector('#aW').onclick = () => withPlan(e, () => download(docTout(), 'Menu_complet'));
    });
  });
}

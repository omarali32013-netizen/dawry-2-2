'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

function toast(msg) {
  const d = document.createElement('div');
  d.className = 'toast'; d.textContent = msg;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 2600);
}

/* ===== 1) بيانات فريق 2/2 والخطط ===== */
const DEFAULT_STARTERS = [
  { id: 'p1', name: 'أنس إبراهيم', role: 'حارس', posKey: 'gk' },
  { id: 'p2', name: 'معاذ', role: 'دفاع', posKey: 'd1' },
  { id: 'p3', name: 'عبدالرحمن', role: 'دفاع', posKey: 'd2' },
  { id: 'p4', name: 'حمزة خالد', role: 'وسط', posKey: 'm1' },
  { id: 'p5', name: 'عمر علي', role: 'هجوم', posKey: 'f1' },
  { id: 'p6', name: 'حمزة عمرو', role: 'هجوم', posKey: 'f2' }
];
const DEFAULT_BENCH = [
  { id: 'b2', name: 'عمر بكري', role: 'دفاع' },
  { id: 'b3', name: 'سيف أحمد', role: 'وسط' },
  { id: 'b4', name: 'سيف إبراهيم', role: 'دفاع' },
  { id: 'b5', name: 'أحمد فراج', role: 'هجوم' }
];

const TACTICS = {
  balanced: {
    name: 'توازن 2-1-2 (الأساسية)',
    desc: 'أنس في الحراسة، معاذ وعبدالرحمن دفاع، حمزة خالد في النص للربط، وعمر علي وحمزة عمرو هجوم.',
    coords: { gk:[10,50], d1:[30,26], d2:[30,74], m1:[52,50], f1:[75,28], f2:[75,72] }
  },
  attack: {
    name: 'هجوم كاسح 1-2-2',
    desc: 'ضغط عالي لتسجيل هدف مبكر مع تأمين بمدافع واحد ثابت ورا.',
    coords: { gk:[12,50], d1:[30,50], d2:[54,22], m1:[54,78], f1:[78,32], f2:[78,68] }
  },
  counter: {
    name: 'دفاع ومرتدات 3-1-1',
    desc: 'تأمين قوي أمام مرمى أنس إبراهيم والاعتماد على المرتدات السريعة.',
    coords: { gk:[9,50], d1:[28,22], d2:[28,78], m1:[32,50], f1:[56,50], f2:[78,50] }
  },
  diamond: {
    name: 'تيكي تاكا 2-2-1',
    desc: 'توزيع ماسي للتمرير السريع والمثلثات والسيطرة على نص الملعب.',
    coords: { gk:[10,50], d1:[28,32], d2:[28,68], m1:[54,22], f1:[54,78], f2:[78,50] }
  }
};

const DEFAULT_MATCHES = [
  { id: 'm1', opp: '2/4', time: 'الحصة 4 — 9:40 ص', us: '', them: '' },
  { id: 'm2', opp: '2/1', time: 'الحصة 4/5', us: '', them: '' },
  { id: 'm3', opp: '2/3', time: 'الحصة 5', us: '', them: '' }
];

/* ===== 2) الإطار المشترك (شريط التنقل + الوضع الليلي + الصوت + المدرب الذكي) ===== */
const PAGES = [
  ['index.html', 'الرئيسية والملعب'],
  ['games.html', 'التركيز وسجل في الهدف'],
  ['cheering.html', 'غرفة الملابس']
];

function buildChrome() {
  const cur = location.pathname.split('/').pop() || 'index.html';
  const links = PAGES.map(([h, t]) => `<a href="${h}"${h === cur ? ' class="active"' : ''}>${t}</a>`).join('');
  document.body.insertAdjacentHTML('afterbegin', `
  <header class="navbar">
    <a class="brand" href="index.html"><i class="fa-solid fa-futbol"></i><span>دوري الفصول — 2/2</span></a>
    <button class="icon-btn nav-toggle" id="navToggle" type="button" aria-label="القائمة"><i class="fa-solid fa-bars"></i></button>
    <nav class="nav-links" id="navLinks">${links}
      <span class="tools">
        <button class="icon-btn" id="btnSound" type="button" title="صوت النقر"><i class="fa-solid fa-volume-xmark"></i></button>
        <button class="icon-btn" id="btnTheme" type="button" title="الوضع الليلي"><i class="fa-solid fa-moon"></i></button>
      </span>
    </nav>
  </header>`);

  document.body.insertAdjacentHTML('beforeend', `
  <footer class="footer">الموقع الرسمي لفريق فصل 2/2 — دوري الفصول (الحصة 4 و 5) | بالتوفيق يا أبطال!</footer>
  <button class="fab" id="chatFab" type="button"><i class="fa-solid fa-whistle"></i><i class="fa-solid fa-robot"></i><span>المدرب الذكي</span></button>
  <aside class="chat" id="chat" aria-hidden="true">
    <div class="chat-head"><i class="fa-solid fa-futbol"></i><strong>المدرب الذكي لـ 2/2</strong><button class="icon-btn" id="chatClose" type="button"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="chat-log" id="chatLog"></div>
    <div class="chips" id="chips"></div>
    <form class="chat-form" id="chatForm" autocomplete="off">
      <input id="chatInput" type="text" placeholder="اسأل المدرب عن خطة أو نصيحة...">
      <button class="send" type="submit"><i class="fa-solid fa-paper-plane"></i></button>
    </form>
  </aside>`);
}

function initTheme() {
  const apply = t => { document.documentElement.dataset.theme = t; $('#btnTheme i').className = 'fa-solid ' + (t === 'dark' ? 'fa-sun' : 'fa-moon'); };
  apply(store.get('d22_theme', 'dark'));
  $('#btnTheme').addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('d22_theme', t); apply(t);
  });
}

let actx;
function clickSound() {
  if (!store.get('d22_sound', false)) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = 540; g.gain.setValueAtTime(.04, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + .08);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + .09);
  } catch (e) {}
}
function initSound() {
  const b = $('#btnSound');
  const paint = () => { const on = store.get('d22_sound', false); b.setAttribute('aria-pressed', on); b.firstElementChild.className = 'fa-solid ' + (on ? 'fa-volume-high' : 'fa-volume-xmark'); };
  paint();
  b.addEventListener('click', () => { store.set('d22_sound', !store.get('d22_sound', false)); paint(); });
  document.addEventListener('click', e => { if (e.target.closest('button,a') && e.target.closest('button') !== b) clickSound(); });
}

/* ===== 3) المدرب الذكي ===== */
const COACH_CHIPS = ['إيه أحسن خطة؟', 'نصيحة للحارس أنس', 'إزاي نكسب 2/4؟', 'نصيحة للتركيز'];
function coachReply(q) {
  q = q.trim();
  if (q.includes('خطة') || q.includes('تشكيلة')) return 'ابدأ بخطة التوازن 2-2 (معاذ وعبدالرحمن ورا، عمر علي وحمزة عمرو قدام). لو اتأخرت في النتيجة حوّل فوراً لهجوم كاسح 1-3!';
  if (q.includes('أنس') || q.includes('حارس')) return 'نصيحة لأنس إبراهيم: خليك فاتح زاوية جسمك، وجّه معاذ وعبدالرحمن بصوت عالي، وابدأ الهجمة المرتدة بسرعة بإيدك.';
  if (q.includes('2/4') || q.includes('2/1') || q.includes('2/3') || q.includes('نكسب')) return 'مفتاح الفوز في الخماسي: التمرير السريع من لمسة واحدة، عدم الاحتفاظ بالكرة زيادة، واستغلال الدكة القوية (حمزة خالد، عمر بكري، سيف أحمد، سيف إبراهيم، أحمد فراج) عشان النفس ما يقطعش!';
  if (q.includes('تركيز')) return 'جربوا اختبار سرعة رد الفعل واختبار الأرقام في صفحة "التركيز وسجل في الهدف" قبل النزول للملعب، وناموا بدري النهاردة!';
  return 'يا بطل 2/2، أهم حاجة الروح الجماعية والتمرير السريع. اسألني عن الخطة، الحارس، أو التبديلات!';
}
function initCoach() {
  const chat = $('#chat'), log = $('#chatLog');
  let welcomed = false;
  const add = (role, txt) => {
    const d = document.createElement('div'); d.className = 'msg ' + role; d.textContent = txt;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  };
  const open = on => {
    chat.classList.toggle('open', on); chat.setAttribute('aria-hidden', String(!on));
    if (on && !welcomed) { welcomed = true; add('bot', 'أهلاً بأبطال 2/2! أنا المدرب الذكي، جاهز لأي سؤال تكتيكي قبل ماتش بكرة 9:40.'); }
  };
  $('#chatFab').addEventListener('click', () => open(true));
  $('#chatClose').addEventListener('click', () => open(false));
  $('#chatForm').addEventListener('submit', e => {
    e.preventDefault(); const i = $('#chatInput'), q = i.value.trim(); if (!q) return;
    i.value = ''; add('user', q);
    setTimeout(() => add('bot', coachReply(q)), 300);
  });
  COACH_CHIPS.forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c;
    b.addEventListener('click', () => { add('user', c); setTimeout(() => add('bot', coachReply(c)), 250); });
    $('#chips').appendChild(b);
  });
}

/* ===== 4) الصفحة الرئيسية: العداد + المباريات + الملعب التفاعلي ===== */
function initCountdown() {
  // غداً الساعة 9:40 صباحاً (23 ديسمبر 2026)
  const target = new Date('2026-12-23T09:40:00');
  const tick = () => {
    const now = new Date();
    let diff = target - now;
    if (diff <= 0) {
      $('#cdDays').textContent = '00'; $('#cdHours').textContent = '00';
      $('#cdMins').textContent = '00'; $('#cdSecs').textContent = '00';
      $('#cdStatus').textContent = 'صفارة البداية! بالتوفيق لفريق 2/2!';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    $('#cdDays').textContent = String(d).padStart(2, '0');
    $('#cdHours').textContent = String(h).padStart(2, '0');
    $('#cdMins').textContent = String(m).padStart(2, '0');
    $('#cdSecs').textContent = String(s).padStart(2, '0');
  };
  tick();
  setInterval(tick, 1000);
}

function initMatches() {
  let matches = store.get('d22_matches', DEFAULT_MATCHES);
  const calcPoints = () => {
    let pts = 0;
    matches.forEach(m => {
      if (m.us !== '' && m.them !== '') {
        const u = Number(m.us), t = Number(m.them);
        if (u > t) pts += 3; else if (u === t) pts += 1;
      }
    });
    $('#pointsSummary').textContent = `نقاط 2/2 الحالية: ${pts} نقطة`;
  };
  const render = () => {
    $('#matchesGrid').innerHTML = matches.map((m, idx) => `
      <article class="glass match-card">
        <div class="match-meta"><span>المباراة ${idx + 1}</span><span>${m.time}</span></div>
        <div class="match-teams">
          <span class="team-pill us">فصل 2/2</span>
          <span class="vs">VS</span>
          <span class="team-pill">فصل ${m.opp}</span>
        </div>
        <div class="score-row">
          <input type="number" min="0" max="30" placeholder="-" value="${m.us}" data-idx="${idx}" data-side="us" aria-label="أهداف 2/2">
          <strong>:</strong>
          <input type="number" min="0" max="30" placeholder="-" value="${m.them}" data-idx="${idx}" data-side="them" aria-label="أهداف ${m.opp}">
        </div>
      </article>`).join('');
    calcPoints();
  };
  $('#matchesGrid').addEventListener('input', e => {
    const inp = e.target.closest('input'); if (!inp) return;
    matches[inp.dataset.idx][inp.dataset.side] = inp.value;
    store.set('d22_matches', matches);
    calcPoints();
  });
  $('#resetScores').addEventListener('click', () => {
    matches = JSON.parse(JSON.stringify(DEFAULT_MATCHES));
    store.set('d22_matches', matches); render(); toast('تم تصفير النتائج');
  });
  render();
}

function initPitch() {
  let starters = store.get('d22_starters_v6', DEFAULT_STARTERS);
  let bench = store.get('d22_bench_v6', DEFAULT_BENCH);
  let activeTactic = store.get('d22_tactic', 'balanced');
  let selectedStarter = null;
  let selectedBench = null;

  const save = () => {
    store.set('d22_starters_v6', starters);
    store.set('d22_bench_v6', bench);
    store.set('d22_tactic', activeTactic);
  };

  const renderTactics = () => {
    $('#tacticsBar').innerHTML = Object.entries(TACTICS).map(([k, t]) =>
      `<button type="button" class="chipf${k === activeTactic ? ' active' : ''}" data-t="${k}">${t.name}</button>`
    ).join('');
    $('#tacticInfo').innerHTML = `<strong><i class="fa-solid fa-lightbulb" style="color:var(--gold)"></i> ${TACTICS[activeTactic].name}:</strong> ${TACTICS[activeTactic].desc}`;
  };

  const renderPitch = () => {
    const pitch = $('#pitch');
    $$('.player-node', pitch).forEach(n => n.remove());
    const coords = TACTICS[activeTactic].coords;
    starters.forEach((p, idx) => {
      const [x, y] = coords[p.posKey] || [50, 50];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'player-node' + (p.posKey === 'gk' ? ' gk' : '') + (selectedStarter === idx ? ' selected' : '');
      btn.style.left = x + '%'; btn.style.top = y + '%';
      const num = p.posKey === 'gk' ? '1' : String(idx + 1);
      btn.innerHTML = `<span class="player-circle">${num}</span><span class="player-label">${p.name}</span>`;
      btn.addEventListener('click', () => {
        if (selectedBench !== null) {
          swap(idx, selectedBench);
        } else {
          selectedStarter = selectedStarter === idx ? null : idx;
          renderPitch();
        }
      });
      pitch.appendChild(btn);
    });
  };

  const renderBench = () => {
    $('#benchCount').textContent = bench.length;
    $('#benchList').innerHTML = bench.map((p, idx) => `
      <div class="bench-item${selectedBench === idx ? ' selected' : ''}" data-idx="${idx}">
        <div class="p-info">
          <i class="fa-solid fa-shirt" style="color:var(--gold)"></i>
          <span>${p.name}</span>
          <span class="tag">${p.role}</span>
        </div>
        <button class="del-p" type="button" data-del="${idx}" title="حذف اللاعب"><i class="fa-solid fa-trash"></i></button>
      </div>`).join('');
  };

  const swap = (sIdx, bIdx) => {
    const s = starters[sIdx], b = bench[bIdx];
    const posKey = s.posKey;
    starters[sIdx] = { ...b, posKey };
    bench[bIdx] = { id: s.id, name: s.name, role: s.role };
    selectedStarter = null; selectedBench = null;
    save(); renderPitch(); renderBench();
    toast(`تم التبديل: نزل ${starters[sIdx].name} مكان ${bench[bIdx].name}`);
  };

  $('#tacticsBar').addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    activeTactic = b.dataset.t; save(); renderTactics(); renderPitch();
  });

  $('#benchList').addEventListener('click', e => {
    const del = e.target.closest('[data-del]');
    if (del) {
      const idx = Number(del.dataset.del);
      bench.splice(idx, 1); selectedBench = null; save(); renderBench(); return;
    }
    const item = e.target.closest('.bench-item'); if (!item) return;
    const idx = Number(item.dataset.idx);
    if (selectedStarter !== null) {
      swap(selectedStarter, idx);
    } else {
      selectedBench = selectedBench === idx ? null : idx;
      renderBench();
    }
  });

  $('#toggleAddBtn').addEventListener('click', () => {
    const f = $('#addPlayerForm'); f.hidden = !f.hidden;
    if (!f.hidden) $('#newPlayerName').focus();
  });

  $('#addPlayerForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#newPlayerName').value.trim(); if (!name) return;
    const role = $('#newPlayerRole').value;
    bench.push({ id: 'u' + Date.now(), name, role });
    e.target.reset(); e.target.hidden = true;
    save(); renderBench(); toast(`تمت إضافة ${name} للدكة!`);
  });

  $('#resetSquad').addEventListener('click', () => {
    starters = JSON.parse(JSON.stringify(DEFAULT_STARTERS));
    bench = JSON.parse(JSON.stringify(DEFAULT_BENCH));
    activeTactic = 'balanced'; selectedStarter = null; selectedBench = null;
    save(); renderTactics(); renderPitch(); renderBench();
    toast('تمت استعادة تشكيلة 2/2 الأصلية');
  });

  renderTactics(); renderPitch(); renderBench();
}

/* ===== 5) صفحة الألعاب واختبارات التركيز ===== */
function initGames() {
  const best = store.get('d22_best', {});
  const showBest = () => {
    if (best.goal !== undefined) $('#goalBest').textContent = `أعلى: ${best.goal}/5`;
    if (best.react !== undefined) $('#reactBest').textContent = `أسرع: ${best.react}ms`;
    if (best.focus !== undefined) $('#focusBest').textContent = `أسرع: ${best.focus}ث`;
    if (best.quiz !== undefined) $('#quizBest').textContent = `أعلى: ${best.quiz}/5`;
  };
  const saveBest = (k, val, lower = false) => {
    if (best[k] === undefined || (lower ? val < best[k] : val > best[k])) {
      best[k] = val; store.set('d22_best', best); showBest();
    }
  };
  showBest();

  /* 1) لعبة سجل في الهدف */
  let goals = 0, shots = 5, locked = false;
  const keeperPos = ['16%', '50%', '84%'];
  const resetGoal = () => {
    goals = 0; shots = 5; locked = false;
    $('#goalScore').textContent = 'الأهداف: 0';
    $('#goalShots').textContent = 'المتبقي: 5';
    $('#goalMsg').textContent = 'اضغط على أي زاوية في المرمى للتصويب!';
    $('#keeper').style.left = '50%';
    $('#ballSpot').style.transform = 'none';
  };
  $$('.goal-zone').forEach(btn => btn.addEventListener('click', () => {
    if (locked || shots <= 0) return;
    locked = true;
    const z = Number(btn.dataset.zone);
    const kz = Math.floor(Math.random() * 3);
    $('#keeper').style.left = keeperPos[kz];
    const dx = z === 0 ? 75 : z === 2 ? -75 : 0;
    $('#ballSpot').style.transform = `translate(${dx}px, -110px) scale(.75)`;
    shots--;
    if (z !== kz) {
      goals++;
      $('#goalMsg').textContent = 'جووول عالمي! تسديدة لا تُصد!';
    } else {
      $('#goalMsg').textContent = 'تصدى لها الحارس! حاول في الزاوية التانية.';
    }
    $('#goalScore').textContent = 'الأهداف: ' + goals;
    $('#goalShots').textContent = 'المتبقي: ' + shots;
    setTimeout(() => {
      $('#ballSpot').style.transform = 'none';
      locked = false;
      if (shots === 0) {
        saveBest('goal', goals);
        $('#goalMsg').textContent = `انتهت الجولة! سجلت ${goals} من 5 أهداف.`;
      }
    }, 650);
  }));
  $('#goalReset').addEventListener('click', resetGoal);

  /* 2) اختبار سرعة رد الفعل */
  const rBox = $('#reactBox');
  let rState = 'idle', rTimer, rStart;
  rBox.addEventListener('click', () => {
    if (rState === 'idle') {
      rState = 'wait'; rBox.className = 'react-box wait';
      rBox.textContent = 'استعد... انتظر اللون الأخضر';
      rTimer = setTimeout(() => {
        rState = 'go'; rBox.className = 'react-box go';
        rBox.textContent = 'اضغط الآن!';
        rStart = performance.now();
      }, 1500 + Math.random() * 2500);
    } else if (rState === 'wait') {
      clearTimeout(rTimer); rState = 'idle'; rBox.className = 'react-box';
      rBox.textContent = 'استعجلت! اضغط للمحاولة تاني';
    } else if (rState === 'go') {
      const ms = Math.round(performance.now() - rStart);
      rState = 'idle'; rBox.className = 'react-box';
      rBox.textContent = `${ms} مللي ثانية — اضغط لإعادة المحاولة`;
      $('#reactMsg').textContent = ms < 260 ? 'رد فعل خرافي! جاهز للماتش!' : 'ممتاز، حاول تكسر رقمك!';
      saveBest('react', ms, true);
    }
  });

  /* 3) اختبار التركيز البصري 1-9 */
  let fNext = 1, fStart = 0;
  const startFocus = () => {
    fNext = 1; fStart = performance.now();
    const nums = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - .5);
    $('#focusMsg').textContent = 'اضغط على رقم 1 الآن!';
    $('#focusGrid').innerHTML = nums.map(n => `<button type="button" class="f-cell" data-n="${n}">${n}</button>`).join('');
  };
  $('#focusGrid').addEventListener('click', e => {
    const b = e.target.closest('.f-cell'); if (!b || b.classList.contains('done')) return;
    const n = Number(b.dataset.n);
    if (n === fNext) {
      b.classList.add('done'); fNext++;
      if (fNext > 9) {
        const sec = ((performance.now() - fStart) / 1000).toFixed(2);
        $('#focusMsg').textContent = `عاش! خلصتها في ${sec} ثانية!`;
        saveBest('focus', Number(sec), true);
      } else {
        $('#focusMsg').textContent = `ممتاز! دور على رقم ${fNext}`;
      }
    } else {
      b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 300);
    }
  });
  $('#focusStart').addEventListener('click', startFocus);
  startFocus();

  /* 4) اختبار التكتيك السريع */
  const QUESTIONS = [
    { q: 'في كرة الخماسي، إيه أهم حاجة لما الفريق الخصم يضغط عليك؟', opts: ['التمرير السريع من لمسة', 'الوقوف بالكرة', 'التشتيت العشوائي', 'الرجوع للحارس دايماً'], a: 'التمرير السريع من لمسة' },
    { q: 'لو فريق 2/2 متقدم بهدف وآخر دقيقتين، أنسب خطة هي؟', opts: ['دفاع ومرتدات 3-1', 'هجوم كاسح بدون دفاع', 'تغيير الحارس', 'اللعب الفردي'], a: 'دفاع ومرتدات 3-1' },
    { q: 'أهم دور للمدافعين (معاذ وعبدالرحمن) عند الهجوم؟', opts: ['واحد يساند وواحد يغطي ورا', 'الاتنين يفضلوا جوه الجون', 'الاتنين يطلعوا هجوم', 'عدم التمرير'], a: 'واحد يساند وواحد يغطي ورا' },
    { q: 'إيه فايدة الدكة القوية في دوري الحصة 4 و 5؟', opts: ['تبديلات سريعة للحفاظ على اللياقة', 'تضييع الوقت', 'ملهاش لازمة', 'تغيير القوانين'], a: 'تبديلات سريعة للحفاظ على اللياقة' },
    { q: 'لما الحارس أنس يمسك الكرة، إيه أسرع طريقة لصناعة هدف؟', opts: ['تمريرة سريعة باليد للمهاجم الفاضي', 'الانتظار 10 ثواني', 'تشتيت الكرة بره الملعب', 'المراوغة جوه المنطقة'], a: 'تمريرة سريعة باليد للمهاجم الفاضي' }
  ];
  $('#quizStart').addEventListener('click', () => {
    let i = 0, sc = 0;
    const box = $('#quizBox');
    const draw = () => {
      const item = QUESTIONS[i];
      box.innerHTML = `<p class="tag">سؤال ${i + 1} من ${QUESTIONS.length}</p><h3 style="margin:8px 0">${item.q}</h3><div class="opts"></div>`;
      item.opts.forEach(o => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = o;
        b.addEventListener('click', () => {
          const ok = o === item.a; if (ok) sc++;
          $$('.opt', box).forEach(x => { x.disabled = true; if (x.textContent === item.a) x.classList.add('ok'); });
          if (!ok) b.classList.add('bad');
          setTimeout(() => {
            i++;
            if (i < QUESTIONS.length) draw();
            else {
              saveBest('quiz', sc);
              box.innerHTML = `<h3>نتيجتك: ${sc} من ${QUESTIONS.length}</h3><p class="lead">${sc >= 4 ? 'عقلية تكتيكية عالمية!' : 'كويس، راجع الخطط في الصفحة الرئيسية!'}</p><button class="btn gold sm" type="button" id="qAgain">إعادة الاختبار</button>`;
              $('#qAgain', box).addEventListener('click', () => $('#quizStart') || (i = 0, sc = 0, draw()));
            }
          }, 700);
        });
        $('.opts', box).appendChild(b);
      });
    };
    draw();
  });
}

/* ===== 6) غرفة الملابس وبطاقة التشجيع PNG ===== */
function downloadCheerPNG(d) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1080, 1080); g.addColorStop(0, '#0b2538'); g.addColorStop(1, '#146c43');
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
  x.strokeStyle = '#e0a82e'; x.lineWidth = 12; x.strokeRect(45, 45, 990, 990);
  x.direction = 'rtl'; x.textAlign = 'center';
  x.fillStyle = '#e0a82e'; x.font = '800 62px Cairo, sans-serif'; x.fillText('دوري الفصول — فريق 2/2', 540, 180);
  x.fillStyle = '#fff'; x.font = '600 36px Cairo, sans-serif'; x.fillText('الحصة 4 و 5 • الساعة 9:40 صباحاً', 540, 250);
  x.font = '700 48px Cairo, sans-serif';
  let line = '', y = 440;
  d.text.split(/\s+/).forEach(w => {
    const t = line ? line + ' ' + w : w;
    if (x.measureText(t).width > 820 && line) { x.fillText(line, 540, y); y += 72; line = w; } else line = t;
  });
  x.fillText(line, 540, y);
  x.fillStyle = '#e0a82e'; x.font = '800 54px Cairo, sans-serif'; x.fillText(d.name, 540, 860);
  x.fillStyle = '#cfe2ee'; x.font = '600 36px Cairo, sans-serif'; x.fillText(d.role, 540, 925);
  c.toBlob(b => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'تشجيع-2-2.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

function initCheering() {
  const read = () => ({ name: $('#cName').value.trim(), role: $('#cRole').value, text: $('#cText').value.trim() });
  const render = () => {
    const list = store.get('d22_cheers', [
      { name: 'عمر علي', role: 'لاعب أساسي', text: 'يا أبطال 2/2، تركيز من أول ثانية والكأس بتاعنا بإذن الله!' }
    ]);
    $('#cheerList').innerHTML = list.map((c, i) => `
      <article class="glass cheer-card">
        <span class="tag">${c.role}</span>
        <h3>${c.name}</h3>
        <p>${c.text}</p>
        <div style="display:flex;gap:8px;margin-top:auto">
          <button class="btn sm" type="button" data-dl="${i}"><i class="fa-solid fa-download"></i> PNG</button>
          <button class="btn sm" type="button" data-del="${i}">حذف</button>
        </div>
      </article>`).join('');
  };
  $('#cheerForm').addEventListener('submit', e => {
    e.preventDefault(); const d = read(); if (!d.name || !d.text) return;
    const list = store.get('d22_cheers', []); list.unshift(d);
    store.set('d22_cheers', list); e.target.reset(); render(); toast('تم حفظ رسالتك!');
  });
  $('#cDownload').addEventListener('click', () => {
    const d = read(); if (!d.name || !d.text) { $('#cName').reportValidity(); return; }
    downloadCheerPNG(d);
  });
  $('#cheerList').addEventListener('click', e => {
    const list = store.get('d22_cheers', []);
    const dl = e.target.closest('[data-dl]'); if (dl) downloadCheerPNG(list[dl.dataset.dl]);
    const del = e.target.closest('[data-del]'); if (del) { list.splice(del.dataset.del, 1); store.set('d22_cheers', list); render(); }
  });
  render();
}

/* ===== التشغيل ===== */
buildChrome(); initTheme(); initSound(); initCoach();
$('#navToggle').addEventListener('click', () => $('#navLinks').classList.toggle('open'));
const page = document.body.dataset.page;
if (page === 'home') { initCountdown(); initMatches(); initPitch(); }
if (page === 'games') initGames();
if (page === 'cheering') initCheering();

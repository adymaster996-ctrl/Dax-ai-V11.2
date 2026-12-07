// Dax Personal Tutor: a structured 4-hour learning plan for any skill.
// Plan is built locally (works offline); each session sends a focused teaching prompt to the chat.
(() => {
  const KEY = 'dax_tutor_v1';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SESSIONS = [
    ['Map the skill', 'Give a clear map of the skill: what it is, the 5-8 core sub-skills, key vocabulary, and which 20% of it gives most of the results. Then show what a beginner can realistically do after 4 hours.'],
    ['Setup and first win', 'Tell me exactly what tools or materials I need (cheap or free options first) and walk me step by step through the simplest possible first result so I finish with a real win.'],
    ['Core technique 1', 'Teach the most important core technique with a worked example, common mistakes, and a quick check question. Explain why it works, not just how.'],
    ['Practice drill', 'Give me 3 short graded drills on what I have learned so far. Wait for my answers one at a time, then correct me kindly and specifically.'],
    ['Core technique 2', 'Teach the second most important technique, building on the first. Include a worked example and how it combines with the previous technique.'],
    ['Combine and apply', 'Set a small realistic project that combines everything so far. Guide me through it in steps without doing it for me; give hints before answers.'],
    ['Fix weak spots', 'Quiz me with 5 mixed questions or tasks on everything so far, find my weak spots, then re-teach those parts in a different way.'],
    ['Show-off and next steps', 'Have me complete a final mini-challenge, give honest feedback, then give me a 30-day practice plan, the best free resources, and the habits that make progress fastest.']
  ];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  let state = load(), timer = null, left = 0;

  const avg = st => { const v = Object.values(st.rating || {}); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const weak = st => (st.done || []).filter(i => (st.rating || {})[i] && st.rating[i] <= 2).map(i => SESSIONS[i][0]);
  function adapt(st, i) {
    const a = avg(st), w = weak(st), out = [];
    if (a && a <= 2.5) out.push('The learner is finding this hard: slow down, use simpler words, smaller steps and more everyday analogies.');
    else if (a >= 4.2) out.push('The learner is finding this easy: move faster, skip basics they know, and add a harder stretch task.');
    if (w.length) out.push('They rated these earlier sessions as weak, so weave in quick revision of: ' + w.join(', ') + '.');
    if (st.notes && st.notes[i - 1]) out.push('Their note after the last session: "' + st.notes[i - 1] + '".');
    return out.join(' ');
  }
  const prompt = (st, i) => `PERSONAL TUTOR - Session ${i + 1} of 8 (${SESSIONS[i][0]}), about 30 minutes of a 4-hour course.
Skill: ${st.skill}. My level: ${st.level}. My goal: ${st.goal || 'get a solid beginner foundation'}.
${SESSIONS[i][1]}
${adapt(st, i)}
Be a patient tutor: short explanations, one step at a time, ask me to try things and check my work, and keep this session to about 30 minutes. Be honest that 4 hours builds a strong beginner foundation rather than mastery, and say plainly when you are unsure instead of guessing. If this skill is risky (medical, electrical, legal, etc.) include safety notes. ${i ? 'Continue from the previous sessions in this chat.' : ''}`;

  function ui() {
    if ($('daxTutorDialog')) return;
    const d = document.createElement('dialog');
    d.id = 'daxTutorDialog'; d.className = 'settings-dialog';
    d.innerHTML = '<div class="settings-inner"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">🎓 Personal Tutor</h3><button type="button" id="tutorClose" class="settings-btn">Close</button></div><div id="tutorBody"></div></div>';
    document.body.appendChild(d);
    $('tutorClose').onclick = () => d.close();
    d.addEventListener('click', onClick);
    d.addEventListener('close', () => stopTimer());
  }
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

  function render() {
    const b = $('tutorBody');
    if (!state) {
      b.innerHTML = `<p>Learn any skill in 4 hours: 8 focused 30-minute sessions with teaching, practice and feedback. Four hours builds a strong beginner foundation, not mastery.</p>
      <label>What skill?<input id="tutSkill" maxlength="80" placeholder="e.g. guitar chords, Python, bread baking"></label>
      <label>Your level<select id="tutLevel"><option>complete beginner</option><option>some experience</option><option>intermediate</option></select></label>
      <label>Your goal (optional)<input id="tutGoal" maxlength="160" placeholder="e.g. play 3 songs"></label>
      <p><button type="button" class="settings-btn" data-act="start">Build my 4-hour course</button></p>`;
      return;
    }
    const done = state.done.length, pct = Math.round(done / 8 * 100);
    b.innerHTML = `<p><b>${esc(state.skill)}</b> · ${esc(state.level)}<br>${done}/8 sessions · ${done * 30} of 240 minutes (${pct}%)</p>
    <div style="height:8px;border-radius:6px;background:#8883;overflow:hidden"><div style="height:100%;width:${pct}%;background:#4f8cff"></div></div>
    <div id="tutTimer" style="font-size:22px;margin:10px 0" aria-live="polite">${timer ? fmt(left) : ''}</div>
    ${SESSIONS.map((s, i) => `<div style="padding:8px 0;border-top:1px solid #8885;display:flex;gap:8px;align-items:center;justify-content:space-between"><span>${state.done.includes(i) ? '✅' : (i === state.next ? '▶️' : '⬜')} <b>${i + 1}. ${esc(s[0])}</b> <small>30 min</small></span><span><button type="button" class="settings-btn" data-act="go" data-i="${i}">${state.done.includes(i) ? 'Redo' : 'Start'}</button>${!state.done.includes(i) ? ` <button type="button" class="settings-btn" data-act="done" data-i="${i}">Done</button>` : ''}</span></div>`).join('')}
    ${state.rate != null ? `<div style="padding:10px;border:1px solid #8885;border-radius:10px;margin:8px 0"><b>How confident do you feel about "${esc(SESSIONS[state.rate][0])}"?</b><div style="margin:6px 0">${[1,2,3,4,5].map(n => `<button type="button" class="settings-btn" data-act="rate" data-n="${n}">${n}</button>`).join(' ')}</div><small>1 = lost, 5 = could teach it. This tunes your next session.</small></div>` : ''}
    <div style="margin-top:10px;padding:10px;border:1px dashed #8885;border-radius:10px;font-size:13px"><b>Tutor self-check</b><br>${selfCheck()}</div>
    ${done === 8 ? '<p><b>Course complete!</b> Ask Dax for your 30-day practice plan to keep going.</p>' : ''}
    <p><button type="button" class="settings-btn" data-act="reset">New skill</button></p>`;
  }

  function selfCheck() {
    const a = avg(state), w = weak(state), mins = Object.values(state.mins || {}).reduce((x, y) => x + y, 0);
    const rows = [
      'What I know about you: your skill, level, goal, ' + Object.keys(state.rating || {}).length + ' confidence rating(s) and ' + mins + ' tracked minute(s), stored only in this browser.',
      a ? 'Your average confidence is ' + a.toFixed(1) + '/5, so I am ' + (a <= 2.5 ? 'slowing down and simplifying.' : a >= 4.2 ? 'speeding up and adding stretch tasks.' : 'keeping the pace steady.') : 'No confidence ratings yet, so I am using the default pace.',
      w.length ? 'Weak spots I will revisit: ' + w.join(', ') + '.' : 'No weak spots flagged.',
      (navigator.onLine ? 'Online: the AI can teach live.' : 'Offline: I can track progress, but teaching needs the online AI.'),
      'Limits: I cannot see or hear you, I only know what you tell me, and the AI can make mistakes, so verify anything important. I am software, not conscious.'
    ];
    return rows.map(esc).join('<br>');
  }

  function sendToChat(text) {
    const input = $('message'); if (!input) return;
    input.value = text; input.dispatchEvent(new Event('input', { bubbles: true }));
    const f = input.form; if (f && f.requestSubmit) f.requestSubmit(); else $('sendBtn')?.click();
  }

  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const act = t.dataset.act, i = +t.dataset.i;
    if (act === 'start') {
      const skill = $('tutSkill').value.trim(); if (!skill) { $('tutSkill').focus(); return; }
      state = { skill, level: $('tutLevel').value, goal: $('tutGoal').value.trim(), done: [], next: 0, rating: {}, notes: {}, mins: {} };
      save(state); render();
    } else if (act === 'go') {
      stopTimer(); left = 1800;
      timer = setInterval(() => { left--; const el = $('tutTimer'); if (el) el.textContent = left > 0 ? fmt(left) : '⏰ Time is up. Mark it done when ready.'; if (left <= 0) stopTimer(); }, 1000);
      $('daxTutorDialog').close(); sendToChat(prompt(state, i));
      state.next = i; state.t0 = Date.now(); state.cur = i; save(state);
    } else if (act === 'done') {
      stopTimer(); if (!state.done.includes(i)) state.done.push(i);
      if (state.t0 && state.cur === i) { state.mins[i] = Math.max(1, Math.round((Date.now() - state.t0) / 60000)); state.t0 = null; }
      state.next = Math.min(7, Math.max(...state.done) + 1); state.rate = i; save(state); render();
    } else if (act === 'rate') {
      state.rating[state.rate] = +t.dataset.n; state.rate = null; save(state); render();
    } else if (act === 'reset') {
      if (confirm('Start a new skill? Current progress will be cleared.')) { stopTimer(); state = null; try { localStorage.removeItem(KEY); } catch {} render(); }
    }
  }

  function open() { ui(); render(); $('daxTutorDialog').showModal(); }
  function init() {
    const anchor = $('v11ToolsBtn'); if (!anchor || $('tutorBtn')) return;
    const b = document.createElement('button');
    b.id = 'tutorBtn'; b.type = 'button'; b.className = anchor.className; b.textContent = '🎓 Tutor';
    b.addEventListener('click', open); anchor.insertAdjacentElement('afterend', b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.daxTutor = { open };
})();

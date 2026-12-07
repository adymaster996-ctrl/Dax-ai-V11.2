// Offline Live: talk to offline Dax hands-free. It listens, answers from the offline knowledge
// (encyclopedia, dictionary, jokes and study tools) and speaks the answer. No internet needed.
(() => {
  const $ = id => document.getElementById(id);
  let live = false, rec = null, logEl = null;

  function say(text, next) {
    if (!('speechSynthesis' in window)) { next(); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 0.95;
    u.onend = next; u.onerror = next;
    speechSynthesis.speak(u);
  }
  function addLine(who, text) {
    if (!logEl) return;
    const p = document.createElement('p');
    p.innerHTML = `<b>${who === 'you' ? 'You' : 'Dax'}:</b> ${String(text).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}`;
    logEl.appendChild(p); logEl.scrollTop = logEl.scrollHeight;
  }
  const turns = [];
  async function askOnline(q) {
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: q, style: 'fast', history: turns.slice(-8) }) });
    if (res.status === 401) { location.href = '/login'; return ''; }
    if (!res.ok) throw new Error('server');
    const d = await res.json();
    const text = String(d.combined || '').replace(/[*#`_>]/g, '').trim();
    if (text) { turns.push({ role: 'user', content: q }, { role: 'assistant', content: text }); }
    return text;
  }
  function listenOnce() {
    if (!live) return;
    const status = $('liveStatus');
    rec = window.daxSpeech.listen('en-GB', alts => {
      const heard = alts[0] || '';
      addLine('you', heard);
      if (status) status.textContent = 'Thinking…';
      const finish = (reply, online) => {
        if (!live) { if (status) status.textContent = 'Stopped.'; return; }
        addLine('dax', reply);
        if (status) status.textContent = 'Speaking…';
        say(reply, () => { if (live) { if (status) status.textContent = 'Listening…'; listenOnce(); } else if (status) status.textContent = 'Stopped.'; });
      };
      const offlineAnswer = () => { let r = 'Sorry, I did not catch that.'; try { r = window.daxOfflineReply(heard, false, []) || r; } catch { } return r; };
      // Offline mode switch OFF and connected -> ask Gemini through the server. Otherwise use offline knowledge.
      if (window.daxIsOnline && window.daxIsOnline()) {
        askOnline(heard).then(r => finish(r || offlineAnswer(), true)).catch(() => finish(offlineAnswer(), false));
      } else finish(offlineAnswer(), false);
    }, err => {
      addLine('dax', err);
      if (status) status.textContent = live ? 'Listening… (tap Stop to end)' : 'Stopped.';
      if (live && /did not hear|Could not listen/.test(err)) setTimeout(listenOnce, 500); else live = false;
    });
    if (!rec && live) { live = false; if (status) status.textContent = 'Speech recognition is not available on this device.'; }
  }
  function render() {
    const w = $('offlineToolWorkspace'); if (!w) return;
    live = false;
    w.innerHTML = `<h3>Offline Live</h3>
      <details class="tool-help" open><summary>How to use</summary><ol><li>Tap Start and say a question, such as "What is a tsunami?" or "Tell me a joke".</li><li>Dax answers out loud, online with the AI when the Offline mode switch is off, otherwise from offline knowledge.</li><li>Tap Stop when you are finished.</li></ol><p class="tool-help-note">✔ Offline mode ON or no internet: answers come from the offline encyclopedia, dictionary, jokes and study tools. Offline mode OFF and connected: Dax uses the online AI (Gemini) for full answers.</p></details>
      <div class="tool-actions"><button type="button" id="liveStart">Start</button><button type="button" id="liveStop">Stop</button></div>
      <p id="liveStatus" class="hub-msg" role="status">Tap Start.</p>
      <div id="liveLog" class="tool-result" style="max-height:260px;overflow:auto"></div>`;
    logEl = $('liveLog');
    $('liveStart').onclick = () => { if (live) return; live = true; $('liveStatus').textContent = 'Listening…'; listenOnce(); };
    $('liveStop').onclick = () => { live = false; try { rec && rec.stop(); } catch { } if ('speechSynthesis' in window) speechSynthesis.cancel(); $('liveStatus').textContent = 'Stopped.'; };
  }
  function install() {
    const panel = $('offlineToolsPanel');
    if (panel && !panel.dataset.liveInstalled) {
      panel.dataset.liveInstalled = '1';
      const grid = panel.querySelector('.offline-tool-grid');
      if (grid) {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.live = '1';
        b.innerHTML = '🎙️<b>Offline Live</b><small>Talk to Dax with no Wi-Fi</small>';
        grid.append(b);
        grid.addEventListener('click', e => { if (e.target.closest('[data-live]')) setTimeout(render, 0); });
      }
    }
    const plus = $('plusMenu');
    if (plus && !plus.dataset.liveInstalled) {
      plus.dataset.liveInstalled = '1';
      const item = document.createElement('button'); item.type = 'button'; item.className = 'plus-item'; item.setAttribute('role', 'menuitem'); item.dataset.liveplus = '1';
      item.innerHTML = '🎙️ <span><strong>Offline Live</strong><small>Talk to Dax with no Wi-Fi</small></span>';
      plus.append(item);
      plus.addEventListener('click', e => {
        if (!e.target.closest('[data-liveplus]')) return;
        e.stopPropagation(); e.preventDefault();
        plus.hidden = true; $('plusBtn').setAttribute('aria-expanded', 'false');
        $('offlineToolsBtn').click(); setTimeout(render, 150);
      }, true);
    }
  }
  new MutationObserver(install).observe(document.body, { childList: true, subtree: true });
})();

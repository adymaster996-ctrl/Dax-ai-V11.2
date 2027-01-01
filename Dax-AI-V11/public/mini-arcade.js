// Dax Mini Arcade. Eighteen games that run on this device with no internet.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const TRIVIA = [
    ['What is the largest planet in the Solar System?', ['Jupiter', 'Saturn', 'Earth', 'Mars'], 0],
    ['How many legs does a spider have?', ['6', '8', '10', '12'], 1],
    ['Which gas do plants take in for photosynthesis?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Helium'], 2],
    ['Which is the largest ocean on Earth?', ['Atlantic', 'Indian', 'Arctic', 'Pacific'], 3],
    ['What is the capital of France?', ['Lyon', 'Paris', 'Nice', 'Marseille'], 1],
    ['How many continents are there?', ['5', '6', '7', '8'], 2],
    ['At what temperature in Celsius does water freeze?', ['0', '10', '50', '100'], 0],
    ['Which is the tallest animal in the world?', ['Elephant', 'Giraffe', 'Ostrich', 'Horse'], 1],
    ['What is the chemical symbol for gold?', ['Go', 'Gd', 'Au', 'Ag'], 2],
    ['How many sides does a hexagon have?', ['5', '6', '7', '8'], 1],
    ['Who wrote Romeo and Juliet?', ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'], 1],
    ['Which planet is known as the Red Planet?', ['Venus', 'Mars', 'Mercury', 'Neptune'], 1],
    ['What is 9 × 8?', ['72', '69', '81', '64'], 0],
    ['What is the hardest natural substance?', ['Gold', 'Iron', 'Diamond', 'Quartz'], 2],
    ['How many bones are in the adult human body?', ['106', '206', '306', '156'], 1],
    ['What is the capital of Japan?', ['Kyoto', 'Osaka', 'Tokyo', 'Seoul'], 2],
    ['What is the smallest prime number?', ['0', '1', '2', '3'], 2]
  ];
  const WORDS = [
    ['ELEPHANT', 'A large animal with a trunk'], ['PLANET', 'It orbits a star'], ['VOLCANO', 'A mountain that can erupt'],
    ['GUITAR', 'A stringed instrument'], ['BUTTERFLY', 'An insect with coloured wings'], ['RAINBOW', 'Colours in the sky after rain'],
    ['CASTLE', 'A medieval fortress'], ['DOLPHIN', 'A smart sea mammal'], ['PYRAMID', 'An ancient Egyptian tomb'], ['SCHOOL', 'Where you learn every day']
  ];
  const EMOJI = ['🐶', '🐱', '🐸', '🐵', '🦊', '🐼', '🐨', '🐯'];


  // ---------- Chess vs Dax (simplified: no castling or en passant; pawns promote to queens) ----------
  function chessGame(w, back) {
    const SYM = { wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙', bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟' };
    const VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
    const inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const start = () => { const b = Array.from({ length: 8 }, () => Array(8).fill(null)); const row = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']; for (let c = 0; c < 8; c++) { b[0][c] = 'b' + row[c]; b[1][c] = 'bP'; b[6][c] = 'wP'; b[7][c] = 'w' + row[c]; } return b; };
    const pseudo = (b, r, c) => {
      const p = b[r][c]; if (!p) return []; const col = p[0], t = p[1], out = [];
      const add = (rr, cc) => { if (!inb(rr, cc)) return false; const q = b[rr][cc]; if (!q) { out.push([rr, cc]); return true; } if (q[0] !== col) out.push([rr, cc]); return false; };
      if (t === 'P') { const d = col === 'w' ? -1 : 1, st = col === 'w' ? 6 : 1; if (inb(r + d, c) && !b[r + d][c]) { out.push([r + d, c]); if (r === st && !b[r + 2 * d][c]) out.push([r + 2 * d, c]); } for (const dc of [-1, 1]) { const rr = r + d, cc = c + dc; if (inb(rr, cc) && b[rr][cc] && b[rr][cc][0] !== col) out.push([rr, cc]); } }
      if (t === 'N') for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) add(r + dr, c + dc);
      if (t === 'K') for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) add(r + dr, c + dc);
      const slide = dirs => { for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (inb(rr, cc) && add(rr, cc)) { rr += dr; cc += dc; } } };
      if (t === 'R' || t === 'Q') slide([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      if (t === 'B' || t === 'Q') slide([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
      return out;
    };
    const attacked = (b, r, c, by) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = b[i][j]; if (!p || p[0] !== by) continue; if (p[1] === 'P') { const d = by === 'w' ? -1 : 1; if (i + d === r && Math.abs(j - c) === 1) return true; } else if (pseudo(b, i, j).some(([x, y]) => x === r && y === c)) return true; } return false; };
    const inCheck = (b, col) => { let k = null; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === col + 'K') k = [r, c]; return k ? attacked(b, k[0], k[1], col === 'w' ? 'b' : 'w') : false; };
    const apply = (b, m) => { const nb = b.map(r => r.slice()); let p = nb[m.from[0]][m.from[1]]; nb[m.from[0]][m.from[1]] = null; if (p[1] === 'P' && (m.to[0] === 0 || m.to[0] === 7)) p = p[0] + 'Q'; nb[m.to[0]][m.to[1]] = p; return nb; };
    const legal = (b, col) => { const out = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { if (!b[r][c] || b[r][c][0] !== col) continue; for (const [tr, tc] of pseudo(b, r, c)) { const m = { from: [r, c], to: [tr, tc] }; if (!inCheck(apply(b, m), col)) out.push(m); } } return out; };
    const score = b => { let s = 0; for (const row of b) for (const p of row) if (p) s += (p[0] === 'b' ? 1 : -1) * VAL[p[1]]; return s; };
    const evaluate = b => {
      let s = score(b);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = b[r][c]; if (!p) continue;
        const advance = p[0] === 'b' ? r : 7 - r;
        const center = 3.5 - (Math.abs(3.5-r) + Math.abs(3.5-c)) / 2;
        const bonus = p[1] === 'P' ? advance * .07 : (p[1] === 'N' || p[1] === 'B' ? center * .12 : 0);
        s += p[0] === 'b' ? bonus : -bonus;
      }
      return s;
    };
    const search = (b, turn, depth, alpha, beta) => {
      const moves = legal(b, turn);
      if (!moves.length) return inCheck(b, turn) ? (turn === 'b' ? -1000-depth : 1000+depth) : 0;
      if (!depth) return evaluate(b);
      const maximizing = turn === 'b'; let best = maximizing ? -Infinity : Infinity;
      for (const m of moves) {
        const value = search(apply(b, m), maximizing ? 'w' : 'b', depth - 1, alpha, beta);
        best = maximizing ? Math.max(best, value) : Math.min(best, value);
        if (maximizing) alpha = Math.max(alpha, best); else beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
      return best;
    };
    const daxMove = b => {
      let best = null, bestS = -Infinity;
      for (const m of legal(b, 'b')) {
        const s = search(apply(b, m), 'w', 2, -Infinity, Infinity);
        if (s > bestS || (s === bestS && Math.random() < .2)) { bestS = s; best = m; }
      }
      return best;
    };
    let board = start(), sel = null, targets = [], msg = 'You are white. Tap a piece, then where it goes.', over = false;
    const draw = () => {
      const cells = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = board[r][c], dark = (r + c) % 2 === 1, hit = targets.some(([x, y]) => x === r && y === c), on = sel && sel[0] === r && sel[1] === c;
        cells.push(`<button type="button" data-sq="${r},${c}" style="font-size:22px;aspect-ratio:1;padding:0;border-radius:0;background:${on ? '#7c5cff' : hit ? '#2f8f5b' : dark ? '#5b4a8a' : '#e8e3f5'};color:${p && p[0] === 'w' ? '#fff' : '#111'}">${p ? SYM[p] : hit ? '•' : ''}</button>`);
      }
      w.innerHTML = `<h3>Chess vs Dax</h3><p>You are white (bottom). Dax is black.</p><div style="display:grid;grid-template-columns:repeat(8,1fr);max-width:360px">${cells.join('')}</div><div id="agOut" class="tool-result">${esc(msg)}</div><p class="tool-help-note">Simplified rules: no castling or en passant. Pawns promote to queens.</p><button type="button" id="agNew">New game</button>${back}`;
      w.querySelectorAll('[data-sq]').forEach(b => b.onclick = () => click(b.dataset.sq.split(',').map(Number)));
      $('agNew').onclick = () => { board = start(); sel = null; targets = []; over = false; msg = 'New game. Your move.'; draw(); };
    };
    const endCheck = (b, col) => { if (legal(b, col).length) return false; over = true; msg = inCheck(b, col) ? (col === 'b' ? 'Checkmate! You win.' : 'Checkmate! Dax wins.') : 'Stalemate. It is a draw.'; return true; };
    const click = ([r, c]) => {
      if (over) return;
      if (sel && targets.some(([x, y]) => x === r && y === c)) {
        board = apply(board, { from: sel, to: [r, c] }); sel = null; targets = [];
        if (endCheck(board, 'b')) { draw(); return; }
        msg = 'Dax is thinking…'; draw();
        setTimeout(() => {
          const m = daxMove(board); if (!m) { endCheck(board, 'b'); draw(); return; }
          board = apply(board, m); msg = `Dax moved. Your move.` + (inCheck(board, 'w') ? ' You are in check!' : '');
          if (endCheck(board, 'w')) { draw(); return; }
          draw();
        }, 350);
        return;
      }
      const p = board[r][c];
      if (p && p[0] === 'w') { sel = [r, c]; targets = legal(board, 'w').filter(m => m.from[0] === r && m.from[1] === c).map(m => m.to); msg = targets.length ? 'Pick a highlighted square.' : 'That piece cannot move.'; }
      else { sel = null; targets = []; }
      draw();
    };
    draw();
  }

  // ---------- Checkers vs Dax (American rules: men move forward, kings both ways, captures are mandatory) ----------
  function checkersGame(w, back) {
    const inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
    const init = () => { const b = Array.from({ length: 8 }, () => Array(8).fill(null)); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) { if (r < 3) b[r][c] = { c: 'b', k: false }; else if (r > 4) b[r][c] = { c: 'r', k: false }; } return b; };
    const dirsOf = p => p.k ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : (p.c === 'r' ? [[-1, 1], [-1, -1]] : [[1, 1], [1, -1]]);
    const gen = (b, r, c, p, path, caps, out) => {
      let any = false;
      for (const [dr, dc] of dirsOf(p)) {
        const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
        if (inb(r2, c2) && b[r1][c1] && b[r1][c1].c !== p.c && !b[r2][c2] && !caps.some(([x, y]) => x === r1 && y === c1)) { any = true; gen(b, r2, c2, p, [...path, [r2, c2]], [...caps, [r1, c1]], out); }
      }
      if (any) return;
      if (caps.length) { out.push({ path, caps }); return; }
      for (const [dr, dc] of dirsOf(p)) { const r1 = r + dr, c1 = c + dc; if (inb(r1, c1) && !b[r1][c1]) out.push({ path: [[r, c], [r1, c1]], caps: [] }); }
    };
    const legal = (b, color) => { const all = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] && b[r][c].c === color) gen(b, r, c, b[r][c], [[r, c]], [], all); const caps = all.filter(m => m.caps.length); return caps.length ? caps : all; };
    const apply = (b, m) => { const nb = b.map(r => r.map(p => p ? { ...p } : null)); const p = { ...nb[m.path[0][0]][m.path[0][1]] }; nb[m.path[0][0]][m.path[0][1]] = null; for (const [r, c] of m.caps) nb[r][c] = null; const [er, ec] = m.path[m.path.length - 1]; if ((p.c === 'r' && er === 0) || (p.c === 'b' && er === 7)) p.k = true; nb[er][ec] = p; return nb; };
    const score = b => {
      let s = 0;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = b[r][c]; if (!p) continue;
        const v = p.k ? 1.8 : 1;
        const advance = p.c === 'b' ? r : 7-r;
        const center = 3.5 - (Math.abs(3.5-r) + Math.abs(3.5-c)) / 2;
        s += (p.c === 'b' ? 1 : -1) * (v + advance*.035 + center*.045);
      }
      return s;
    };
    const search = (b, turn, depth, alpha, beta) => {
      const moves = legal(b, turn);
      if (!moves.length) return turn === 'b' ? -100-depth : 100+depth;
      if (!depth) return score(b);
      const max = turn === 'b'; let best = max ? -Infinity : Infinity;
      for (const m of moves) {
        const v = search(apply(b, m), max ? 'r' : 'b', depth-1, alpha, beta);
        best = max ? Math.max(best,v) : Math.min(best,v);
        if (max) alpha = Math.max(alpha,best); else beta = Math.min(beta,best);
        if (beta <= alpha) break;
      }
      return best;
    };
    const daxMove = b => {
      let best = null, bestS = -Infinity;
      for (const m of legal(b, 'b')) {
        const s = search(apply(b,m), 'r', 2, -Infinity, Infinity);
        if (s > bestS || (s === bestS && Math.random() < .2)) { bestS = s; best = m; }
      }
      return best;
    };
    let board = init(), sel = null, moves = [], msg = 'You are red (bottom). Red moves first. Captures are mandatory.', over = false;
    const draw = () => {
      const cells = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const dark = (r + c) % 2 === 1, p = board[r][c];
        const hit = moves.some(m => m.path[m.path.length - 1][0] === r && m.path[m.path.length - 1][1] === c && m.path[0][0] === sel[0] && m.path[0][1] === sel[1]);
        const on = sel && sel[0] === r && sel[1] === c;
        cells.push(`<button type="button" data-ck="${r},${c}" style="font-size:20px;aspect-ratio:1;padding:0;border-radius:0;background:${on ? '#7c5cff' : hit ? '#2f8f5b' : dark ? '#5b4a8a' : '#e8e3f5'}">${p ? `<span style="color:${p.c === 'r' ? '#e33' : '#111'}">${p.k ? '♛' : '●'}</span>` : hit ? '•' : ''}</button>`);
      }
      w.innerHTML = `<h3>Checkers vs Dax</h3><p>You are red (bottom). Dax is black. ♛ means king.</p><div style="display:grid;grid-template-columns:repeat(8,1fr);max-width:360px">${cells.join('')}</div><div id="agOut" class="tool-result">${esc(msg)}</div><button type="button" id="agNew">New game</button>${back}`;
      w.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => click(b.dataset.ck.split(',').map(Number)));
      $('agNew').onclick = () => { board = init(); sel = null; moves = []; over = false; msg = 'New game. Your move.'; draw(); };
    };
    const finish = (b, color) => { if (legal(b, color).length) return false; over = true; msg = color === 'b' ? 'You win! Dax has no moves left.' : 'Dax wins! You have no moves left.'; return true; };
    const click = ([r, c]) => {
      if (over) return;
      if (sel) {
        const m = moves.find(x => x.path[x.path.length - 1][0] === r && x.path[x.path.length - 1][1] === c && x.path[0][0] === sel[0] && x.path[0][1] === sel[1]);
        if (m) {
          board = apply(board, m); sel = null; moves = [];
          if (finish(board, 'b')) { draw(); return; }
          msg = 'Dax is thinking…'; draw();
          setTimeout(() => {
            const d = daxMove(board); if (!d) { finish(board, 'r'); draw(); return; }
            board = apply(board, d); msg = 'Dax moved. Your move.';
            if (finish(board, 'r')) { draw(); return; }
            draw();
          }, 400);
          return;
        }
      }
      const p = board[r][c];
      if (p && p.c === 'r') { const all = legal(board, 'r').filter(m => m.path[0][0] === r && m.path[0][1] === c); sel = all.length ? [r, c] : null; moves = all; msg = all.length ? 'Pick a green square.' : 'That piece cannot move. Captures are mandatory.'; }
      else { sel = null; moves = []; }
      draw();
    };
    draw();
  }

  function arcadeStyle() {
    if (document.getElementById('daxArcadeSkin')) return;
    const style = document.createElement('style');
    style.id = 'daxArcadeSkin';
    style.textContent = `
      #offlineToolWorkspace.dax-arcade{--arcade-ink:#f7f4ff;--arcade-muted:#b7b2cc;color:var(--arcade-ink);padding:clamp(14px,3vw,24px);border-radius:22px;background:radial-gradient(ellipse at 12% 0%,#43316e 0,transparent 42%),radial-gradient(ellipse at 95% 8%,#174a59 0,transparent 38%),linear-gradient(145deg,#111322,#19172b 62%,#101b28);border:1px solid #51476d;box-shadow:0 18px 55px #0005;overflow:hidden}
      #offlineToolWorkspace.dax-arcade h3{font-size:clamp(22px,4vw,30px);letter-spacing:-.7px;margin:4px 0 8px;color:#fff}
      #offlineToolWorkspace.dax-arcade>p{color:var(--arcade-muted);line-height:1.55}
      #offlineToolWorkspace.dax-arcade .hub-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;margin:18px 0}
      #offlineToolWorkspace.dax-arcade .hub-row>button,#offlineToolWorkspace.dax-arcade [data-game]{position:relative;min-height:76px;text-align:left;padding:15px;border:1px solid #514b70;border-radius:16px;background:linear-gradient(145deg,#292640,#1b2638);color:#f6f2ff;box-shadow:0 7px 18px #0002;transition:transform .16s,border-color .16s,background .16s}
      #offlineToolWorkspace.dax-arcade .hub-row>button:active,#offlineToolWorkspace.dax-arcade [data-game]:active{transform:scale(.98)}
      #offlineToolWorkspace.dax-arcade button:focus-visible{outline:3px solid #c4b5fd;outline-offset:3px}
      #offlineToolWorkspace.dax-arcade button:disabled{opacity:.48;cursor:not-allowed}
      #offlineToolWorkspace.dax-arcade .hub-row>button:hover{transform:translateY(-2px)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:hover,#offlineToolWorkspace.dax-arcade [data-game]:hover{border-color:#b7a3ff;background:linear-gradient(145deg,#39305c,#20394b)}
      #offlineToolWorkspace.dax-arcade .hub-row b{display:block;font-size:14px;margin-bottom:5px}
      #offlineToolWorkspace.dax-arcade .hub-row small{color:#c1badb;font-size:11px;line-height:1.4}
      #offlineToolWorkspace.dax-arcade .tool-result{margin:14px 0;padding:13px 15px;border:1px solid #4a4667;border-radius:13px;background:#111827;color:#e7e3ff;line-height:1.5}
      #offlineToolWorkspace.dax-arcade button:not(.ttt-cell):not([data-sq]):not([data-ck]){border-radius:11px}
      #offlineToolWorkspace.dax-arcade input{max-width:100%;min-height:42px;padding:9px 12px;border:1px solid #615a7c;border-radius:10px;background:#101522;color:#fff;margin:5px}
      #offlineToolWorkspace.dax-arcade .ttt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;max-width:340px}
      #offlineToolWorkspace.dax-arcade .ttt-cell{aspect-ratio:1;border:1px solid #655b8b;border-radius:14px;background:linear-gradient(145deg,#383052,#1d3142);color:#fff;font-size:clamp(30px,8vw,48px);font-weight:800}
      #offlineToolWorkspace.dax-arcade .mem{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;max-width:420px}
      #offlineToolWorkspace.dax-arcade .mem-cell{aspect-ratio:1;border:1px solid #625a82;border-radius:14px;background:linear-gradient(145deg,#3b315e,#1d3a4a);color:#fff;font-size:clamp(22px,6vw,34px)}
      #offlineToolWorkspace.dax-arcade [data-sq],#offlineToolWorkspace.dax-arcade [data-ck]{border:1px solid #ffffff20;box-shadow:inset 0 0 10px #0002}
      #offlineToolWorkspace.dax-arcade .arcade-hero{padding:clamp(16px,4vw,26px);border:1px solid #7662a8;border-radius:20px;background:linear-gradient(115deg,#563b91aa,#146a77aa),radial-gradient(circle at 80% 0%,#8b5cf6aa,transparent 45%);box-shadow:inset 0 1px #ffffff30,0 14px 35px #0003}
      #offlineToolWorkspace.dax-arcade .arcade-hero h3{font-size:clamp(27px,5vw,38px);margin:9px 0 4px}
      #offlineToolWorkspace.dax-arcade [data-game]{overflow:hidden}
      #offlineToolWorkspace.dax-arcade [data-game] b{font-size:15px;letter-spacing:.1px}
      #offlineToolWorkspace.dax-arcade .arcade-score{font-size:clamp(30px,7vw,48px);font-weight:900;letter-spacing:-1px;color:#c4b5fd;text-shadow:0 0 24px #8b5cf688}
      #offlineToolWorkspace.dax-arcade .arcade-action{padding:12px 17px;border:1px solid #9b8acb;background:linear-gradient(135deg,#7655c9,#286b83);color:white;font-weight:800;box-shadow:0 8px 20px #0003}
      #offlineToolWorkspace.dax-arcade .joke-card{padding:22px;border-radius:18px;border:1px solid #66568f;background:linear-gradient(135deg,#322650,#193b4b);font-size:clamp(18px,3vw,23px);line-height:1.5;box-shadow:0 12px 28px #0003}
      #offlineToolWorkspace.dax-arcade .tool-actions{margin-top:18px}
      #offlineToolWorkspace.dax-arcade .tool-actions button,#offlineToolWorkspace.dax-arcade #agNew{padding:10px 14px;border:1px solid #71668f;background:#302b49;color:#fff}
      @media(prefers-reduced-motion:no-preference){#offlineToolWorkspace.dax-arcade .hub-row>button{animation:arcadeRise .35s both}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(2n){animation-delay:.04s}@keyframes arcadeRise{from{opacity:.5;transform:translateY(7px)}to{opacity:1;transform:none}}}
      @media(max-width:420px){#offlineToolWorkspace.dax-arcade{padding:12px;border-radius:16px}#offlineToolWorkspace.dax-arcade .hub-row{grid-template-columns:1fr 1fr;gap:8px}#offlineToolWorkspace.dax-arcade .hub-row>button{padding:12px;min-height:72px}}
      /* Bright, friendly arcade finish inspired by casual two-player game hubs. */
      #offlineToolWorkspace.dax-arcade .hub-row>button{min-height:104px;padding:16px 13px 13px;border:2px solid #ffffff20;border-radius:19px;background:linear-gradient(145deg,#343052 0%,#202b46 58%,#173b4a 100%);box-shadow:inset 0 1px #ffffff24,0 9px 0 #090d1b,0 13px 22px #0004}
      #offlineToolWorkspace.dax-arcade .hub-row>button:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(125deg,#ffffff12,transparent 48%)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:before{position:absolute;right:12px;top:9px;font-size:25px;filter:drop-shadow(0 3px 5px #0005)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(1):before{content:"🔢"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(2):before{content:"⭕"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(3):before{content:"✂️"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(4):before{content:"🔤"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(5):before{content:"🧠"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(6):before{content:"🃏"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(7):before{content:"♟️"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(8):before{content:"🏁"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(9):before{content:"🕵️"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(10):before{content:"🔀"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(11):before{content:"➗"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(12):before{content:"🔮"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(13):before{content:"⚡"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(14):before{content:"🚀"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(15):before{content:"☄️"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(16):before{content:"😂"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(17):before{content:"🧱"}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(18):before{content:"🏆"}
      #offlineToolWorkspace.dax-arcade .hub-row>button b{display:block;max-width:82%;font-size:15px;font-weight:900;letter-spacing:.1px}
      #offlineToolWorkspace.dax-arcade .hub-row>button small{display:block;max-width:88%;margin-top:7px;color:#d5d2ed}
      #offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(4n+1){border-bottom-color:#ffbd59}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(4n+2){border-bottom-color:#63d8d1}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(4n+3){border-bottom-color:#ff83b7}#offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(4n){border-bottom-color:#a995ff}
      #offlineToolWorkspace.dax-arcade .hub-row>button:hover{transform:translateY(-3px);box-shadow:inset 0 1px #ffffff30,0 11px 0 #090d1b,0 18px 26px #0005}
      #offlineToolWorkspace.dax-arcade .arcade-hero{position:relative;overflow:hidden;background:radial-gradient(circle at 86% 20%,#ffd16655 0 7%,transparent 8%),radial-gradient(circle at 94% 78%,#55d6be44 0 12%,transparent 13%),linear-gradient(120deg,#6441a5,#286b88 58%,#187c78);border:2px solid #ffffff35}
      #offlineToolWorkspace.dax-arcade .arcade-hero:after{content:"🎮  ⭐  🏆";position:absolute;right:16px;bottom:10px;font-size:clamp(25px,5vw,42px);opacity:.85;filter:drop-shadow(0 5px 7px #0004)}
      #offlineToolWorkspace.dax-arcade .joke-card{background:radial-gradient(circle at 85% 12%,#f9a82635,transparent 28%),linear-gradient(135deg,#49316f,#17566b);border:2px solid #ffffff2b}
      #offlineToolWorkspace.dax-arcade .ttt-cell,#offlineToolWorkspace.dax-arcade .mem-cell{box-shadow:inset 0 2px #ffffff24,0 5px 0 #090d1b,0 8px 14px #0003;transition:transform .12s,filter .12s}
      #offlineToolWorkspace.dax-arcade .ttt-cell:active,#offlineToolWorkspace.dax-arcade .mem-cell:active{transform:translateY(2px) scale(.98);filter:brightness(1.2)}
      #offlineToolWorkspace.dax-arcade .arcade-action{border:0;border-bottom:4px solid #33245f;border-radius:14px;padding:13px 19px;background:linear-gradient(135deg,#a66bff,#477fe8 55%,#27b8ad);box-shadow:0 8px 18px #0004}
      #offlineToolWorkspace.dax-arcade .tool-result{background:linear-gradient(110deg,#252443,#153847);border-color:#ffffff24;border-left:4px solid #7ddbd1}
      #offlineToolWorkspace.dax-arcade [data-sq],#offlineToolWorkspace.dax-arcade [data-ck]{min-width:0;touch-action:manipulation}
      @media(prefers-reduced-motion:no-preference){#offlineToolWorkspace.dax-arcade .arcade-hero{animation:arcadeGlow 7s ease-in-out infinite alternate}@keyframes arcadeGlow{from{filter:saturate(1)}to{filter:saturate(1.18)}}}
      @media(max-width:420px){#offlineToolWorkspace.dax-arcade .hub-row>button{min-height:98px;padding:13px 10px 11px}#offlineToolWorkspace.dax-arcade .hub-row>button:before{font-size:21px;right:9px;top:7px}#offlineToolWorkspace.dax-arcade .arcade-hero:after{opacity:.45}}

      /* V12 casual-game polish: vivid game tiles, clearer touch targets and playful feedback. */
      #offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(6n+1){background:linear-gradient(145deg,#6843b8,#34306f 70%,#25264b)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(6n+2){background:linear-gradient(145deg,#087e8b,#174e70 70%,#1d3150)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(6n+3){background:linear-gradient(145deg,#b44b83,#713b82 70%,#352b59)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(6n+4){background:linear-gradient(145deg,#a65d25,#70442f 70%,#392d4c)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(6n+5){background:linear-gradient(145deg,#287a55,#205b62 70%,#23334f)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:nth-child(6n){background:linear-gradient(145deg,#365eae,#344078 70%,#272c54)}
      #offlineToolWorkspace.dax-arcade .hub-row>button:focus-visible{outline:3px solid #ffe08a;outline-offset:4px}
      #offlineToolWorkspace.dax-arcade .hub-row>button:active{transform:translateY(5px) scale(.985);box-shadow:inset 0 2px 8px #0004,0 3px 0 #090d1b}
      #offlineToolWorkspace.dax-arcade .arcade-hero p{max-width:620px;color:#f0eaff}
      #offlineToolWorkspace.dax-arcade .arcade-score{background:linear-gradient(90deg,#ffe08a,#ff9ecb,#9ce9ff);background-clip:text;-webkit-background-clip:text;color:transparent}
      #offlineToolWorkspace.dax-arcade .tool-result{box-shadow:inset 0 1px #ffffff12,0 7px 18px #0002}
      #offlineToolWorkspace.dax-arcade .arcade-action:hover{filter:brightness(1.12);transform:translateY(-1px)}
      #offlineToolWorkspace.dax-arcade .arcade-action:active{transform:translateY(2px);filter:brightness(.96)}
      #offlineToolWorkspace.dax-arcade button{touch-action:manipulation}
      @media(max-width:520px){#offlineToolWorkspace.dax-arcade .hub-row{grid-template-columns:repeat(2,minmax(0,1fr))}#offlineToolWorkspace.dax-arcade .hub-row>button{min-height:100px}}
      @media(min-width:760px){#offlineToolWorkspace.dax-arcade .hub-row{grid-template-columns:repeat(3,minmax(0,1fr))}}
    `;
    document.head.appendChild(style);
  }

  function menu() {
    return `<div class="arcade-hero"><div style="font-size:12px;letter-spacing:2px;color:#b9a9ff;font-weight:800">DAX ARCADE · OFFLINE PLAY</div><h3>🎮 Choose your game</h3><p>18 games · quick play · saved high scores · works offline.</p></div>
      <div class="hub-row">
        <button type="button" data-game="guess"><b>Guess the Number</b><br><small>Guess the secret number.</small></button>
        <button type="button" data-game="ttt"><b>Tic-Tac-Toe</b><br><small>Play against Dax.</small></button>
        <button type="button" data-game="rps"><b>Rock Paper Scissors</b><br><small>Challenge Dax.</small></button>
        <button type="button" data-game="word"><b>Word Guess</b><br><small>Guess hidden words.</small></button>
        <button type="button" data-game="trivia"><b>Trivia Quiz</b><br><small>Answer questions.</small></button>
        <button type="button" data-game="memory"><b>Memory Match</b><br><small>Find the pairs.</small></button>
        <button type="button" data-game="chess"><b>Chess</b><br><small>Play against Dax.</small></button>
        <button type="button" data-game="checkers"><b>Checkers</b><br><small>Beat Dax at checkers.</small></button>
        <button type="button" data-game="hangman"><b>Hangman</b><br><small>Guess the hidden word.</small></button>
        <button type="button" data-game="scramble"><b>Word Scramble</b><br><small>Unscramble letters.</small></button>
        <button type="button" data-game="maths"><b>Math Sprint</b><br><small>Solve quick maths questions.</small></button>
        <button type="button" data-game="sequence"><b>Sequence Memory</b><br><small>Remember the number pattern.</small></button>
        <button type="button" data-game="reaction"><b>⚡ Reaction Test</b><br><small>Test how fast you react.</small></button>
        <button type="button" data-game="tap"><b>🚀 Tap Rush</b><br><small>Score as many taps as you can.</small></button>
        <button type="button" data-game="dodge"><b>☄️ Neon Dodge</b><br><small>Dodge the falling meteors.</small></button>
        <button type="button" data-game="jokes"><b>😂 Joke Station</b><br><small>Fresh silly jokes and random laughs.</small></button>
        <button type="button" data-game="breaker"><b>🧱 Neon Breaker</b><br><small>Smash glowing blocks with your paddle.</small></button>
        <button type="button" data-game="2048"><b>🔢 2048</b><br><small>Slide, merge and beat your best score.</small></button>
      </div>`;
  }
  function openGame(name) {
    const w = $('offlineToolWorkspace'); if (!w) return;
    arcadeStyle(); w.classList.add('dax-arcade');
    const back = `<div class="tool-actions"><button type="button" data-game="menu">← Back to arcade</button></div>`;
    if (name === 'breaker') {
      let score=0, lives=3, raf=0, running=false, won=false;
      const W=600,H=360, canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
      canvas.style.cssText='display:block;width:100%;max-width:600px;aspect-ratio:5/3;border:1px solid #655b8b;border-radius:16px;background:#090d1c;touch-action:none;box-shadow:0 0 28px #6d4aff33';
      const blocks=Array.from({length:5},(_,r)=>Array.from({length:9},(_,c)=>({x:24+c*61,y:28+r*27,alive:true,hue:(r*36+c*9)%360})));
      const paddle={x:W/2-48,y:H-28,w:96,h:11}, ball={x:W/2,y:H-55,vx:3.2,vy:-3.7,r:7};
      w.innerHTML='<h3>🧱 Neon Breaker</h3><p>Move your paddle with your finger or mouse. Break every glowing block. Three lives!</p><div class="tool-result" id="breakerStats">Score: 0 · Lives: 3</div>';
      w.append(canvas);
      const ctx=canvas.getContext('2d');
      const backNode=document.createElement('div'); backNode.className='tool-actions';
      backNode.innerHTML='<button type="button" id="breakerLaunch" class="arcade-action">Launch / resume</button> <button type="button" id="breakerReset">Restart</button> <button type="button" data-game="menu">← Back to arcade</button>';
      w.append(backNode);
      const resetBall=()=>{ball.x=paddle.x+paddle.w/2;ball.y=paddle.y-12;ball.vx=(Math.random()>.5?1:-1)*3.2;ball.vy=-3.7;};
      const paint=()=>{
        if(!canvas.isConnected)return;
        ctx.clearRect(0,0,W,H);
        const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#11142c');bg.addColorStop(1,'#071c2a');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
        ctx.strokeStyle='#ffffff0d';ctx.lineWidth=1;for(let x=0;x<W;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
        for(const row of blocks)for(const b of row)if(b.alive){ctx.save();ctx.shadowBlur=13;ctx.shadowColor='hsl('+b.hue+' 95% 65%)';ctx.fillStyle='hsl('+b.hue+' 82% 58%)';ctx.beginPath();ctx.roundRect(b.x,b.y,51,15,5);ctx.fill();ctx.restore();}
        ctx.save();ctx.shadowBlur=20;ctx.shadowColor='#54e6ff';ctx.fillStyle='#b4f6ff';ctx.beginPath();ctx.roundRect(paddle.x,paddle.y,paddle.w,paddle.h,7);ctx.fill();ctx.restore();
        ctx.save();ctx.shadowBlur=20;ctx.shadowColor='#d8a4ff';ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();ctx.restore();
        if(!running){ctx.fillStyle='#ffffff';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(won?'LEVEL CLEAR!':lives<=0?'GAME OVER':'READY — TAP LAUNCH',W/2,H/2);}
      };
      const tick=()=>{
        if(!canvas.isConnected)return;
        if(running){
          ball.x+=ball.vx;ball.y+=ball.vy;
          if(ball.x<ball.r||ball.x>W-ball.r)ball.vx*=-1;
          if(ball.y<ball.r)ball.vy=Math.abs(ball.vy);
          if(ball.vy>0&&ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>=paddle.x&&ball.x<=paddle.x+paddle.w){ball.vy=-Math.abs(ball.vy);ball.vx+=((ball.x-(paddle.x+paddle.w/2))/paddle.w)*2.2;}
          let remaining=0;
          for(const row of blocks)for(const b of row){if(!b.alive)continue;remaining++;if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+51&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+15){b.alive=false;ball.vy*=-1;score+=10;remaining--;}}
          if(ball.y>H+10){lives--;if(lives<=0){running=false;}else resetBall();}
          if(remaining===0){won=true;running=false;}
          $('breakerStats').textContent='Score: '+score+' · Lives: '+lives;
        }
        paint();raf=requestAnimationFrame(tick);
      };
      const move=e=>{const rect=canvas.getBoundingClientRect();const x=(e.clientX-rect.left)/rect.width*W;paddle.x=Math.max(0,Math.min(W-paddle.w,x-paddle.w/2));};
      canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',move);
      $('breakerLaunch').onclick=()=>{if(lives<=0||won)return;running=!running;};
      $('breakerReset').onclick=()=>{score=0;lives=3;won=false;running=true;for(const row of blocks)for(const b of row)b.alive=true;paddle.x=W/2-paddle.w/2;resetBall();$('breakerStats').textContent='Score: 0 · Lives: 3';};
      resetBall();raf=requestAnimationFrame(tick);
    }
    if (name === '2048') {
      const SIZE=4;let board=Array.from({length:SIZE},()=>Array(SIZE).fill(0)),score=0,over=false;
      const bestKey='dax_arcade_2048_best';
      let best=Number(localStorage.getItem(bestKey)||0);
      const spawn=()=>{const empty=[];for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)if(!board[r][c])empty.push([r,c]);if(empty.length){const [r,c]=pick(empty);board[r][c]=Math.random()<.9?2:4;}};
      const draw=()=>{
        const cells=board.flat().map((v,i)=>'<div style="aspect-ratio:1;display:grid;place-items:center;border-radius:10px;font-size:clamp(19px,5vw,30px);font-weight:900;background:'+(v?'hsl('+(32+Math.min(v,2048)/2048*220)+' 72% '+(v>64?'48':'65')+'%)':'#ffffff12')+';color:'+(v>64?'#fff':'#172033')+';box-shadow:inset 0 1px #ffffff30">'+(v||'')+'</div>').join('');
        w.innerHTML='<h3>🔢 2048</h3><p>Use the arrow keys or swipe to slide matching tiles together. Reach 2048!</p><div class="tool-result">Score: '+score+' · Best: '+best+'</div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:9px;background:#29243f;border-radius:15px;max-width:420px">'+cells+'</div><div class="tool-actions"><button type="button" class="arcade-action" id="g2048New">New game</button><button type="button" data-game="menu">← Back to arcade</button></div><p class="tool-help-note">'+(over?'No more moves. Start a new game!':'Swipe or use ← ↑ → ↓')+'</p>';
        $('g2048New').onclick=init;
      };
      const slide=line=>{const a=line.filter(Boolean);for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1]){a[i]*=2;score+=a[i];a.splice(i+1,1);}while(a.length<SIZE)a.push(0);return a;};
      const move=dir=>{
        if(over)return;const before=JSON.stringify(board);
        for(let i=0;i<SIZE;i++){
          let line=[];for(let j=0;j<SIZE;j++)line.push(dir==='left'?board[i][j]:dir==='right'?board[i][SIZE-1-j]:dir==='up'?board[j][i]:board[SIZE-1-j][i]);
          line=slide(line);for(let j=0;j<SIZE;j++){const r=dir==='left'||dir==='right'?i:dir==='up'?j:SIZE-1-j,c=dir==='left'?j:dir==='right'?SIZE-1-j:i;board[r][c]=line[j];}
        }
        if(JSON.stringify(board)!==before){spawn();best=Math.max(best,score);localStorage.setItem(bestKey,String(best));}
        over=!board.some(row=>row.includes(0))&&!board.some((row,r)=>row.some((v,c)=>v&&((r<3&&board[r+1][c]===v)||(c<3&&board[r][c+1]===v))));draw();
      };
      const key=e=>{const dirs={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};if(dirs[e.key]&&w.contains(document.activeElement)){e.preventDefault();move(dirs[e.key]);}};
      const touchStart=e=>{const t=e.changedTouches[0];touchX=t.clientX;touchY=t.clientY;};
      let touchX=0,touchY=0;const touchEnd=e=>{const t=e.changedTouches[0],dx=t.clientX-touchX,dy=t.clientY-touchY;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));};
      const init=()=>{board=Array.from({length:SIZE},()=>Array(SIZE).fill(0));score=0;over=false;spawn();spawn();draw();};
      draw();w.ontouchstart=touchStart;w.ontouchend=touchEnd;
      w.tabIndex=0;w.onkeydown=key;w.focus();
    }
    if (name === 'guess') {
      let secret = Math.floor(Math.random() * 50) + 1, tries = 0;
      w.innerHTML = `<h3>Guess the Number</h3><p>I'm thinking of a number from 1 to 50.</p><input id="ag" type="number" min="1" max="50"><button type="button" id="agGo">Guess</button><div id="agOut" class="tool-result">Make your first guess.</div><button type="button" id="agNew">New game</button>${back}`;
      $('agGo').onclick = () => { const g = Number($('ag').value); if (!g || g < 1 || g > 50) { $('agOut').textContent = 'Type a number from 1 to 50.'; return; } tries++; if (g === secret) { $('agOut').textContent = `Correct! It was ${secret}. You took ${tries} tries.`; } else $('agOut').textContent = (g < secret ? 'Higher!' : 'Lower!') + ` (${tries} tries)`; };
      $('agNew').onclick = () => { secret = Math.floor(Math.random() * 50) + 1; tries = 0; $('agOut').textContent = 'New number chosen. Make your first guess.'; };
    }
    if (name === 'rps') {
      let you = 0, dax = 0;
      const moves = ['Rock 🪨', 'Paper 📄', 'Scissors ✂️'];
      w.innerHTML = `<h3>Rock Paper Scissors</h3><div class="hub-row"><button type="button" data-rps="0">Rock 🪨</button><button type="button" data-rps="1">Paper 📄</button><button type="button" data-rps="2">Scissors ✂️</button></div><div id="agOut" class="tool-result">Pick a move.</div><p>You ${you} – Dax ${dax}</p>${back}`;
      w.querySelectorAll('[data-rps]').forEach(b => b.onclick = () => {
        const u = Number(b.dataset.rps), d = Math.floor(Math.random() * 3);
        let res = 'Draw!'; if ((u + 1) % 3 === d) { res = 'Dax wins this round!'; dax++; } else if ((d + 1) % 3 === u) { res = 'You win this round!'; you++; }
        $('agOut').textContent = `You: ${moves[u]}  ·  Dax: ${moves[d]}\n${res}`; w.querySelector('p').textContent = `You ${you} – Dax ${dax}`;
      });
    }
    if (name === 'ttt') {
      let board = Array(9).fill(''), over = false;
      const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const winner = b => { for (const [a, c, e] of lines) if (b[a] && b[a] === b[c] && b[a] === b[e]) return b[a]; return b.every(x => x) ? 'draw' : null; };
      const minimax = (b, turn) => {
        const wn = winner(b); if (wn === 'O') return { s: 1 }; if (wn === 'X') return { s: -1 }; if (wn === 'draw') return { s: 0 };
        let best = { s: turn === 'O' ? -2 : 2, i: -1 };
        b.forEach((v, i) => { if (v) return; b[i] = turn; const r = minimax(b, turn === 'O' ? 'X' : 'O'); b[i] = ''; if (turn === 'O' ? r.s > best.s : r.s < best.s) best = { s: r.s, i }; });
        return best;
      };
      const draw = msg => {
        w.innerHTML = `<h3>Tic-Tac-Toe</h3><p>You are X. Dax is O.</p><div class="ttt">${board.map((v, i) => `<button type="button" data-cell="${i}" class="ttt-cell">${v || ''}</button>`).join('')}</div><div id="agOut" class="tool-result">${esc(msg)}</div><button type="button" id="agNew">New game</button>${back}`;
        w.querySelectorAll('[data-cell]').forEach(c => c.onclick = () => play(Number(c.dataset.cell)));
        $('agNew').onclick = () => { board = Array(9).fill(''); over = false; draw('New game. Your turn.'); };
      };
      const finish = () => { const wn = winner(board); if (!wn) return false; over = true; draw(wn === 'draw' ? 'A draw!' : wn === 'X' ? 'You win!' : 'Dax wins!'); return true; };
      const play = i => { if (over || board[i]) return; board[i] = 'X'; if (finish()) return; const r = minimax(board.slice(), 'O'); board[r.i] = 'O'; if (!finish()) draw('Your turn.'); };
      draw('Your turn. Tap a square.');
    }
    if (name === 'word') {
      const [word, hint] = pick(WORDS); let guessed = new Set(), lives = 6;
      const shown = () => word.split('').map(c => guessed.has(c) ? c : '_').join(' ');
      const draw = msg => {
        w.innerHTML = `<h3>Word Guess</h3><p>Hint: ${esc(hint)}</p><p style="font-size:22px;letter-spacing:4px">${shown()}</p><p>Lives: ${'❤️'.repeat(lives)}</p><input id="agQ" maxlength="1" placeholder="Type a letter"><button type="button" id="agGo">Guess</button><div id="agOut" class="tool-result">${esc(msg)}</div>${back}`;
        $('agGo').onclick = () => { const c = ($('agQ').value || '').toUpperCase(); if (!/^[A-Z]$/.test(c)) return; if (guessed.has(c)) { draw('You already guessed that.'); return; } guessed.add(c); if (word.includes(c)) { if (!shown().includes('_')) { draw(`You got it! The word was ${word}.`); return; } draw('Good guess!'); } else { lives--; if (lives === 0) { guessed = new Set(word.split('')); draw(`Out of lives. The word was ${word}.`); return; } draw('Not in the word.'); } };
      };
      draw('Guess a letter.');
    }
    if (name === 'trivia') {
      const qs = [...TRIVIA].sort(() => Math.random() - .5).slice(0, 5); let i = 0, score = 0;
      const ask = () => {
        if (i >= qs.length) { w.innerHTML = `<h3>Trivia Quiz</h3><p>Finished! Score: ${score} out of ${qs.length}.</p><button type="button" id="agNew">Play again</button>${back}`; $('agNew').onclick = () => openGame('trivia'); return; }
        const [q, opts] = qs[i];
        w.innerHTML = `<h3>Trivia Quiz</h3><p>Question ${i + 1} of ${qs.length}: ${esc(q)}</p><div class="hub-row">${opts.map((o, k) => `<button type="button" data-opt="${k}">${esc(o)}</button>`).join('')}</div><div id="agOut" class="tool-result">Score: ${score}</div>${back}`;
        w.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => { const ok = Number(b.dataset.opt) === qs[i][2]; if (ok) score++; $('agOut').textContent = ok ? 'Correct!' : `Not quite. The answer is ${qs[i][1][qs[i][2]]}.`; i++; setTimeout(() => { if ($('agOut')) ask(); }, 1200); });
      };
      ask();
    }
    if (name === 'hangman') {
      const bank = ['FIJI','PLANET','RAINBOW','ELEPHANT','SCIENCE','PYRAMID','DOLPHIN','LIBRARY'];
      let answer = pick(bank), guessed = new Set(), wrong = 0, finished = false;
      const draw = () => {
        const shown = [...answer].map(c => guessed.has(c) ? c : '_').join(' ');
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => `<button type="button" data-letter="${c}" ${guessed.has(c)||finished?'disabled':''}>${c}</button>`).join('');
        w.innerHTML = `<h3>Hangman</h3><p>Guess the word: <b style="letter-spacing:5px">${shown}</b></p><p>Wrong guesses: ${wrong} / 6</p><div class="hub-row">${alphabet}</div><div id="agOut" class="tool-result">Choose a letter.</div><button type="button" id="agNew">New word</button>${back}`;
        w.querySelectorAll('[data-letter]').forEach(b=>b.onclick=()=>{const c=b.dataset.letter;guessed.add(c);if(!answer.includes(c))wrong++;if([...answer].every(x=>guessed.has(x))){finished=true; $('agOut').textContent='You got it! Great work.';}else if(wrong>=6){finished=true;$('agOut').textContent=`Out of guesses. The word was ${answer}.`;}else $('agOut').textContent=answer.includes(c)?'Good guess!':'Not in the word. Try again.';drawKeepMessage();});
        $('agNew').onclick=()=>{answer=pick(bank);guessed=new Set();wrong=0;finished=false;draw();};
      };
      const drawKeepMessage=()=>{const out=$('agOut');const msg=out&&out.textContent;draw();if($('agOut'))$('agOut').textContent=msg||'Choose a letter.';};
      draw();
    }
    if (name === 'scramble') {
      const bank = ['OCEAN','GARDEN','SCHOOL','PLANET','PUZZLE','FRIEND','ORANGE','MONKEY'];
      let answer=pick(bank), score=0, tries=0;
      const mix = word => { let a=word.split(''); for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a.join(''); };
      let scrambled=mix(answer); if(scrambled===answer) scrambled=mix(answer);
      const draw=()=>{w.innerHTML=`<h3>Word Scramble</h3><p>Unscramble: <b style="letter-spacing:4px">${scrambled}</b></p><input id="agGuess" maxlength="12" placeholder="Your answer"><button id="agGo" type="button">Check</button><div id="agOut" class="tool-result">Score: ${score} · Round ${tries+1}</div><button id="agNew" type="button">New word</button>${back}`;
      $('agGo').onclick=()=>{tries++;if($('agGuess').value.trim().toUpperCase()===answer){score++;$('agOut').textContent=`Correct! Score: ${score}`;}else $('agOut').textContent=`Not quite. Try again! Score: ${score}`;};
      $('agNew').onclick=()=>{answer=pick(bank);scrambled=mix(answer);if(scrambled===answer)scrambled=mix(answer);draw();};}; draw();
    }
    if (name === 'maths') {
      let score=0, round=0, a,b,op,answer;
      const next=()=>{a=Math.floor(Math.random()*12)+1;b=Math.floor(Math.random()*12)+1;op=pick(['+','−','×']);answer=op==='+'?a+b:op==='−'?Math.abs(a-b):a*b;if(op==='−'&&a<b)[a,b]=[b,a];round++;w.innerHTML=`<h3>Math Sprint</h3><p>Question ${round}: <b>${a} ${op} ${b} = ?</b></p><input id="agAnswer" type="number" inputmode="numeric"><button id="agCheck" type="button">Submit</button><div id="agOut" class="tool-result">Score: ${score}</div><button id="agNext" type="button">Next question</button>${back}`;$('agCheck').onclick=()=>{$('agOut').textContent=Number($('agAnswer').value)===answer?(score++,'Correct! Score: '+score):`Not quite. The answer is ${answer}. Score: ${score}`;};$('agNext').onclick=next;}; next();
    }
    if (name === 'sequence') {
      let level=3, sequence=[], hidden=false;
      const draw=()=>{sequence=Array.from({length:level},()=>Math.floor(Math.random()*9)+1);hidden=false;w.innerHTML=`<h3>Sequence Memory</h3><p>Level ${level} — memorise this sequence:</p><h2 id="agPattern" style="letter-spacing:8px">${sequence.join(' ')}</h2><button id="agHide" type="button">Hide sequence</button><div id="agPlay"></div>${back}`;
        $('agHide').onclick=()=>{hidden=true;$('agPattern').textContent='? '.repeat(sequence.length).trim();$('agPlay').innerHTML=`<p>Type the numbers in order:</p><input id="agSeq" inputmode="numeric" placeholder="Example: 123"><button id="agCheck" type="button">Check</button><div id="agOut" class="tool-result"></div>`;$('agCheck').onclick=()=>{if($('agSeq').value.replace(/\D/g,'')===sequence.join('')){$('agOut').innerHTML=`Correct! <button type="button" id="agNextLevel">Next level</button>`;$('agNextLevel').onclick=()=>{level++;draw();};}else{$('agOut').textContent=`Not quite. The sequence was ${sequence.join(' ')}. Try this level again.`;}};};
      }; draw();
    }
    if (name === 'reaction') {
      let waiting = false, readyAt = 0, timer = null, started = false;
      const draw = (message, cls='') => { w.innerHTML = `<h3>⚡ Reaction Test</h3><p>Tap the panel only when it turns green. Early taps count as a false start.</p><div id="reactionPad" class="joke-card" style="min-height:150px;display:grid;place-items:center;text-align:center;background:${cls || 'linear-gradient(135deg,#322650,#193b4b)'}"><div><div class="arcade-score" id="reactionText">${esc(message)}</div><small>Focus. Wait for green.</small></div></div><p id="agOut" class="tool-result">Your best time this round will be shown here.</p><button type="button" class="arcade-action" id="reactionStart">Start test</button>${back}`; };
      draw('READY?');
      $('reactionStart').onclick = () => { clearTimeout(timer); waiting=true; started=true; draw('WAIT…'); $('reactionPad').onclick = () => { if(waiting){waiting=false;clearTimeout(timer);$('reactionText').textContent='TOO SOON!';$('agOut').textContent='False start — try again.';} else if(readyAt){const ms=Date.now()-readyAt;readyAt=0;$('reactionText').textContent=ms+' ms';$('agOut').textContent=ms<250?'Lightning fast!':ms<400?'Nice reaction!':'Good try — can you beat that?';} }; timer=setTimeout(()=>{if(waiting){waiting=false;readyAt=Date.now();$('reactionPad').style.background='linear-gradient(135deg,#087f55,#27b77b)';$('reactionText').textContent='TAP NOW!';}},1200+Math.random()*3000); };
      $('reactionPad').onclick = () => { if(waiting){waiting=false;clearTimeout(timer);$('reactionText').textContent='TOO SOON!';$('agOut').textContent='False start — try again.';} else if(readyAt){const ms=Date.now()-readyAt;readyAt=0;$('reactionText').textContent=ms+' ms';$('agOut').textContent=ms<250?'Lightning fast!':ms<400?'Nice reaction!':'Good try — can you beat that?';} };
    }
    if (name === 'tap') {
      let score=0, left=10, running=false, clock=null;
      const draw=()=>{w.innerHTML=`<h3>🚀 Tap Rush</h3><p>Get ready. You have 10 seconds to score as many taps as possible.</p><div class="joke-card" style="text-align:center"><div class="arcade-score" id="tapScore">${score}</div><small>POINTS</small><p id="tapTime">10 seconds</p><button type="button" class="arcade-action" id="tapTarget" style="font-size:22px;padding:18px 28px">TAP ME!</button></div><button type="button" id="tapStart">Start round</button>${back}`;
      $('tapTarget').disabled=true;
      $('tapTarget').onclick=()=>{if(!running)return;score++;$('tapScore').textContent=score;};
      $('tapStart').onclick=()=>{clearInterval(clock);score=0;left=10;running=true;$('tapTarget').disabled=false;$('tapScore').textContent='0';$('tapTime').textContent='10 seconds';$('tapStart').disabled=true;clock=setInterval(()=>{left--;$('tapTime').textContent=left+' seconds';if(left<=0){clearInterval(clock);running=false;$('tapTarget').disabled=true;$('tapStart').disabled=false;$('tapStart').textContent='Play again';$('tapTime').textContent='Time up! Final score: '+score;}},1000);};};
      draw();
    }
    if (name === 'dodge') {
      let lane=1, round=0, score=0, obstacle=-1, ended=false;
      const draw=(message='Tap a direction, then advance.')=>{const lanes=[0,1,2];w.innerHTML=`<h3>☄️ Neon Dodge</h3><p>Move between three lanes and avoid the meteor. Survive 12 turns!</p><div class="joke-card" style="text-align:center"><div class="arcade-score">${score} / 12</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:15px 0">${lanes.map(i=>`<div style="padding:20px 4px;border-radius:12px;background:${i===lane?'#315f88':'#171b31'};border:1px solid #74639c;font-size:26px">${i===obstacle?'☄️':i===lane?'🚀':'·'}</div>`).join('')}</div><small>Round ${round} of 12</small></div><div class="hub-row"><button type="button" id="dodgeLeft">⬅️ Left</button><button type="button" id="dodgeStay">Hold</button><button type="button" id="dodgeRight">Right ➡️</button></div><div id="agOut" class="tool-result">${esc(message)}</div><button type="button" id="dodgeNext" class="arcade-action" ${ended?'disabled':''}>Next meteor</button><button type="button" id="dodgeReset">Restart</button>${back}`;
      const move=d=>{lane=Math.max(0,Math.min(2,lane+d));draw(message);};
      $('dodgeLeft').onclick=()=>move(-1);$('dodgeRight').onclick=()=>move(1);$('dodgeStay').onclick=()=>draw(message);
      $('dodgeNext').onclick=()=>{if(ended)return;obstacle=Math.floor(Math.random()*3);round++;let status;if(lane===obstacle){ended=true;status='Meteor hit! Final score: '+score+'. Try another run.';}else{score++;status='Nice dodge! Keep going.';if(round>=12){ended=true;status='You cleared the meteor field! Perfect run!';}}draw(status);};
      $('dodgeReset').onclick=()=>{lane=1;round=0;score=0;obstacle=-1;ended=false;draw();};};
      draw();
    }
    if (name === 'jokes') {
      const jokes = [
        ['Why did the computer go to the doctor?','Because it caught a virus. 🖥️'],
        ['Why was the maths book sad?','It had too many problems. 📚'],
        ['What do you call a bear with no teeth?','A gummy bear. 🐻'],
        ['Why did the bicycle fall over?','It was two-tired. 🚲'],
        ['What do clouds wear under their shorts?','Thunderwear. ☁️'],
        ['Why did the banana go to the doctor?','It was not peeling well. 🍌'],
        ['What is a computer’s favourite snack?','Microchips. 💻'],
        ['Why did the student eat their homework?','The teacher said it was a piece of cake. 🍰'],
        ['What do you call cheese that is not yours?','Nacho cheese. 🧀'],
        ['Why can’t your nose be 12 inches long?','Because then it would be a foot. 👃']
      ];
      let index=-1;
      w.innerHTML=`<h3>😂 Joke Station</h3><p>Offline laughs, freshly shuffled.</p><div class="joke-card"><div id="jokeQuestion">Ready for a joke?</div><p id="jokeAnswer" style="color:#c4b5fd;font-weight:800"></p></div><button type="button" class="arcade-action" id="jokeNext">Tell me a joke</button><button type="button" id="jokeReveal" disabled>Reveal punchline</button>${back}`;
      $('jokeNext').onclick=()=>{let n;do{n=Math.floor(Math.random()*jokes.length);}while(n===index&&jokes.length>1);index=n;$('jokeQuestion').textContent=jokes[index][0];$('jokeAnswer').textContent='';$('jokeReveal').disabled=false;};
      $('jokeReveal').onclick=()=>{if(index>=0)$('jokeAnswer').textContent=jokes[index][1];};
    }
    if (name === 'chess') chessGame(w, back);
    if (name === 'checkers') checkersGame(w, back);
    if (name === 'memory') {
      let cards = [...EMOJI, ...EMOJI].sort(() => Math.random() - .5), open = [], matched = new Set(), moves = 0, lock = false;
      const draw = () => {
        w.innerHTML = `<h3>Memory Match</h3><p>Moves: ${moves} · Pairs found: ${matched.size / 2} of ${EMOJI.length}</p><div class="mem">${cards.map((c, i) => `<button type="button" data-mem="${i}" class="mem-cell">${matched.has(i) || open.includes(i) ? c : '?'}</button>`).join('')}</div>${back}`;
        w.querySelectorAll('[data-mem]').forEach(b => b.onclick = () => flip(Number(b.dataset.mem)));
      };
      const flip = i => {
        if (lock || matched.has(i) || open.includes(i)) return;
        open.push(i); draw();
        if (open.length === 2) {
          moves++; lock = true;
          const [a, b] = open;
          if (cards[a] === cards[b]) { matched.add(a); matched.add(b); open = []; lock = false; draw(); if (matched.size === cards.length) { w.querySelector('p').textContent = `You matched them all in ${moves} moves!`; } }
          else setTimeout(() => { open = []; lock = false; draw(); }, 800);
        }
      };
      draw();
    }
  }

  function open() {
    arcadeStyle();
    const btn = $('offlineToolsBtn'); if (btn) btn.click();
    setTimeout(() => { const w = $('offlineToolWorkspace'); if (w) { arcadeStyle(); w.classList.add('dax-arcade'); w.innerHTML = menu(); bind(); } }, 200);
  }
  function bind() {
    const w = $('offlineToolWorkspace');
    if (!w || w.dataset.arcadeBound) return;
    w.dataset.arcadeBound = '1';
    w.addEventListener('click', e => { const b = e.target.closest('[data-game]'); if (!b) return; if (b.dataset.game === 'menu') { w.classList.add('dax-arcade'); w.innerHTML = menu(); return; } openGame(b.dataset.game); });
  }
  function install() {
    const panel = $('offlineToolsPanel'); if (!panel || panel.dataset.arcadeInstalled) return;
    panel.dataset.arcadeInstalled = '1';
    const grid = panel.querySelector('.offline-tool-grid'); if (!grid) return;
    const b = document.createElement('button'); b.type = 'button'; b.dataset.arcade = '1';
    b.innerHTML = '🎮<b>Mini Arcade</b><small>18 games, no Wi-Fi needed</small>';
    grid.append(b);
    grid.addEventListener('click', e => { if (e.target.closest('[data-arcade]')) setTimeout(() => { const w = $('offlineToolWorkspace'); if (w) { arcadeStyle(); w.classList.add('dax-arcade'); w.innerHTML = menu(); bind(); } }, 0); });
  }
  new MutationObserver(install).observe(document.body, { childList: true, subtree: true });
  window.daxArcade = { open };
})();

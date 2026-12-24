// Dax AI V10 custom chat colours. Local-only persistence keeps this working offline.
(() => {
  const KEY = 'dax_v10_chat_colours';
  const ids = ['chatUserBg','chatUserText','chatAssistantBg','chatAssistantText'];
  const vars = ['--chat-user-bg','--chat-user-text','--chat-assistant-bg','--chat-assistant-text'];
  const defaults = ['#272638','#ffffff','#11131b','#e4e5ee'];
  const DESIGN_KEY = 'dax_v12_chat_bubble_design';
  const designDefaults = { radius:18, width:85, padding:'normal' };
  const getDesign = () => { try { const v=JSON.parse(localStorage.getItem(DESIGN_KEY)||'null'); return {...designDefaults,...(v||{})}; } catch { return {...designDefaults}; } };
  function applyDesign(data) {
    const radius=Math.max(6,Math.min(30,Number(data.radius)||18));
    const width=Math.max(60,Math.min(100,Number(data.width)||85));
    const padding=data.padding==='compact'?'9px 12px':data.padding==='comfortable'?'17px 20px':'13px 16px';
    const root=document.documentElement;
    root.style.setProperty('--chat-user-radius',radius+'px');
    root.style.setProperty('--chat-user-width',width+'%');
    root.style.setProperty('--chat-user-padding',padding);
    const r=document.getElementById('chatBubbleRadius'),w=document.getElementById('chatBubbleWidth'),p=document.getElementById('chatBubblePadding');
    if(r) r.value=String(radius); if(w) w.value=String(width); if(p) p.value=data.padding;
    const rv=document.getElementById('chatBubbleRadiusValue'),wv=document.getElementById('chatBubbleWidthValue');
    if(rv) rv.textContent=radius+' px'; if(wv) wv.textContent=width+'%';
  }
  const valid = value => /^#[0-9a-f]{6}$/i.test(String(value || ''));
  const apply = values => {
    if (!Array.isArray(values) || values.length !== 4 || !values.every(valid)) return false;
    vars.forEach((name,index) => document.documentElement.style.setProperty(name, values[index]));
    ids.forEach((id,index) => { const input=document.getElementById(id); if(input) input.value=values[index]; });
    return true;
  };
  document.getElementById('applyChatColours')?.addEventListener('click', () => {
    const values=ids.map(id=>document.getElementById(id)?.value || '');
    if (!values.every(valid)) return;
    const design={radius:Number(document.getElementById('chatBubbleRadius')?.value||18),width:Number(document.getElementById('chatBubbleWidth')?.value||85),padding:document.getElementById('chatBubblePadding')?.value||'normal'};
    try { localStorage.setItem(KEY,JSON.stringify(values)); localStorage.setItem(DESIGN_KEY,JSON.stringify(design)); apply(values); applyDesign(design); window.toast?.('Chat bubble design saved on this device.'); }
    catch { alert('Could not save chat colours on this device.'); }
  });
  document.getElementById('resetChatColours')?.addEventListener('click', () => {
    try { localStorage.removeItem(KEY); localStorage.removeItem(DESIGN_KEY); } catch {}
    apply(defaults); applyDesign(designDefaults);
    window.toast?.('Chat bubble design reset.');
  });
  try { const saved=JSON.parse(localStorage.getItem(KEY)||'null'); if(saved) apply(saved); else apply(defaults); }
  catch { apply(defaults); }
  applyDesign(getDesign());
  ['chatBubbleRadius','chatBubbleWidth'].forEach(id=>document.getElementById(id)?.addEventListener('input',()=>applyDesign({...getDesign(),radius:Number(document.getElementById('chatBubbleRadius').value),width:Number(document.getElementById('chatBubbleWidth').value)})));
  document.getElementById('chatBubblePadding')?.addEventListener('change',e=>applyDesign({...getDesign(),padding:e.target.value}));
})();

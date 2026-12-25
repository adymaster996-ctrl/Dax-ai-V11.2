// V10 custom theme creator. Theme colours are stored locally and work offline.
(() => {
  const $ = id => document.getElementById(id);
  const KEY = 'dax_v10_custom_theme';
  const valid = v => /^#[0-9a-f]{6}$/i.test(String(v || ''));
  const defaults = {bg:'#07070d',panel:'#11131b',panel2:'#202331',text:'#f3f4fa',accent:'#7c5cff',line:'#2d3040',image:'',dim:35,corners:14,font:'system'};
  const safeUrl = value => { try { const u=new URL(value); return u.protocol==='https:'||u.protocol==='http:' ? u.href : ''; } catch { return ''; } };
  function apply(data) {
    if (!data || !valid(data.bg) || !valid(data.panel) || !valid(data.accent)) return;
    const d={...defaults,...data};
    const root=document.documentElement;
    root.style.setProperty('--bg',d.bg); root.style.setProperty('--panel',d.panel);
    root.style.setProperty('--panel2',valid(d.panel2)?d.panel2:d.panel);
    root.style.setProperty('--text',valid(d.text)?d.text:defaults.text);
    root.style.setProperty('--line',valid(d.line)?d.line:defaults.line);
    root.style.setProperty('--brand',d.accent); root.style.setProperty('--brand2',d.accent);
    root.style.setProperty('--brand-soft',d.accent+'33');
    root.style.setProperty('--accent',d.accent); root.style.setProperty('--accent2',d.accent);
    root.style.setProperty('--dax-corner',Math.max(4,Math.min(28,Number(d.corners)||14))+'px');
    root.style.setProperty('--dax-bg-image',safeUrl(d.image)?'url("'+safeUrl(d.image).replace(/["\\\\]/g,'')+'")':'none');
    root.style.setProperty('--dax-bg-dim',String(Math.max(0,Math.min(85,Number(d.dim)||0))/100));
    root.style.setProperty('--dax-font',d.font==='mono'?'ui-monospace,SFMono-Regular,Consolas,monospace':d.font==='rounded'?'ui-rounded,"Arial Rounded MT Bold",system-ui,sans-serif':'Inter,ui-sans-serif,system-ui,sans-serif');
    document.body.dataset.customTheme='true';
  }
  function readForm(){
    return {bg:$('customThemeBg').value,panel:$('customThemePanel').value,panel2:$('customThemePanel2').value,text:$('customThemeText').value,accent:$('customThemeAccent').value,line:$('customThemeLine').value,image:$('customThemeImage').value.trim(),dim:Number($('customThemeDim').value),corners:Number($('customThemeCorners').value),font:$('customThemeFont').value};
  }
  function fill(data){
    const d={...defaults,...data};
    Object.entries({customThemeBg:'bg',customThemePanel:'panel',customThemePanel2:'panel2',customThemeText:'text',customThemeAccent:'accent',customThemeLine:'line',customThemeImage:'image',customThemeDim:'dim',customThemeCorners:'corners',customThemeFont:'font'}).forEach(([id,key])=>{const e=$(id);if(e)e.value=d[key];});
    $('customThemeDimValue').textContent=d.dim+'%'; $('customThemeCornersValue').textContent=d.corners+' px';
  }
  function reset(){
    try{localStorage.removeItem(KEY);}catch{}
    ['--bg','--panel','--panel2','--text','--line','--brand','--brand2','--brand-soft','--accent','--accent2','--dax-corner','--dax-bg-image','--dax-bg-dim','--dax-font'].forEach(k=>document.documentElement.style.removeProperty(k));
    document.body.removeAttribute('data-custom-theme'); fill(defaults);
  }
  $('applyCustomTheme')?.addEventListener('click',()=>{
    const data=readForm();
    if(data.image&&!safeUrl(data.image)){window.toast?.('Use a valid http or https image URL.');return;}
    try{localStorage.setItem(KEY,JSON.stringify(data));apply(data);window.toast?.('Theme and background saved on this device.');}
    catch{alert('Could not save this theme on the device.');}
  });
  $('resetCustomTheme')?.addEventListener('click',reset);
  ['customThemeDim','customThemeCorners'].forEach(id=>$(id)?.addEventListener('input',()=>{
    const data=readForm();$('customThemeDimValue').textContent=data.dim+'%';$('customThemeCornersValue').textContent=data.corners+' px';
  }));
  fill(defaults);
  try{const data=JSON.parse(localStorage.getItem(KEY)||'null');if(data){fill(data);apply(data);}}catch{}
})();

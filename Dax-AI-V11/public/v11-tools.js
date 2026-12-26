(() => {
 const $=id=>document.getElementById(id), grid=$('v11ToolsGrid'), dialog=$('v11ToolsDialog');
 if(!grid||!dialog)return;
 let features=[];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 fetch('/v11.2-workflows.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('load failed');return r.json();}).then(v=>{features=Array.isArray(v)?v.slice(0,20):[];render();}).catch(()=>{grid.textContent='Could not load the V11.2 workflow tools.';});
 function ensureDiagnostics(){
  if(document.getElementById('daxAwarenessPanel'))return;
  const wrap=document.createElement('section');wrap.id='daxAwarenessPanel';
  wrap.style.cssText='margin:12px 0;padding:12px;border:1px solid var(--line,#8885);border-radius:12px';
  wrap.innerHTML='<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><b>Dax system check</b><div style="font-size:12px;opacity:.75">Checks browser-visible app components only</div></div><button type="button" id="daxRunAwareness" class="settings-btn">Run self-check</button></div><div id="daxAwarenessResults" aria-live="polite" style="margin-top:8px;font-size:13px"></div>';
  const search=$('v11ToolSearch');if(search)search.insertAdjacentElement('afterend',wrap);else grid.parentElement?.prepend(wrap);
  $('daxRunAwareness')?.addEventListener('click',runAwareness);
 }
 async function runAwareness(){
  const out=$('daxAwarenessResults');if(!out)return;out.textContent='Checking app components…';
  const rows=[['Workflow tools',features.length+' / 20 loaded'],['Internet',navigator.onLine?'Browser reports online':'Browser reports offline'],['Offline memory',window.daxMemory?'Available in this browser':'Not loaded']];
  for(const path of ['/app.js','/offline.js','/v11.2-workflows.json']){try{const r=await fetch(path,{method:'HEAD',cache:'no-store'});rows.push([path,r.ok?'Available':'HTTP '+r.status]);}catch{rows.push([path,'Could not reach']);}}
  out.replaceChildren();const list=document.createElement('ul');for(const [a,b]of rows){const li=document.createElement('li');li.textContent=a+': '+b;list.appendChild(li);}out.appendChild(list);
 }
 function render(){
  ensureDiagnostics();
  const q=($('v11ToolSearch')?.value||'').trim().toLowerCase();
  const matches=features.filter(x=>(x.name+' '+x.description).toLowerCase().includes(q)).slice(0,20);
  grid.innerHTML=matches.map(x=>'<button type="button" class="v11-tool-card" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+'</b><small>'+esc(x.description)+'</small></button>').join('')||'<p>No matching tools.</p>';
 }
 $('v11ToolsBtn')?.addEventListener('click',()=>{render();if(!dialog.open)dialog.showModal();});
 $('closeV11Tools')?.addEventListener('click',()=>dialog.close());
 $('v11ToolSearch')?.addEventListener('input',render);
 grid.addEventListener('click',e=>{
  const b=e.target.closest('[data-name]');if(!b)return;
  const item=features.find(x=>x.name===b.dataset.name),input=$('message');
  if(input&&item){input.value=item.prompt==='/imagine '?'/imagine ':item.prompt+(item.prompt.endsWith(':\n')?'':'\n\n')+'My request: ';input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));dialog.close();}
 });
 window.daxV11FeatureCount=()=>features.length;
})();
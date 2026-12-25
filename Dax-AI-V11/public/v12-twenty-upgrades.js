/* Dax AI V12 — 35 practical intelligence, study, research and productivity workflows.
   Local-first utilities; AI-assisted actions are sent to the existing Dax composer only when the user chooses. */
(()=>{'use strict';
if(window.__dax20Loaded)return;window.__dax20Loaded=true;
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORE='dax_v12_twenty_features_v1';
const read=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'{}')}catch{return {}}};
const save=o=>{try{localStorage.setItem(STORE,JSON.stringify(o));return true}catch{return false}};
let data=read(),lastPrompt='',lastText='';
const features=[
['Smart Follow-up','Intelligence','Suggests a relevant next question from your latest prompt.','follow'],
['Context Understanding','Intelligence','Builds a follow-up prompt that carries the topic and context.','context'],
['Multi-Part Answers','Intelligence','Asks Dax to answer each part separately and check none were skipped.','parts'],
['Answer Depth Control','Intelligence','Choose concise, normal or detailed answers.','depth'],
['Fact Checker','Intelligence','Checks claims, separates evidence from uncertainty.','fact'],
['Source Transparency','Intelligence','Asks Dax to label online sources and offline knowledge.','source'],
['Topic Explorer','Offline Brain','Explore a topic with focused subtopics.','topic'],
['Related Topics','Offline Brain','Finds connected concepts without changing the main subject.','related'],
['Offline Search Filters','Offline Brain','Builds subject-specific searches of the local knowledge library.','filter'],
['Knowledge Gap Detector','Offline Brain','Saves topics that need more verified offline coverage.','gap'],
['Personal Study Library','Offline Brain','Save and search lessons on this device.','library'],
['Offline Quiz Generator','Offline Brain','Creates a small quiz from text you provide, locally.','quiz'],
['Chat Folders','Chat Experience','Organise chats with folder labels.','folders'],
['Pinned Messages','Chat Experience','Bookmark important answers locally.','pins'],
['Chat Search','Chat Experience','Search locally saved Dax chat data where available.','search'],
['Smart Notes','Productivity','Create, edit and search notes locally.','notes'],
['Document Question Answering','Productivity','Prepare a focused question about text you paste or a document.','doc'],
['Study Mode','Productivity','Turns a topic into a lesson with examples and practice.','study'],
['Quick Actions','Productivity','Save reusable prompt shortcuts.','quick'],
['Answer Feedback','Productivity','Save feedback about answers to improve your next prompt.','feedback'],
['Smart Task Planner','Productivity','Break a goal into realistic steps, dependencies and checkpoints.','taskplan'],
['Deep Research Planner','Research','Build a research plan with questions, evidence needs and source checks.','researchplan'],
['Source Comparison','Research','Compare sources by evidence, date, reliability and disagreements.','compare'],
['Research Report Builder','Research','Turn supplied research into a structured report with limitations.','report'],
['Decision Matrix','Productivity','Compare options against criteria without choosing for you.','decision'],
['Revision Route Builder','Learning','Create a staged revision plan with recall and practice.','revision'],
['Coding Coach','Creation','Explain code, debug errors and suggest safe tests.','coding'],
['Diagram Planner','Creation','Create a clear flowchart or mind-map specification.','diagram'],
['Brainstorm Studio','Creation','Generate, group and refine ideas around a goal.','brainstorm'],
['Presentation Coach','Learning','Plan slides, speaker notes and practice prompts.','presentation'],
['Meeting Action Extractor','Productivity','Extract decisions, owners and follow-up tasks from notes.','actions'],
['Timeline Builder','Research','Arrange supplied events chronologically and flag uncertain dates.','timeline'],
['Writing Coach','Creation','Improve clarity, structure and grammar while preserving meaning.','writing'],
['Smart Router','Intelligence','Choose the right available Dax capability and disclose when online access is needed.','router']
];
const style=document.createElement('style');style.textContent=`
#dax20Launch{width:100%;padding:11px 13px;border:1px solid var(--line);border-radius:11px;background:var(--panel);color:var(--text);text-align:left;font-weight:700;cursor:pointer}
#dax20Dialog{width:min(1000px,97vw);max-height:95vh;padding:0;border:1px solid var(--line);border-radius:18px;background:var(--bg);color:var(--text)}
#dax20Dialog::backdrop{background:#000b}
#dax20Dialog .d20head{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:13px 16px;background:var(--panel);border-bottom:1px solid var(--line)}
#dax20Dialog .d20body{padding:14px;overflow:auto;max-height:calc(95vh - 58px)}
#dax20Dialog .d20grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px}
#dax20Dialog .d20card{padding:12px;text-align:left;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--text);cursor:pointer;min-height:86px}
#dax20Dialog .d20card b{display:block;margin-bottom:5px}
#dax20Dialog small{color:var(--muted);line-height:1.45}
#dax20Dialog input,#dax20Dialog textarea,#dax20Dialog select{width:100%;padding:10px;margin:6px 0 10px;border:1px solid var(--line);border-radius:9px;background:var(--panel);color:var(--text)}
#dax20Dialog textarea{min-height:100px}
#dax20Dialog .d20btn{padding:9px 12px;border:1px solid var(--line);border-radius:9px;background:var(--panel);color:var(--text);cursor:pointer;margin:3px}
#dax20Dialog .d20primary{background:var(--accent);color:#171523;font-weight:700}
#dax20Dialog .d20work{margin-top:12px;padding:13px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
#dax20Dialog pre{white-space:pre-wrap;overflow-wrap:anywhere}
@media(max-width:560px){#dax20Dialog .d20grid{grid-template-columns:repeat(2,minmax(0,1fr))}#dax20Dialog .d20card{padding:9px;min-height:112px}}
`;document.head.append(style);
const launch=document.createElement('button');launch.id='dax20Launch';launch.type='button';launch.textContent='✳ Dax AI Feature Hub · 35 tools'; 
const side=document.querySelector('.sidebar');if(side){const target=side.querySelector('.sidebar-bottom')||side;target.prepend(launch)}else document.body.append(launch);
const dlg=document.createElement('dialog');dlg.id='dax20Dialog';dlg.innerHTML='<div class="d20head"><div><b>Dax AI · Feature Hub</b><div><small>Local tools and Dax-assisted actions</small></div></div><button class="d20btn" id="d20Close">Close</button></div><div class="d20body"><input id="d20Search" type="search" placeholder="Search the 20 upgrades…"><div id="d20Grid" class="d20grid"></div><section id="d20Work" class="d20work" hidden><button class="d20btn" id="d20Back">← All upgrades</button><h3 id="d20Title"></h3><p id="d20Desc"><small></small></p><div id="d20Content"></div></section></div>';document.body.append(dlg);
const grid=$('d20Grid'),work=$('d20Work'),content=$('d20Content');
function render(){const q=$('d20Search').value.toLowerCase();grid.innerHTML=features.map((f,i)=>({f,i})).filter(x=>x.f.join(' ').toLowerCase().includes(q)).map(x=>'<button class="d20card" data-i="'+x.i+'"><b>'+esc(x.f[0])+'</b><small>'+esc(x.f[2])+'</small></button>').join('')}
function open(){render();dlg.showModal()}
function back(){work.hidden=true;grid.hidden=false;$('d20Search').hidden=false}
function shell(i,html){$('d20Title').textContent=features[i][0];$('d20Desc').textContent=features[i][2];content.innerHTML=html;work.hidden=false;grid.hidden=true;$('d20Search').hidden=true}
function composer(prompt){const box=$('message');if(!box){alert('Dax message box was not found.');return}box.value=prompt;box.dispatchEvent(new Event('input',{bubbles:true}));box.focus();dlg.close()}
function list(k){return Array.isArray(data[k])?data[k]:[]}
function put(k,v){data[k]=v;save(data)}
function textArea(placeholder='Enter text or a topic…'){return '<textarea id="d20Input" placeholder="'+esc(placeholder)+'"></textarea>'}
function promptTool(i,prefix,suffix=''){shell(i,textArea('Enter your topic, question or text…')+'<div><button class="d20btn d20primary" id="d20Go">Prepare in Dax chat</button></div>');$('d20Go').onclick=()=>{const v=$('d20Input').value.trim();if(v)composer(prefix+'\n\n'+v+(suffix?'\n\n'+suffix:''))}}
function localList(i,key,placeholder,kind){let items=list(key);shell(i,'<input id="d20Name" placeholder="'+esc(placeholder)+'"><textarea id="d20Body" placeholder="Write or paste content…"></textarea><button class="d20btn d20primary" id="d20Save">Save</button><input id="d20Find" placeholder="Search saved items…"><div id="d20Items"></div>');function draw(){const q=$('d20Find').value.toLowerCase();$('d20Items').innerHTML=items.map((x,n)=>({x,n})).filter(o=>(o.x.name+' '+o.x.body).toLowerCase().includes(q)).map(o=>'<div class="d20work"><b>'+esc(o.x.name)+'</b><p>'+esc(o.x.body)+'</p><button class="d20btn" data-del="'+o.n+'">Delete</button></div>').join('')||'<small>No saved items yet.</small>';content.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{items.splice(+b.dataset.del,1);put(key,items);draw()})} $('d20Save').onclick=()=>{const name=$('d20Name').value.trim(),body=$('d20Body').value.trim();if(!name||!body)return;items.unshift({name,body,at:Date.now()});put(key,items);$('d20Name').value='';$('d20Body').value='';draw()};$('d20Find').oninput=draw;draw()}
function renderTool(i){const id=features[i][3];
if(id==='follow'){const suggestions=lastPrompt?['Explain the key points of: '+lastPrompt,'Give me a real-world example of: '+lastPrompt,'Quiz me on: '+lastPrompt]:['Explain photosynthesis','Give me a geography example','Quiz me on fractions'];shell(i,'<p><small>Based on your latest question where available.</small></p>'+suggestions.map((s,n)=>'<button class="d20btn" data-follow="'+n+'">'+esc(s)+'</button>').join(''));content.querySelectorAll('[data-follow]').forEach(b=>b.onclick=()=>composer(suggestions[+b.dataset.follow]))}
else if(id==='context')promptTool(i,'Continue this conversation. Keep the same subject and use the context below. Resolve pronouns and references from the context; if unclear, ask one brief clarification. Context:','Answer the follow-up without changing topic.');
else if(id==='parts')promptTool(i,'Answer every part of this request separately. Use numbered sections, cover all requested points, and check that no part was skipped:');
else if(id==='depth'){shell(i,'<label>Answer length<select id="d20Depth"><option>Short</option><option selected>Normal</option><option>Detailed</option></select></label>'+textArea('Enter your question…')+'<button class="d20btn d20primary" id="d20Go">Ask Dax</button>');$('d20Go').onclick=()=>{const v=$('d20Input').value.trim();if(v)composer('Answer length: '+$('d20Depth').value+'. Keep the answer accurate and relevant. Question: '+v)}}
else if(id==='fact')promptTool(i,'Fact-check the following. Separate verified facts, uncertain claims and claims needing sources. Do not invent citations:');
else if(id==='source')promptTool(i,'Answer this and label the origin of important information as online source, offline library, calculation or inference. State when a claim is not verified:');
else if(id==='topic')promptTool(i,'Explore this topic using a clear overview, its main parts, key characteristics and useful subtopics. Stay on this topic:');
else if(id==='related')promptTool(i,'List related topics and briefly explain each connection. Keep the original topic central:');
else if(id==='filter'){shell(i,'<label>Subject<select id="d20Subject"><option>All</option><option>Science</option><option>History</option><option>Geography</option><option>Technology</option><option>Animals</option><option>Space</option></select></label>'+textArea('Search words or topic…')+'<button class="d20btn d20primary" id="d20Go">Search offline library</button>');$('d20Go').onclick=()=>{const q=$('d20Input').value.trim();composer('Search the offline encyclopedia only. Subject: '+$('d20Subject').value+'. Search phrase: '+q+'. Return only matching entries for this subject; do not mix unrelated topics.')}}
else if(id==='gap')localList(i,'gaps','Missing topic name','gap');
else if(id==='library')localList(i,'library','Lesson title','lesson');
else if(id==='quiz'){shell(i,textArea('Paste lesson notes or a passage…')+'<button class="d20btn d20primary" id="d20Go">Generate offline quiz</button><div id="d20Quiz"></div>');$('d20Go').onclick=()=>{const words=$('d20Input').value.split(/[.!?\n]+/).map(x=>x.trim()).filter(x=>x.length>25);const qs=words.slice(0,8);$('d20Quiz').innerHTML=qs.length?qs.map((x,n)=>'<p><b>Question '+(n+1)+':</b> What does this statement tell you?<br><small>'+esc(x)+'</small></p>').join(''):'Paste a few sentences to create practice questions.'}}
else if(id==='folders'){shell(i,'<p><small>Dax already stores folder labels on chats. Use the existing chat controls to assign a folder; this panel helps you create folder names.</small></p><input id="d20Folder" placeholder="New folder name"><button class="d20btn d20primary" id="d20Go">Save folder name</button><div id="d20Folders"></div>');const draw=()=>{$('d20Folders').innerHTML=list('folders').map(x=>'<p>'+esc(x)+'</p>').join('')};$('d20Go').onclick=()=>{const v=$('d20Folder').value.trim();if(v&&!list('folders').includes(v)){put('folders',[...list('folders'),v]);draw()}};draw()}
else if(id==='pins')localList(i,'pins','Message title or chat reference','bookmark');
else if(id==='search'){shell(i,'<input id="d20Query" placeholder="Search phrase in browser storage"><button class="d20btn d20primary" id="d20Go">Search saved Dax data</button><div id="d20Results"></div><small>Searches keys that this browser allows the page to read; locked/encrypted chats are not searched.</small>');$('d20Go').onclick=()=>{const q=$('d20Query').value.toLowerCase();let out=[];for(let n=0;n<localStorage.length;n++){const k=localStorage.key(n);if(!k||!/(chat|history|memory)/i.test(k))continue;let v=localStorage.getItem(k)||'';if(v.toLowerCase().includes(q))out.push(k+': '+v.slice(Math.max(0,v.toLowerCase().indexOf(q)-100),v.toLowerCase().indexOf(q)+250))} $('d20Results').innerHTML=out.slice(0,30).map(x=>'<pre>'+esc(x)+'</pre>').join('')||'No matching readable saved data.'}}
else if(id==='notes')localList(i,'notes','Note title','note');
else if(id==='doc')promptTool(i,'Answer questions using only the document text I provide. Quote or identify the relevant section, and say when the document does not contain the answer:');
else if(id==='study')promptTool(i,'Act as a patient tutor. Teach this topic with a simple explanation, key terms, one worked example and a short practice question:');
else if(id==='quick'){localList(i,'quick','Shortcut name and prompt','shortcut')}
else if(id==='feedback')localList(i,'feedback','Answer feedback title','feedback');
else {
const prompts={
taskplan:'Act as a practical project planner. Turn the goal into small ordered steps, realistic checkpoints, dependencies, and a short first action. Do not invent dates or claim tasks are completed:',
researchplan:'Create a deep-research plan. Define the question, subquestions, evidence to seek, reliable source types, possible disagreements and a verification checklist. Do not pretend research has already been performed:',
compare:'Compare the supplied sources or options in a table. Assess evidence, date, relevance, limitations and disagreements. Distinguish facts from judgement:',
report:'Create a structured research report from the material I provide. Include an executive summary, headings, evidence, uncertainties and a source list only when real sources are supplied:',
decision:'Build a neutral decision matrix for the options I provide. Suggest useful criteria, show trade-offs and explain uncertainty; do not make the decision for me:',
revision:'Create a manageable revision route with short sessions, retrieval practice, spaced review, examples and a self-check. Adapt it to the time I provide:',
coding:'Act as a coding coach. Explain the code, identify likely bugs, propose a minimal fix and give safe tests. Never claim code was run unless it was actually executed:',
diagram:'Turn the topic into a flowchart or mind-map plan. Return clearly named nodes, connections and a short explanation:',
brainstorm:'Run a structured brainstorm. Generate varied ideas, group them by theme, note practical constraints and suggest low-risk first experiments:',
presentation:'Create a presentation outline with slide titles, concise key points, speaker notes and practice questions. Avoid overcrowding slides:',
actions:'Extract decisions, action items, owners and due dates from the notes I provide. Mark missing owners or dates as unspecified:',
timeline:'Build a chronological timeline from the events I provide. Preserve source dates, mark uncertain dates and do not invent missing chronology:',
writing:'Act as a writing coach. Improve clarity, grammar and structure while preserving my meaning and voice. Explain the most important edits:',
router:'Act as Dax Smart Router. First decide whether this request needs chat reasoning, maths/code, offline local knowledge, file/image/video understanding, or online research. Use only capabilities actually available in this session. If a capability is unavailable or requires internet, say so clearly and offer the closest available route. Then handle the request:'
};
const prefix=prompts[id];
if(prefix)promptTool(i,prefix);
}
}
launch.addEventListener('click',open);$('d20Close').onclick=()=>dlg.close();$('d20Back').onclick=back;$('d20Search').oninput=render;
grid.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)renderTool(+b.dataset.i)});
document.addEventListener('submit',e=>{const box=$('message');if(box&&box.value.trim()){lastPrompt=box.value.trim();lastText=lastPrompt;try{localStorage.setItem('dax20_last_prompt',lastPrompt)}catch{}}},true);
try{lastPrompt=localStorage.getItem('dax20_last_prompt')||''}catch{}
})();

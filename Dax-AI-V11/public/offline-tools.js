// Dax AI V9 offline tools. All data stays in this browser's local storage.
(() => {
  const $ = id => document.getElementById(id);
  const DOC_KEY = 'dax_offline_documents_v1';
  const getDocs = () => { try { return JSON.parse(localStorage.getItem(DOC_KEY) || '[]'); } catch { return []; } };
  const saveDocs = docs => { try { localStorage.setItem(DOC_KEY, JSON.stringify(docs.slice(0, 20))); } catch { alert('Device storage is full. Remove an old saved document and try again.'); } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dictionary = {
    area:['The amount of surface inside a 2D shape.','region, surface',''], algebra:['A branch of mathematics using letters and symbols to represent numbers.','mathematics',''], analyse:['To examine something carefully to understand it.','study, examine','ignore'], antonym:['A word with the opposite meaning of another word.','opposite','synonym'], photosynthesis:['The process by which green plants use light energy to make glucose from water and carbon dioxide.','', ''], ecosystem:['A community of living organisms interacting with each other and their environment.','habitat community',''], fraction:['A number representing part of a whole.','portion, part','whole'], habitat:['The natural home or environment of an organism.','home, environment',''], synonym:['A word with the same or nearly the same meaning as another word.','equivalent','antonym'], volume:['The amount of space occupied by a three-dimensional object.','capacity',''], democracy:['A system of government in which people have a say in decisions, often by voting.','', 'dictatorship'], evaporation:['The change of a liquid into a gas at its surface.','vaporisation','condensation'], gravity:['The force that attracts objects with mass toward one another.','attraction',''], producer:['An organism, usually a plant, that makes its own food.','', 'consumer'], numerator:['The top number in a fraction; it shows how many parts are being considered.','', 'denominator'], denominator:['The bottom number in a fraction; it shows the total number of equal parts.','', 'numerator'],
  };
  const facts = {
    earth:'Earth is the third planet from the Sun. It has liquid water on much of its surface and supports known life.', solar:'The Solar System includes the Sun, eight planets, dwarf planets, moons, asteroids and comets.', water:'Water is a compound made of hydrogen and oxygen (H₂O). It can exist as a solid, liquid or gas.', plant:'Most plants make food by photosynthesis, using light, water and carbon dioxide to produce glucose and oxygen.', human:'The human body has organ systems that work together, including the circulatory, respiratory, digestive and nervous systems.', fiji:'Fiji is an island country in the South Pacific Ocean. Its capital is Suva.'
  };
  let panel;
  // Keep a single visible launcher for the Full Dictionary and Encyclopedia List.
  // Older builds could register the same cards a second time in another tools grid.
  function dedupeKnowledgeCards(){
    const seen = new Set();
    document.querySelectorAll('.offline-tool-grid button, [data-tool-card], .tool-card').forEach(card => {
      const label = (card.querySelector('b,strong,h3,h4')?.textContent || card.textContent || '')
        .replace(/\\s+/g, ' ').trim().toLowerCase();
      let key = '';
      if (/full\\s+dictionary/.test(label)) key = 'full-dictionary';
      else if (/encyclopedia\\s+list/.test(label)) key = 'encyclopedia-list';
      if (!key) return;
      if (seen.has(key)) card.remove();
      else seen.add(key);
    });
  }
  const duplicateObserver = new MutationObserver(() => dedupeKnowledgeCards());
  if (document.body) duplicateObserver.observe(document.body, { childList: true, subtree: true });
  dedupeKnowledgeCards();

  function openPanel(){
    if(panel){panel.hidden=false;return;}
    panel=document.createElement('section'); panel.className='offline-tools-panel'; panel.id='offlineToolsPanel';
    panel.innerHTML=`<div class="offline-tools-head"><div><small>LOCAL ONLY · v9</small><h2>Offline tools</h2><p>Tools that work on this device without Render or an API.</p></div><button type="button" id="closeOfflineTools" aria-label="Close">×</button></div>
    <div class="offline-tool-grid">
      <button data-tool="dict">📖<b>Full Dictionary</b><small>Search all offline words and meanings</small></button><button data-tool="ency">🌍<b>Encyclopedia List</b><small>Search all A–Z offline topics</small></button><button data-tool="sentences">🗂️<b>Offline Sentences Lab</b><small>Browse 10,000 independent saved Q&amp;A entries</small></button><button data-tool="docs">📄<b>Documents</b><small>Save and search text files</small></button><button data-tool="notes">📝<b>Study notes</b><small>Make notes from saved text</small></button><button data-tool="quiz">🎓<b>Practice test</b><small>Create a basic revision quiz</small></button><button data-tool="chats">🔎<b>Chat search</b><small>Search chats stored on this device</small></button><button data-tool="write">✍️<b>Writing helper</b><small>Basic spelling and cleanup</small></button><button data-tool="read">🔊<b>Read aloud</b><small>Uses device text-to-speech</small></button><button data-tool="code">💻<b>Code helper</b><small>Basic code explanations</small></button><button data-tool="image">🖼️<b>Image understanding</b><small>Model requirement</small></button><button data-tool="translate">🌐<b>Translation</b><small>Language-pack requirement</small></button></div>
    <div class="offline-tool-workspace" id="offlineToolWorkspace"><p>Choose a tool above to get started.</p></div>`;
    document.body.append(panel);
    $('closeOfflineTools').onclick=()=>panel.hidden=true;
    panel.addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b)showTool(b.dataset.tool);});
  }
  const workspace=()=>$('offlineToolWorkspace');
  function showTool(tool){
    const w=workspace();
    const wrap=(title,body)=>{w.innerHTML=`<h3>${title}</h3>${body}`;};
    if(tool==='dict') wrap('Full offline dictionary',`<p>Browse the words alphabetically or search by word or meaning. The list shows 50 entries at a time.</p><input id="fullDictQuery" type="search" placeholder="Search words or meanings"><div class="browse-controls"><label>Letter <select id="dictLetter"><option value="">All letters</option>${'abcdefghijklmnopqrstuvwxyz'.split('').map(x=>`<option>${x.toUpperCase()}</option>`).join('')}</select></label><span id="dictCount"></span></div><div id="fullDictResults" class="tool-result browse-list">Loading full dictionary…</div><div class="browse-pages"><button id="dictPrev" type="button">Previous</button><span id="dictPage"></span><button id="dictNext" type="button">Next</button></div>`);
    if(tool==='ency') wrap('Full offline encyclopedia',`<p>Browse every saved topic A–Z, or search titles and explanations. 50 topics are shown per page to keep phones and computers responsive.</p><input id="fullEncyQuery" type="search" placeholder="Search topics or explanations"><div class="sentence-ask-panel"><label for="encyQuestion"><b>Ask a full question</b></label><input id="encyQuestion" type="search" placeholder="Example: Why did the Roman Empire fall?"><button id="encyAsk" type="button">Find one answer</button><div id="encyAnswer" class="tool-result" aria-live="polite">Ask naturally. Dax generates question sentence patterns for each base topic and answers from that topic’s saved information.</div></div><details class="sentence-bank-browser"><summary><b>Browse offline sentence questions and answers</b></summary><p>Search the generated question-and-answer sentences. Entries use the facts saved for each topic.</p><input id="sentenceBrowseQuery" type="search" placeholder="Search sentence questions or answers"><span id="sentenceBrowseCount"></span><div id="sentenceBrowseResults" class="tool-result browse-list">Load the A–Z library to browse generated sentences.</div><div class="browse-pages"><button id="sentencePrev" type="button">Previous</button><span id="sentencePage"></span><button id="sentenceNext" type="button">Next</button></div></details><div class="browse-controls"><label>Letter <select id="encyLetter"><option value="">All letters</option>${'abcdefghijklmnopqrstuvwxyz'.split('').map(x=>`<option>${x.toUpperCase()}</option>`).join('')}</select></label><label>Subject <select id="encySubject"><option value="">All subjects</option><option value="Mathematics">Mathematics</option><option value="Human History">Human History</option></select></label><label>Explanation <select id="encyExplanationMode"><option value="short">Overview</option><option value="long">More explanation</option><option value="detailed">Full explanation</option></select></label><span id="encyCount"></span></div><div id="fullEncyResults" class="tool-result browse-list">Loading encyclopedia topics…</div><div class="browse-pages"><button id="encyPrev" type="button">Previous</button><span id="encyPage"></span><button id="encyNext" type="button">Next</button></div>`);
    if(tool==='sentences') wrap('Offline Sentences Lab',`<p>10,000 separately saved question-and-answer entries, independent of the A–Z encyclopedia. Search, browse pages, or ask a question.</p><input id="labSearch" type="search" placeholder="Search all 10,000 questions and answers"><div class="browse-controls"><span id="labCount">Loading…</span><span id="labPage"></span></div><div id="labAnswer" class="tool-result" aria-live="polite">Ask a question to find a saved answer.</div><input id="labAsk" type="search" placeholder="Ask an offline sentence question"><button id="labAskBtn" type="button">Find answer</button><div id="labResults" class="tool-result browse-list">Loading sentence library…</div><div class="browse-pages"><button id="labPrev" type="button">Previous</button><button id="labNext" type="button">Next</button></div>`);
    if(tool==='docs') wrap('Offline document intelligence',`<p>Import TXT, Markdown or CSV files. Their text is saved locally so you can search and ask simple questions. Scanned PDFs and DOCX/PDF extraction need a bundled parser that this build does not include.</p><input id="docUpload" type="file" accept=".txt,.md,.csv,text/plain,text/markdown,text/csv"><div id="docList"></div><input id="docQuestion" placeholder="Search or ask about saved documents"><button id="askDoc">Search documents</button><div id="docAnswer" class="tool-result"></div>`);
    if(tool==='notes') wrap('Study notes generator',`<p>Creates a short outline from a saved text document. Choose a saved document.</p><select id="noteDoc"></select><button id="makeNotes">Generate notes</button><div id="notesResult" class="tool-result"></div>`);
    if(tool==='quiz') wrap('Practice test creator',`<p>Creates revision prompts from a saved document. It uses the text itself, not an AI model.</p><select id="quizDoc"></select><button id="makeQuiz">Create 5 questions</button><div id="quizResult" class="tool-result"></div>`);
    if(tool==='chats') wrap('Offline conversation search',`<input id="chatQuery" placeholder="Search words in saved chats"><button id="searchChats">Search chats</button><div id="chatResults" class="tool-result"></div>`);
    if(tool==='write') wrap('Offline writing assistant',`<textarea id="writingInput" rows="5" placeholder="Paste writing here"></textarea><button id="fixWriting">Correct common spelling</button><div id="writingResult" class="tool-result"></div><p>Offline corrections are limited to a small spelling list; full rewriting needs a local language model.</p>`);
    if(tool==='voice') wrap('Offline voice typing',`<p>Speech recognition depends on your browser and device language pack. Some devices require internet.</p><button id="startDictation">Start listening</button><div id="voiceResult" class="tool-result"></div>`);
    if(tool==='read') wrap('Offline text reader',`<textarea id="readText" rows="4" placeholder="Text for Dax to read aloud"></textarea><button id="speakText">Read aloud</button><button id="stopSpeak">Stop</button><p>Uses speech voices installed on your device.</p>`);
    if(tool==='files') wrap('Offline file manager',`<p>Saved documents stay in this browser. You can view or delete them here.</p><div id="fileManager"></div>`);
    if(tool==='code') wrap('Offline code helper',`<textarea id="codeInput" rows="6" placeholder="Paste a short code snippet"></textarea><button id="explainCode">Explain basic structure</button><div id="codeResult" class="tool-result"></div><p>Advanced code generation and debugging require a local code model or internet.</p>`);
    if(tool==='image') wrap('Offline image understanding',`<p><b>Not enabled in this build.</b> Image understanding needs a compatible downloaded vision model and enough device storage/RAM. No vision model is bundled, so this tool will not pretend to analyse pictures.</p>`);
    if(tool==='translate') wrap('Offline translation',`<p><b>Language packs are not bundled yet.</b> Offline translation requires downloaded translation models or language packs. This build does not include them.</p>`);
    bindTool(tool);
  }
  function fillDocSelect(id){const s=$(id);if(!s)return;s.innerHTML=getDocs().map((d,i)=>`<option value="${i}">${esc(d.name)}</option>`).join('')||'<option value="">No saved documents</option>';}
  async function loadOfflineJson(path){try{const r=await fetch(path);if(!r.ok) return null;return await r.json();}catch{return null;}}
  async function loadFullDictionary(){const d=await loadOfflineJson('/dictionary.json');const raw=d&&Array.isArray(d.words)?d.words:[];const seen=new Set(),out=[];for(const w of raw){const key=String(w.word||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');if(!key||seen.has(key))continue;seen.add(key);out.push(w);}return out;}
  async function loadFullEncyclopedia(){const letters='abcdefghijklmnopqrstuvwxyz'.split('');const files=await Promise.all(['/encyclopedia.json','/encyclopedia-general.json','/encyclopedia-extra.json',...letters.map(l=>'/encyclopedia-'+l+'.json')].map(loadOfflineJson));const seen=new Set(),out=[];for(const file of files){for(const t of (file&&Array.isArray(file.topics)?file.topics:[])){const key=String(t.title||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');if(!key||seen.has(key))continue;seen.add(key);out.push(t);}}return out;}
  function bindTool(tool){

    if(tool==='dict'){
      let words=[], page=0, filtered=[]; const size=50, results=$('fullDictResults');
      const draw=()=>{const q=$('fullDictQuery').value.trim().toLowerCase(), letter=$('dictLetter').value.toLowerCase();filtered=words.filter(x=>{const w=String(x.word||'').toLowerCase();return (!letter||w.startsWith(letter))&&(!q||[w,x.meaning,x.example].join(' ').toLowerCase().includes(q));});const pages=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,pages-1);$('dictCount').textContent=`${filtered.length.toLocaleString()} words`;$('dictPage').textContent=`Page ${page+1} of ${pages}`;results.innerHTML=filtered.slice(page*size,(page+1)*size).map(x=>`<details class="browse-entry"><summary>${esc(x.word)}${x.pos?' · '+esc(x.pos):''}</summary><p>${esc(x.meaning||'')}</p>${x.example?`<p><i>Example: ${esc(x.example)}</i></p>`:''}</details>`).join('')||'No matching dictionary words.';$('dictPrev').disabled=page===0;$('dictNext').disabled=page>=pages-1;};
      $('fullDictQuery').oninput=()=>{page=0;draw();};$('dictLetter').onchange=()=>{page=0;draw();};$('dictPrev').onclick=()=>{page--;draw();};$('dictNext').onclick=()=>{page++;draw();};
      loadFullDictionary().then(a=>{words=a.sort((x,y)=>String(x.word).localeCompare(String(y.word)));draw();}).catch(()=>{results.textContent='Dictionary could not load. Connect to the internet once to save it for offline use.';});
    }
    if(tool==='ency'){
      let topics=[],page=0,filtered=[];const size=50,results=$('fullEncyResults');
      const explain=(t,mode)=>{const short=String(t.text||'No explanation is available.');if(mode==='short')return short;if(mode==='long')return String(t.longText||short);return String(t.detailedText||t.longText||short);};
      const detail=(t,keys,fallback='This detail is not included in this saved offline entry yet.')=>{const value=keys.map(k=>t[k]).find(v=>typeof v==='string'&&v.trim());if(!value)return fallback;const v=value.trim();if(/^(Study the defining features|The stored offline summary .* does not provide a verified historical timeline)/i.test(v))return fallback;return v;};
      const section=(title,value)=>`<h4>${title}</h4><p>${esc(value)}</p>`;
      const draw=()=>{const q=$('fullEncyQuery').value.trim().toLowerCase(),letter=$('encyLetter').value.toLowerCase(),subject=$('encySubject').value,mode=$('encyExplanationMode').value;filtered=topics.filter(t=>{const title=String(t.title||'').toLowerCase();return (!letter||title.startsWith(letter))&&(!subject||t.subject===subject)&&(!q||[title,t.subject,t.description,t.definition,t.text,t.characteristics,t.history,t.background,t.longText,t.detailedText,t.keywords,t.whatHappens,t.howItWorks,t.causes,t.effects,t.examples,t.importance,t.interestingFacts,t.timeline].join(' ').toLowerCase().includes(q));});const pages=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,pages-1);$('encyCount').textContent=`${filtered.length.toLocaleString()} topics · ${topics.filter(t=>!String(t.title||'').includes(':')).length.toLocaleString()} base topics · generated question patterns`;$('encyPage').textContent=`Page ${page+1} of ${pages}`;results.innerHTML=filtered.slice(page*size,(page+1)*size).map(t=>`<details class="browse-entry"><summary>${esc(t.title)}</summary><div class="ency-topic-detail">${t.subject?`<p class="ency-subject-label"><b>Subject:</b> ${esc(t.subject)}</p>`:'' }${section('Answer',detail(t,['answer','text','definition','description'],'No saved answer is available in this entry.'))}${section('Key characteristics',detail(t,['characteristics']))}${section('History & background',detail(t,['history','background']))}${section('What happens',detail(t,['whatHappens','what_happens']))}${section('How it works',detail(t,['howItWorks','how_it_works']))}${section('Causes and origins',detail(t,['causes','origins']))}${section('Effects and results',detail(t,['effects','results']))}${section('Examples',detail(t,['examples']))}${section('Importance',detail(t,['importance']))}${section('Interesting facts',detail(t,['interestingFacts','facts']))}${section('Timeline',detail(t,['timeline']))}${mode!=='short'?`<h4>${mode==='long'?'More explanation':'Full explanation'}</h4><p>${esc(explain(t,mode)).replace(/\n\n/g,'</p><p>')}</p>`:''}<p class="tool-help-note">Offline reference note: sections appear only when supported by information saved in this topic record. Missing facts and dates are not guessed.</p></div></details>`).join('')||'No matching encyclopedia topics.';$('encyPrev').disabled=page===0;$('encyNext').disabled=page>=pages-1;};
      $('fullEncyQuery').oninput=()=>{page=0;draw();};$('encyLetter').onchange=()=>{page=0;draw();};$('encySubject').onchange=()=>{page=0;draw();};$('encyExplanationMode').onchange=draw;$('encyPrev').onclick=()=>{page--;draw();};$('encyNext').onclick=()=>{page++;draw();};
      const stopWords=new Set(['the','and','for','from','with','that','this','what','why','how','does','did','was','were','are','is','in','on','of','to','a','an','it','its','do','can','could','would','when','where','who','which','between','explain','tell','me','about','please','happen','happens','work','works','mean','means','give','show','describe']);
      const normalise=v=>String(v||'').toLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\\s+/g,' ').trim();
      const expand={
        aeroplane:['aeroplanes','airplane','aircraft','plane','flight'],aeroplanes:['aeroplane','airplane','aircraft','plane','flight'],airplane:['aeroplane','aeroplanes','aircraft','plane','flight'],plane:['aircraft','aeroplane','aeroplanes','airplane'],
        rome:['roman','empire'],roman:['rome','empire'],african:['africa','continent'],earthquake:['quake','tremor','seismic'],
        plants:['plant'],animals:['animal'],people:['human'],kids:['children'],cars:['vehicle'],oceans:['ocean','sea'],
        usa:['united','states','america','american'],us:['united','states','america','american'],
        america:['usa','united','states'],american:['usa','united','states'],
        uk:['united','kingdom','britain','british'],britain:['uk','united','kingdom','british'],british:['uk','united','kingdom','britain'],
        fall:['fell','fallen','collapse','collapsed','decline','declined','end','ended'],fell:['fall','fallen','collapse','collapsed'],
        collapsed:['collapse','fall','fell'],decline:['declined','fall','fell'],empire:['imperial']
      };
      const questionWords=q=>normalise(q).split(' ').filter(x=>(x.length>2||x==='us'||x==='uk')&&!stopWords.has(x));
      $('encyAsk').onclick=()=>{
        const raw=$('encyQuestion').value.trim(), q=normalise(raw), words=questionWords(raw), out=$('encyAnswer');
        if(!words.length){out.textContent='Type a little more detail so the offline library can find a useful answer.';return;}
        const searchWords=[...new Set(words.flatMap(w=>[w,...(expand[w]||[])]))];
        const asksAboutUS=words.some(w=>['usa','us','america','american','united','states'].includes(w));
        const asksAboutUK=words.some(w=>['uk','britain','british','kingdom'].includes(w));
        const isCountryRelationship=asksAboutUS&&asksAboutUK&&words.some(w=>['between','relationship','relations','relation','happened','history','war','wars','fight','fought'].includes(w));
        const asksAircraftFlight=words.some(w=>['aeroplane','aeroplanes','airplane','aircraft','plane','flight'].includes(w))&&words.some(w=>['gravity','stay','stays','fly','flies','flying','lift','up','air'].includes(w));
        const ranked=topics.filter(t=>!String(t.title||'').includes(':')).map(t=>{
          const title=normalise(t.title), titleWords=title.split(' ').filter(Boolean);
          const fieldValues=[
            t.answer,t.text,t.definition,t.description,t.keywords,t.characteristics,t.history,t.background,
            t.whatHappens,t.what_happens,t.howItWorks,t.how_it_works,t.causes,t.origins,t.effects,t.results,
            t.examples,t.importance,t.interestingFacts,t.interesting_facts,t.facts,t.timeline,t.location,t.habitat,
            t.distribution,t.people,t.founder,t.founders,t.leaders,t.uses,t.applications
          ].filter(v=>typeof v==='string');
          const body=normalise(fieldValues.join(' ')), bodyWords=body.split(' ');
          let score=0, matched=0, titleMatched=0;
          for(const word of searchWords){
            if(titleWords.includes(word)){score+=16;matched++;titleMatched++;}
            else if(title.includes(word)){score+=8;matched++;}
            if(bodyWords.includes(word))score+=2;
          }
          const originalHits=words.filter(w=>titleWords.includes(w)).length;
          if(originalHits===words.length)score+=24;
          if(title===q)score+=50;
          if(title&&q.includes(title))score+=18;
          if(words.some(w=>['fall','fell','fallen','collapse','collapsed','decline','declined'].includes(w)) &&
             titleWords.some(w=>['fall','fell','collapse','decline'].includes(w))) score+=20;
          if(isCountryRelationship&&title.includes('united states')&&title.includes('united kingdom')) score+=100;
          if(asksAircraftFlight&&title==='aeroplane') score+=120;
          return {t,score,matched,titleMatched,title,titleWords,body};
        }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.titleMatched-a.titleMatched||a.title.length-b.title.length);
        const best=ranked[0];
        if(!best||best.score<8||best.matched===0){
          out.textContent='No close saved answer was found for that question. Try the exact topic name or ask “Explain [topic]”.';
          return;
        }
        const t=best.t, lower=q;
        const isFall=words.some(w=>['fall','fell','fallen','collapse','collapsed','decline','declined'].includes(w));
        const preferred=isFall?['causes','origins','history','background','timeline','whatHappens','what_happens','effects','results','answer','text','description']:
          lower.startsWith('why ')?['causes','origins','whatHappens','what_happens','effects','history','background','importance']:
          lower.startsWith('how ')?['howItWorks','how_it_works','whatHappens','what_happens','characteristics','causes','effects','history','background']:
          lower.startsWith('when ')?['timeline','history','background']:
          lower.startsWith('where ')?['location','habitat','distribution','background','description']:
          lower.startsWith('who ')?['people','founder','founders','leaders','history','background']:
          ['answer','definition','description','text','characteristics','history','howItWorks','how_it_works','causes','effects','examples','importance'];
        const genericBase=String(t.answer||t.definition||t.text||t.description||'').trim();
        const specificAnswer=preferred.map(key=>t[key]).find(value=>typeof value==='string'&&value.trim());
        const base=String(specificAnswer||genericBase).trim();
        const extras=[];
        for(const key of preferred){
          const value=t[key];
          if(typeof value==='string'&&value.trim()&&normalise(value)!==normalise(base)&&!extras.some(x=>normalise(x)===normalise(value)))extras.push(value.trim());
          if(extras.length===2)break;
        }
        const answer=base||extras.shift()||'This topic is listed, but its saved offline entry does not contain a written explanation yet.';
        let html='<b>'+esc(t.title)+'</b><p>'+esc(answer)+'</p>';
        if(extras.length)html+=extras.map(v=>'<p>'+esc(v)+'</p>').join('');
        html+='<small>Answer assembled only from this topic’s saved offline information. No missing facts are guessed.</small>';
        out.innerHTML=html;
      };
      $('encyQuestion').addEventListener('keydown',e=>{if(e.key==='Enter')$('encyAsk').click();});
      const sentencePairsFor=t=>{
        const title=String(t.title||'').trim();
        if(!title||title.includes(':'))return [];
        const base=String(t.answer||t.definition||t.text||t.description||'').trim();
        const pairs=[],seen=new Set();
        const add=(question,answer)=>{
          const a=String(answer||'').trim(),key=normalise(question);
          if(a&&key&&!seen.has(key)){seen.add(key);pairs.push({question,answer:a,title});}
        };
        // Multiple natural-language ways to ask about the same saved topic.
        // These are generated from the existing topic records; no topic file is overwritten.
        [
          `What is ${title}?`,
          `Explain ${title}.`,
          `Tell me about ${title}.`,
          `Describe ${title}.`,
          `Give me an overview of ${title}.`,
          `What should I know about ${title}?`,
          `Can you explain ${title}?`,
          `I want to learn about ${title}.`,
          `Give me information about ${title}.`,
          `What are the main facts about ${title}?`,
          `What does ${title} mean?`,
          `Can you describe what ${title} is?`,
          `Tell me the basics of ${title}.`,
          `Summarise ${title}.`,
          `Help me understand ${title}.`,
          `What is meant by ${title}?`,
          `Can you give a simple explanation of ${title}?`,
          `What is important to understand about ${title}?`,
          `Give me a short explanation of ${title}.`,
          `What do we know about ${title}?`
        ].forEach(question=>add(question,base));
        if(/^(aeroplane|airplane|aircraft|plane)$/i.test(title)&&t.howItWorks){
          add(`Why do aeroplanes stay up when gravity pulls them down?`,t.howItWorks);
          add(`How do aeroplanes stay in the air?`,t.howItWorks);
          add(`Why do airplanes not fall out of the sky?`,t.howItWorks);
        }
                add(`What are the key features of ${title}?`,t.characteristics);
        add(`Why is ${title} important?`,t.importance);
        add(`How does ${title} work?`,t.howItWorks||t.how_it_works);
        add(`What causes ${title}?`,t.causes||t.origins);
        add(`Where is ${title} found?`,t.location||t.habitat||t.distribution);
        add(`When did ${title} happen?`,t.timeline||t.history);
        add(`What are examples of ${title}?`,t.examples);
        add(`What effects does ${title} have?`,t.effects||t.results);
        add(`What is the history of ${title}?`,t.history||t.background);
        add(`What is the background of ${title}?`,t.background||t.history);
        add(`What happens in ${title}?`,t.whatHappens||t.what_happens);
        add(`What are the origins of ${title}?`,t.origins||t.causes);
        add(`Why does ${title} happen?`,t.causes||t.origins||t.whatHappens);
        add(`How is ${title} used?`,t.uses||t.applications);
        add(`Who is connected with ${title}?`,t.people||t.founders||t.leaders);
        add(`What are the results of ${title}?`,t.results||t.effects);
        add(`What are some interesting facts about ${title}?`,t.interestingFacts||t.facts);
        return pairs;
      };
      let sentencePage=0;
      const sentencePageSize=30;
      const drawSentenceBank=()=>{
        const q=normalise($('sentenceBrowseQuery').value),start=sentencePage*sentencePageSize;
        let total=0;const visible=[];
        for(const topic of topics){
          for(const pair of sentencePairsFor(topic)){
            if(q&&!normalise(pair.question+' '+pair.answer+' '+pair.title).includes(q))continue;
            if(total>=start&&visible.length<sentencePageSize)visible.push(pair);
            total++;
          }
        }
        const pages=Math.max(1,Math.ceil(total/sentencePageSize));
        sentencePage=Math.min(sentencePage,pages-1);
        $('sentenceBrowseCount').textContent=`${total.toLocaleString()} matching offline sentence pairs`;
        $('sentencePage').textContent=`Page ${sentencePage+1} of ${pages}`;
        $('sentenceBrowseResults').innerHTML=visible.map(pair=>`<details class="browse-entry"><summary>${esc(pair.question)}</summary><p>${esc(pair.answer)}</p><small>Topic: ${esc(pair.title)}</small></details>`).join('')||'No matching offline sentence pairs.';
        $('sentencePrev').disabled=sentencePage===0;
        $('sentenceNext').disabled=sentencePage>=pages-1;
      };
      $('sentenceBrowseQuery').oninput=()=>{sentencePage=0;drawSentenceBank();};
      $('sentencePrev').onclick=()=>{sentencePage--;drawSentenceBank();};
      $('sentenceNext').onclick=()=>{sentencePage++;drawSentenceBank();};
      results.textContent='Loading all A–Z topics. Keep this page open until the count appears; files are cached for offline use as they download.';
      loadFullEncyclopedia().then(a=>{topics=a.sort((x,y)=>String(x.title).localeCompare(String(y.title)));draw();drawSentenceBank();}).catch(()=>{results.textContent='Some encyclopedia files could not load. Reconnect and open this tool again to finish downloading them.';});
    }
    if(tool==='sentences'){
      let entries=[],filtered=[],page=0;const size=40,results=$('labResults');
      const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\\s+/g,' ').trim();
      const draw=()=>{const q=norm($('labSearch').value);filtered=q?entries.filter(x=>norm(x.question+' '+x.answer+' '+x.subject).includes(q)):entries;const pages=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,pages-1);$('labCount').textContent=filtered.length.toLocaleString()+' of '+entries.length.toLocaleString()+' saved entries';$('labPage').textContent='Page '+(page+1)+' of '+pages;results.innerHTML=filtered.slice(page*size,(page+1)*size).map(x=>'<details class="browse-entry"><summary>'+esc(x.question)+'</summary><p>'+esc(x.answer)+'</p><small>Independent answer · '+esc(x.subject)+'</small></details>').join('')||'No matching entries.';$('labPrev').disabled=page===0;$('labNext').disabled=page>=pages-1;};
      const answer=()=>{const q=norm($('labAsk').value),out=$('labAnswer');if(!q){out.textContent='Type a question first.';return;}const words=q.split(' ').filter(w=>w.length>2&&!['what','why','how','does','did','the','and','for','from','with','tell','explain','about','can','you','is','are','please','me'].includes(w));let best=null,scoreBest=0;for(const x of entries){const title=norm(x.subject),body=norm(x.question+' '+x.answer),tw=title.split(' '),bw=body.split(' ');const score=words.reduce((n,w)=>n+(tw.includes(w)?5:0)+(bw.includes(w)?1:0),0);if(score>scoreBest){scoreBest=score;best=x;}}if(!best||scoreBest<2){out.textContent='No close match in this independent sentence library. Try a saved subject such as gravity, Fiji, the Roman Empire or aeroplane lift.';return;}out.innerHTML='<b>'+esc(best.subject)+'</b><p>'+esc(best.answer)+'</p><small>Answer from the separate Offline Sentences Lab, not the encyclopedia.</small>';};
      $('labSearch').oninput=()=>{page=0;draw();};$('labPrev').onclick=()=>{page--;draw();};$('labNext').onclick=()=>{page++;draw();};$('labAskBtn').onclick=answer;$('labAsk').addEventListener('keydown',e=>{if(e.key==='Enter')answer();});
      loadOfflineJson('/offline-sentence-lab.json').then(d=>{entries=d&&Array.isArray(d.entries)?d.entries:[];if(entries.length!==10000){results.textContent='The complete 10,000-entry file did not load. Reconnect and reopen the lab.';return;}draw();}).catch(()=>{results.textContent='Could not load the independent sentence library.';});
    }
    if(tool==='docs'){
      const list=()=>{$('docList').innerHTML=getDocs().map(d=>`<p>📄 ${esc(d.name)} · ${d.text.length.toLocaleString()} characters</p>`).join('')||'<p>No documents saved yet.</p>';};list();
      $('docUpload').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(!/\.(txt|md|csv)$/i.test(f.name)){ $('docAnswer').textContent='This file type is not supported offline yet. Use TXT, MD or CSV.';return;}const text=await f.text();const docs=getDocs().filter(d=>d.name!==f.name);docs.unshift({name:f.name,text:text.slice(0,300000),added:Date.now()});saveDocs(docs);list();$('docAnswer').textContent=`Saved ${f.name} on this device.`;};
      $('askDoc').onclick=()=>{const q=$('docQuestion').value.toLowerCase().trim();const hits=getDocs().flatMap(d=>{const at=q?d.text.toLowerCase().indexOf(q):-1;return at>=0?[`${d.name}: …${d.text.slice(Math.max(0,at-160),at+q.length+260)}…`]:[];});$('docAnswer').textContent=hits.join('\n\n')||'No matching passage found. This basic offline search finds exact words; it does not reason like an AI model.';};
    }
    if(tool==='notes'||tool==='quiz'){fillDocSelect(tool==='notes'?'noteDoc':'quizDoc');if(tool==='notes')$('makeNotes').onclick=()=>{const d=getDocs()[$('noteDoc').value];if(!d)return;$('notesResult').textContent=d.text.split(/(?<=[.!?])\s+/).filter(x=>x.length>35).slice(0,8).map((x,i)=>`${i+1}. ${x}`).join('\n')||d.text.slice(0,1200);};else $('makeQuiz').onclick=()=>{const d=getDocs()[$('quizDoc').value];if(!d)return;const sentences=d.text.split(/(?<=[.!?])\s+/).filter(x=>x.length>45).slice(0,5);$('quizResult').textContent=sentences.map((x,i)=>`${i+1}. Explain this idea in your own words: ${x}`).join('\n\n')||'Add a longer text document first.';};}
    if(tool==='chats')$('searchChats').onclick=()=>{const q=$('chatQuery').value.toLowerCase().trim();if(!q){$('chatResults').textContent='Enter a search term.';return;}const matches=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^dax_(?:ai_guest_chats_v1|chats_v2:)/.test(k))continue;try{for(const c of JSON.parse(localStorage.getItem(k)||'[]'))for(const m of c.messages||[])if(String(m.content).toLowerCase().includes(q))matches.push(`${c.title||'Chat'} · ${m.role}: ${String(m.content).slice(0,260)}`);}catch{}}$('chatResults').textContent=matches.slice(0,30).join('\n\n')||'No matches found in chats stored on this device.';};
    if(tool==='write')$('fixWriting').onclick=()=>{const map={teh:'the',recieve:'receive',becuase:'because',definately:'definitely',seperate:'separate',untill:'until',thier:'their',wich:'which',enviroment:'environment',goverment:'government',tommorow:'tomorrow',freind:'friend'};const original=$('writingInput').value;const corrected=original.replace(/\b[a-z]+\b/gi,w=>map[w.toLowerCase()]||w);$('writingResult').textContent=corrected;};
    if(tool==='ency')$('searchFacts').onclick=()=>{const q=$('factQuery').value.toLowerCase();$('factResult').textContent=Object.entries(facts).filter(([k,v])=>(k+' '+v).includes(q)).map(([k,v])=>k+': '+v).join('\n\n')||'No stored fact found.';};
    if(tool==='voice')$('startDictation').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('voiceResult').textContent='Speech recognition is not supported by this browser.';return;}const rec=new SR();rec.lang=navigator.language||'en';rec.onresult=e=>$('voiceResult').textContent=e.results[0][0].transcript;rec.onerror=e=>$('voiceResult').textContent='Speech recognition error: '+e.error;rec.start();$('voiceResult').textContent='Listening…';};
    if(tool==='read'){$('speakText').onclick=()=>{if(!('speechSynthesis'in window))return alert('Text-to-speech is not supported on this device.');speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance($('readText').value));};$('stopSpeak').onclick=()=>speechSynthesis.cancel();}
    if(tool==='files'){$('fileManager').innerHTML=getDocs().map((d,i)=>`<div class="saved-file"><span>${esc(d.name)}</span><button data-del-doc="${i}">Delete</button></div>`).join('')||'No saved files.';$('fileManager').onclick=e=>{const b=e.target.closest('[data-del-doc]');if(b){const a=getDocs();a.splice(+b.dataset.delDoc,1);saveDocs(a);showTool('files');}};}
    if(tool==='code')$('explainCode').onclick=()=>{const c=$('codeInput').value;$('codeResult').textContent=`Lines: ${c.split('\n').length}\nFunctions: ${(c.match(/\bfunction\b|=>/g)||[]).length}\nLoops: ${(c.match(/\b(for|while)\b/g)||[]).length}\nConditionals: ${(c.match(/\b(if|else|switch)\b/g)||[]).length}\n\nThis is a basic structure scan, not AI code review.`;};
  }
  const style=document.createElement('style');style.textContent=`.offline-tools-panel{position:fixed;z-index:1000;inset:3vh 3vw;background:var(--panel,#151722);color:var(--text,#fff);border:1px solid var(--line,#343746);border-radius:20px;padding:20px;overflow:auto;box-shadow:0 20px 80px #0009}.offline-tools-panel[hidden]{display:none}.offline-tools-head{display:flex;justify-content:space-between;gap:15px}.offline-tools-head h2{margin:4px 0}.offline-tools-head p,.offline-tools-panel p{opacity:.8}.offline-tools-head button{height:40px;width:40px;font-size:26px}.offline-tool-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:9px;margin:18px 0}.offline-tool-grid button{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;padding:13px;border:1px solid var(--line,#343746);border-radius:12px;background:var(--surface,#202332);color:inherit}.offline-tool-grid small{opacity:.7}.offline-tool-workspace{border-top:1px solid var(--line,#343746);padding-top:12px}.offline-tool-workspace input,.offline-tool-workspace textarea,.offline-tool-workspace select{box-sizing:border-box;width:100%;padding:11px;margin:5px 0;border-radius:9px;border:1px solid var(--line,#555);background:var(--surface,#202332);color:inherit}.offline-tool-workspace button{padding:10px 14px;margin:5px 5px 5px 0;border:1px solid var(--line,#555);border-radius:9px;background:var(--surface,#252a3a);color:inherit}.tool-result{white-space:pre-wrap;margin-top:12px;padding:12px;background:var(--surface,#202332);border-radius:10px;overflow-wrap:anywhere}.browse-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:10px 0}.browse-controls label{display:flex;align-items:center;gap:6px}.browse-pages{display:flex;align-items:center;justify-content:center;gap:14px;margin:12px 0}.browse-pages button:disabled{opacity:.35}.browse-list{max-height:min(58vh,680px);overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable}.browse-entry{padding:10px 4px;border-bottom:1px solid #ffffff18}.browse-entry summary{cursor:pointer;font-weight:650;padding:4px 0;overflow-wrap:anywhere}.browse-entry p{line-height:1.55}.ency-topic-detail h4{margin:12px 0 4px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--brand,#a78bfa)}.ency-topic-detail p{margin:4px 0 10px}.saved-file{display:flex;justify-content:space-between;align-items:center;padding:8px;border-bottom:1px solid var(--line,#343746)}.ency-result-item{padding:10px 0;border-bottom:1px solid #ffffff18}.ency-result-item p{line-height:1.65;white-space:pre-wrap}@media(max-width:600px){.offline-tools-panel{inset:1vh 2vw;padding:14px;border-radius:14px}}
  .offline-tools-panel{background:#080810!important;border:1px solid color-mix(in srgb,var(--brand,#8b35ff) 55%,#29293a)!important;border-radius:22px!important;box-shadow:0 24px 80px #000b!important;color:#f5f3ff!important}
  .offline-tools-head{align-items:center;border-bottom:1px solid #ffffff14;padding-bottom:12px}.offline-tools-head h2{font-size:24px;letter-spacing:-.6px}.offline-tools-head p{color:#a5a3b8}
  .offline-tool-grid button{background:#11111d!important;border:1px solid #29283d!important;border-radius:14px!important;min-height:94px;transition:border-color .15s,transform .15s}.offline-tool-grid button:hover{border-color:var(--brand,#8b35ff)!important;transform:translateY(-1px)}
  .offline-tool-workspace{border-top:1px solid #ffffff14;margin-top:14px}.offline-tool-workspace input,.offline-tool-workspace textarea,.offline-tool-workspace select{background:#10101b!important;border:1px solid #2d2b42!important;border-radius:12px!important;color:#f5f3ff!important}.offline-tool-workspace button{background:var(--brand,#7c5cff)!important;border:0!important;border-radius:12px!important;color:#fff!important}.tool-result{background:#11111d!important;border:1px solid #29283d;border-radius:13px!important;color:#e9e6f6}`;
  document.head.append(style);
  if($('offlineToolsBtn'))$('offlineToolsBtn').addEventListener('click',openPanel);
})();

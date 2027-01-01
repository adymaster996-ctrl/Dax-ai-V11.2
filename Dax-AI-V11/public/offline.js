// Local offline assistant: runs on this device and never calls Render or Gemini.
(() => {
  const FACTS_KEY = "dax_offline_facts_v1";
  const clean = s => String(s || "").replace(/\s+/g, " ").trim();
  // Smart local memory: backwards-compatible string facts, explicit saving, conservative
  // preference/project extraction, duplicate merging, and relevance-ranked recall.
  const getFacts = () => { try { const v=JSON.parse(localStorage.getItem(FACTS_KEY) || "[]"); return Array.isArray(v)?v.filter(x=>typeof x==="string"&&x.trim()).slice(0,100):[]; } catch { return []; } };
  const saveFacts = a => { try { const seen=new Set(), out=[]; for(const raw of a){const f=clean(raw).slice(0,220), k=f.toLowerCase();if(f&&!seen.has(k)){seen.add(k);out.push(f);}if(out.length>=100)break;} localStorage.setItem(FACTS_KEY, JSON.stringify(out)); return true; } catch { return false; } };
  function remember(text) {
    const t = clean(text); let fact = "", m;
    if ((m=t.match(/^remember(?: that)?\s+(.{3,220})$/i))) fact=m[1];
    else if ((m=t.match(/^(?:my name is|call me)\s+(.{2,60})$/i))) fact="User's name: "+m[1];
    else if ((m=t.match(/^(?:i am|i'm) working on\s+(.{3,140})$/i))) fact="Current project: "+m[1];
    else if ((m=t.match(/^i prefer\s+(.{3,140})$/i))) fact="Preference: "+m[1];
    else if ((m=t.match(/^please (?:always )?(?:use|keep|make)\s+(.{5,140})$/i))) fact="Preference: "+m[1];
    else if ((m=t.match(/^(?:my goal is|i want to learn)\s+(.{4,140})$/i))) fact="Goal: "+m[1];
    if (fact) { const a=getFacts().filter(x=>x.toLowerCase()!==fact.toLowerCase()); a.unshift(fact); saveFacts(a); return fact; }
    return "";
  }
  function recall(query="") {
    const facts=getFacts(), words=clean(query).toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2);
    return facts.map((fact,index)=>({fact,index,score:words.reduce((n,w)=>n+(fact.toLowerCase().includes(w)?1:0),0)}))
      .sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,12).map(x=>x.fact);
  }
  function math(raw) {
    let s = raw.toLowerCase().replace(/\b(what is|what's|whats|calculate|calc|compute|solve|please)\b/g, " ").replace(/\bplus\b/g, "+").replace(/\bminus\b/g, "-").replace(/\b(times|multiplied by)\b/g, "*").replace(/\b(divided by|over)\b/g, "/").replace(/[×]/g, "*").replace(/[÷]/g, "/").replace(/[?=]/g, " ").trim().replace(/\s/g, "");
    if (!/^[\d.+\-*/()%^]+$/.test(s) || !/\d/.test(s) || !/[+\-*/%^]/.test(s)) return null;
    const tokens = s.match(/\d+\.?\d*|\.\d+|[()+\-*/^%]/g); if (!tokens || tokens.join("") !== s) return null;
    let i = 0, peek = () => tokens[i], next = () => tokens[i++];
    function expr(){let v=term();while(peek()==="+"||peek()==="-"){let o=next(),r=term();v=o==="+"?v+r:v-r;}return v;}
    function term(){let v=power();while(peek()==="*"||peek()==="/"||peek()==="%"){let o=next(),r=power();if((o==="/"||o==="%")&&r===0)throw 0;v=o==="*"?v*r:o==="/"?v/r:v%r;}return v;}
    function power(){let v=unary();if(peek()==="^"){next();v=Math.pow(v,power());}return v;}
    function unary(){if(peek()==="-"){next();return -unary();}if(peek()==="+"){next();return unary();}return atom();}
    function atom(){let t=next();if(t==="("){let v=expr();if(next()!==")")throw 0;return v;}if(!t||!/^[\d.]/.test(t))throw 0;return Number(t);}
    try { const v=expr(); return i===tokens.length&&Number.isFinite(v)?String(+v.toFixed(10)):null; } catch { return null; }
  }
  const study = {
    fractions: "Fractions show parts of a whole. To add or subtract them, make the denominators the same, then add or subtract the numerators.",
    area: "Area is the space inside a 2D shape. Rectangle = length × width. Triangle = ½ × base × perpendicular height. Circle = π × radius². Use square units.",
    volume: "Volume is the space inside a 3D shape. Cuboid = length × width × height. Use cubic units.",
    percentages: "A percentage means out of 100. To find a percentage of an amount, convert it to a decimal and multiply. Example: 20% of 50 = 0.2 × 50 = 10.",
    algebra: "Algebra uses letters for unknown numbers. Example: x + 5 = 12. Subtract 5 from both sides, so x = 7.",
    photosynthesis: "Photosynthesis is how green plants make glucose using light, water and carbon dioxide. Oxygen is released.",
    "food chain": "A food chain shows how energy moves between organisms. It usually starts with a producer, such as a plant.",
    africa: "Africa is the world's second-largest continent by land area and population. Its main physical parts and features include: (1) Northern Africa, with the Sahara Desert and Mediterranean coast; (2) Western Africa, with coastal plains, the Niger River basin and the Sahel; (3) Central Africa, including the Congo Basin and dense tropical rainforests; (4) Eastern Africa, with the Great Rift Valley, highlands, lakes and savannas; and (5) Southern Africa, with plateaus, the Kalahari region and the Drakensberg Mountains. Major landforms include the Atlas Mountains, Ethiopian Highlands, East African Rift, Congo Basin and southern plateau. Important rivers include the Nile, Congo, Niger and Zambezi. Climate and vegetation range from Mediterranean conditions in the far north and south, to deserts, semi-arid grasslands, tropical savannas and equatorial rainforest. Africa is surrounded by the Mediterranean Sea to the north, the Atlantic Ocean to the west and the Indian Ocean to the east and southeast; the Red Sea lies to the northeast. Madagascar is a large island off the southeast coast. Africa has 54 widely recognised sovereign countries, many languages and cultures, and major natural resources. These are broad geographic regions, not separate political divisions.",
    "roman empire": "The Western Roman Empire fell in the fifth century CE after a long period of political, economic and military weakness. It was not caused by one event alone. Political instability and frequent changes of emperor weakened central government. Economic difficulties, heavy taxation and pressure on resources made it harder to maintain the army and public services. The empire also faced repeated invasions and migrations by Germanic groups, while its borders were difficult to defend. The Roman army increasingly relied on troops and commanders from outside the traditional Roman system, and rival leaders competed for power. In 395 CE, the empire was divided into western and eastern administrations; the Eastern Roman Empire, later known as the Byzantine Empire, continued for many centuries. In 476 CE, the last western emperor, Romulus Augustulus, was removed by Odoacer, a Germanic military leader. Historians use this as a conventional date for the fall of the Western Roman Empire. Roman laws, languages, Christianity, engineering, roads and political ideas continued to influence Europe and the Mediterranean world. The Eastern Roman Empire survived until 1453 CE.",
  };
  const spell = {teh:"the", recieve:"receive", becuase:"because", definately:"definitely", seperate:"separate", untill:"until", thier:"their", wich:"which", occured:"occurred", enviroment:"environment", goverment:"government", tommorow:"tomorrow", adress:"address", freind:"friend", langauge:"language"};
  function summary(history) { const rows=(history||[]).filter(m=>m.role==="user").slice(-8).map((m,i)=>`${i+1}. ${clean(m.content).slice(0,160)}`); return rows.length?"Recent conversation summary:\n"+rows.join("\n"):"There are no messages to summarize yet."; }
  function saveFact(value) { const fact = clean(value).slice(0,180); if (!fact) return false; const a = getFacts().filter(x => x.toLowerCase() !== fact.toLowerCase()); a.unshift(fact); saveFacts(a); return true; }
  function deleteFact(value) { const a = getFacts().filter(x => x !== value); saveFacts(a); }
  function editFact(oldValue, newValue) { const fact = clean(newValue).slice(0,180); if (!fact) return false; const a = getFacts().filter(x => x !== oldValue && x.toLowerCase() !== fact.toLowerCase()); a.unshift(fact); saveFacts(a); return true; }
  window.daxMemory = { remember, recall, facts:getFacts, saveFact, deleteFact, editFact,
    context(query=""){const a=recall(query);return a.length?"Relevant saved memory from previous chats on this device (use only when it helps; ask if unclear):\n- "+a.join("\n- "):"";},
    export(){return getFacts().slice();}, import(items){if(!Array.isArray(items))return false;saveFacts([...items,...getFacts()]);return true;}, clear(){saveFacts([]);} };

  // Offline sentence understanding: retrieve several related encyclopedia entries locally,
  // then assemble a cautious explanation from the stored source text.
  const encyclopediaCache = new Map();
  const STOP = new Set(("a an the and or but if then than so of to in on at by for from with about into over under between through during after before is are was were be been being do does did can could would should why how what when where who which that this these those it its their them they he she we you your i my me as up down stay stays pull pulls make makes made happen happened explain tell show give use using used help does not").split(" "));
  const ALIASES = { aeroplane:["airplane","aircraft","plane"], airplane:["aeroplane","aircraft","plane"], uk:["united kingdom","britain","british"], britain:["united kingdom","uk","british"], british:["united kingdom","britain","uk"], us:["united states","america","american"], america:["united states","us","american"], american:["united states","america","us"], rome:["roman","roman empire"], roman:["rome","roman empire"], collapse:["fall","decline"], fell:["fall","collapse","decline"] };
  const normalWords = value => clean(value).toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ")
    .trim().split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
  async function loadEncyclopediaShard(letter) {
    let topics = encyclopediaCache.get(letter);
    if (topics) return topics;
    try {
      const r = await fetch(`/encyclopedia-${letter}.json`);
      if (!r.ok) return [];
      const data = await r.json();
      topics = Array.isArray(data.topics) ? data.topics : [];
      encyclopediaCache.set(letter, topics);
      return topics;
    } catch { return []; }
  }
  function topicText(item) {
    return [item.text, item.longText, item.detailedText, item.history, item.characteristics, item.examples]
      .filter(Boolean).map(clean).join(" ");
  }
  async function findEncyclopediaTopics(sentence, limit = 6) {
    const q = clean(sentence);
    const words = normalWords(q);
    const expandedWords = [...new Set(words.flatMap(w => [w, ...(ALIASES[w] || []).flatMap(x => normalWords(x))]))];
    if (!q || !words.length) return [];
    const letters = [...new Set(expandedWords.map(w => w[0]))].slice(0, 12);
    const shardNames = [...letters, "general", "extra"];
    const shards = await Promise.all(shardNames.map(loadEncyclopediaShard));
    const scored = new Map();
    for (const topics of shards) for (const item of topics) {
      if (!item || !item.title) continue;
      const title = clean(item.title).toLowerCase();
      const keys = clean(item.keywords).toLowerCase();
      const body = topicText(item).toLowerCase();
      const titleWords = normalWords(title);
      const keyWords = normalWords(keys);
      const bodyWords = new Set(normalWords(body));
      let score = 0;
      let strongMatch = false;
      for (const w of expandedWords) {
        if (title === w) { score += 20; strongMatch = true; }
        else if (titleWords.includes(w)) { score += 12; strongMatch = true; }
        else if (keyWords.includes(w)) { score += 9; strongMatch = true; }
        else if (bodyWords.has(w)) score += 0.5;
      }
      const phrase = q.toLowerCase().replace(/[?.!]/g, "").trim();
      if (title === phrase) { score += 40; strongMatch = true; }
      else if (phrase.length > 4 && title.includes(phrase)) { score += 24; strongMatch = true; }
      // Body-only mentions are supporting evidence, not a reason to return an unrelated topic.
      // This prevents a query such as "acid" from also returning "adjective" just because
      // the word acid happens to appear somewhere in that entry's description.
      if (strongMatch && score > 0) {
        const key = title;
        const old = scored.get(key);
        if (!old || score > old.score) scored.set(key, { item, score });
      }
    }
    return [...scored.values()].sort((a,b) => b.score-a.score)
      .slice(0, limit).map(x => x.item);
  }
  function formatTopicEvidence(items) {
    return items.map(item => {
      const bits = [item.text, item.longText, item.detailedText,
        item.history ? "History/background: " + item.history : "",
        item.characteristics ? "Characteristics: " + item.characteristics : "",
        item.examples ? "Examples: " + item.examples : ""].filter(Boolean);
      return "**" + clean(item.title) + "**\n" + bits.join("\n");
    }).join("\n\n");
  }
  let storedSentenceAnswers = null;
  async function loadStoredSentenceAnswers() {
    if (storedSentenceAnswers) return storedSentenceAnswers;
    try {
      const saved = localStorage.getItem("dax_sentence_answers_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 10000) {
          storedSentenceAnswers = parsed;
          return storedSentenceAnswers;
        }
      }
    } catch {}
    try {
      const response = await fetch("/sentence-answers.json", { cache: "force-cache" });
      if (!response.ok) throw new Error("Offline answers file unavailable");
      const data = await response.json();
      storedSentenceAnswers = Array.isArray(data.pairs) ? data.pairs.filter(x =>
        x && typeof x.question === "string" && typeof x.answer === "string" && typeof x.topic === "string"
      ) : [];
      if (storedSentenceAnswers.length >= 10000) {
        try { localStorage.setItem("dax_sentence_answers_v1", JSON.stringify(storedSentenceAnswers)); } catch {}
      }
    } catch { storedSentenceAnswers = []; }
    return storedSentenceAnswers;
  }
  const VERIFIED_OFFLINE_TOPICS = {
    "world war 1": {
      topic:"World War I",
      answer:"World War I (1914–1918) was a global conflict involving many countries, mainly organised into the Allied Powers and the Central Powers. It began after the assassination of Archduke Franz Ferdinand, amid existing rivalries, militarism, alliances and nationalism. Fighting took place in Europe, the Middle East, Africa and at sea. The war involved trench warfare, major battles, new military technologies and severe disruption to civilian life. The United States entered the war in 1917. An armistice ended the fighting on 11 November 1918, and the 1919 Treaty of Versailles was one of the peace settlements."
    },
    "world war 2": {
      topic:"World War II",
      answer:"World War II (1939–1945) was a global war fought mainly between the Allies and the Axis powers. In Europe, it began when Nazi Germany invaded Poland in September 1939, prompting Britain and France to declare war. The conflict spread across Europe, North Africa, Asia and the Pacific. Germany, Italy and Japan were the principal Axis powers; major Allied powers included Britain, the Soviet Union, the United States, China and France. The war ended in 1945 after Germany surrendered in May and Japan surrendered in August, with the formal surrender signed in September. The war caused immense destruction and led to the founding of the United Nations."
    },
    "united kingdom": {
      topic:"United Kingdom",
      answer:"The United Kingdom (UK), officially the United Kingdom of Great Britain and Northern Ireland, is a country in north-western Europe. It consists of England, Scotland, Wales and Northern Ireland. Great Britain is the island containing England, Scotland and Wales; Northern Ireland is on the island of Ireland. London is the capital. The UK is a constitutional monarchy with a parliamentary system of government."
    },
    "energy": {
      topic:"Energy",
      answer:"Energy is the capacity to cause change or do work. It exists in different forms, including kinetic energy (movement), gravitational and elastic potential energy, thermal energy, chemical energy, electrical energy, sound and radiant energy. Energy can be transferred and transformed from one form to another. In a closed system, the total amount of energy is conserved."
    }
  };
  const canonicalOfflineTopic = value => {
    let s=clean(value).toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim();
    s=s.replace(/\\b(world war) (one|i)\\b/g,"world war 1").replace(/\\b(world war) (two|ii)\\b/g,"world war 2");
    s=s.replace(/\\bwwi\\b/g,"world war 1").replace(/\\bwwii\\b|\\bww2\\b/g,"world war 2").replace(/\\bww1\\b/g,"world war 1");
    return s;
  };
  function extractQuestionTopic(value) {
    return canonicalOfflineTopic(value)
      .replace(/^(?:please )?(?:what happened in|what happened during|tell me about|explain|describe|define|what is|what are|who was|who is|where is|when was|why did|how did|how does|how do|give me information about) /,"")
      .replace(/[?!.]+$/g,"").trim();
  }
  async function findStoredSentenceAnswer(sentence) {
    const query=canonicalOfflineTopic(sentence);
    if(!query)return null;
    const pairs=await loadStoredSentenceAnswers();
    const exact=pairs.find(item=>canonicalOfflineTopic(item.question)===query);
    if(exact)return exact;
    const topic=extractQuestionTopic(sentence);
    if(!topic)return null;
    const verified=VERIFIED_OFFLINE_TOPICS[topic];
    if(verified)return {topic:verified.topic,answer:verified.answer};
    // Only accept a stored answer when the whole requested topic matches its title.
    // Never use substring matching: "energy" must not become "Energy Bar".
    const matches=pairs.filter(item=>canonicalOfflineTopic(item.topic)===topic);
    return matches.length===1?matches[0]:null;
  }
  async function answerOfflineSentence(sentence) {
    const q=clean(sentence);
    if(!q)return {answer:"Please enter a sentence for Dax to answer.",topics:[]};
    const storedAnswer=await findStoredSentenceAnswer(q);
    if(storedAnswer){
      try{localStorage.setItem("dax_offline_last_topics",JSON.stringify([storedAnswer.topic]));}catch{}
      return {answer:storedAnswer.answer,topics:[storedAnswer.topic]};
    }
    // The general encyclopedia fallback must find an exact topic, not a single coincidental word.
    const requested=extractQuestionTopic(q);
    const items=await findEncyclopediaTopics(q,6);
    const exact=items.filter(item=>canonicalOfflineTopic(item.title)===requested);
    if(exact.length!==1)return {
      answer:"I couldn't find a reliable exact match for that question in the offline library, so I won't give an unrelated answer. Try a more specific topic or use online mode.",
      topics:[]
    };
    const item=exact[0];
    const sections=[item.text?clean(item.text):"",item.longText?clean(item.longText):"",item.detailedText?clean(item.detailedText):"",item.history?"History: "+clean(item.history):"",item.characteristics?"Characteristics: "+clean(item.characteristics):"",item.examples?"Examples: "+clean(item.examples):""].filter(Boolean);
    const explanation=[...new Set(sections)].join("\n\n").slice(0,6000).trim();
    if(!explanation||/basic topic that can be explored by learning its meaning|this entry explores|looking at this part/i.test(explanation)){
      return {answer:"I found a possible topic, but its saved entry does not contain a reliable explanation yet. I won't fill in missing facts.",topics:[]};
    }
    try{localStorage.setItem("dax_offline_last_topics",JSON.stringify([clean(item.title)]));}catch{}
    return {answer:"**"+clean(item.title)+"**\n\n"+explanation,topics:[clean(item.title)]};
  }
  async function findEncyclopediaTopic(query) {
    const result = await answerOfflineSentence(query);
    return result.topics.length ? result.answer : null;
  }
  window.daxFindEncyclopediaTopic = findEncyclopediaTopic;
  window.daxFindEncyclopediaTopics = findEncyclopediaTopics;
  window.daxAnswerOfflineSentence = answerOfflineSentence;

  window.daxOfflineSummary = summary;
  window.daxOfflineReply = function(raw, hasAttachment, history=[]) {
    if (hasAttachment) return "I can't inspect photos or files offline. They stay on your device; send them again when you're online.";
    remember(raw);
    const t=clean(raw).toLowerCase();
    const chatText=t.replace(/[.!?,]+$/g, "").trim();
    if (/\b(what(?:'s| is) the time|tell me the time|current time|time now|what time is it|what(?:'s| is) today's date|what date is it|today's date)\b/i.test(t)) {
      const now = new Date();
      const timeText = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(now);
      const dateText = new Intl.DateTimeFormat(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(now);
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "device time zone";
      return `Your device's local time is ${timeText}.\nToday is ${dateText}.\nTime zone: ${zone}.`;
    }
    if (/^(show )?(my saved facts|what do you remember)$/.test(t)) { const a=getFacts(); return a.length?"Saved facts on this device:\n- "+a.join("\n- "):"No saved facts yet. Say ‘Remember that …’ to save one."; }
    if (/^(summarize|summary of) (this )?(chat|conversation)$/.test(t)) return summary(history);
    if (/^summarize this[: ]/i.test(raw)) { const body=clean(raw.replace(/^summarize this[: ]/i,"")); return body ? "Quick summary: " + body.slice(0, 420) + (body.length>420?"…":"") : summary(history); }
    if (/^explain this in simple words[: ]/i.test(raw)) { const body=clean(raw.replace(/^explain this in simple words[: ]/i,"")); return body ? "In simple words: " + body.slice(0, 500) : "Send the text or topic you want explained."; }
    if (/^(fix the grammar|improve my writing)[: ]/i.test(raw)) { const body=clean(raw.replace(/^(fix the grammar|improve my writing)[: ]/i,"")); return "Offline writing check (basic):\n" + body + "\n\nFor full grammar and style improvements, reconnect to the internet."; }
    if (/^translate this into english[: ]/i.test(raw)) return "Translation needs language data that isn't bundled in this offline version. Reconnect and Dax can translate it.";
    if (/^(save|remember) fact[: ]/i.test(raw)) { const v=clean(raw.replace(/^(save|remember) fact[: ]/i,"")); if(v){const a=getFacts();a.unshift(v);saveFacts(a);} return "Saved that fact on this device for future chats."; }
    if (/^(check spelling|spell check|spelling)[: ]/i.test(raw)) { let count=0;const fixed=raw.replace(/^(check spelling|spell check|spelling)[: ]/i,"").replace(/\b[a-z]+\b/gi,w=>{if(!spell[w.toLowerCase()])return w;count++;const f=spell[w.toLowerCase()];return w[0]===w[0].toUpperCase()?f[0].toUpperCase()+f.slice(1):f;});return count?`Suggested correction:\n${fixed}\n\nFixed ${count} common spelling mistake(s).` : "I didn't find any mistakes in my small offline spelling list."; }
    if (/^(help me study|study|teach me)\b/i.test(t)) { const topic=t.replace(/^(help me study|study|teach me)\s*/,"");for(const k of Object.keys(study))if(topic.includes(k))return study[k]+"\n\nTry explaining it back in your own words.";return "Offline study helper supports fractions, area, volume, percentages, algebra, photosynthesis and food chains."; }
    // Match built-in lessons from natural questions, not only "explain/define" prompts.
    const studyAliases = { "roman empire": ["roman empire", "fall of rome", "fall of the roman empire", "roman empire fall", "rome collapse", "roman collapse"], africa: ["africa", "african continent", "features of africa", "parts of africa"] };
    const studyQuery = t.replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
    const studyMatch = Object.entries(study).flatMap(([key, answer]) => (studyAliases[key] || [key]).map(alias => ({ key, alias, answer }))).filter(x => (" " + studyQuery + " ").includes(" " + x.alias + " ")).sort((a,b) => b.alias.length - a.alias.length)[0];
    if (studyMatch) return studyMatch.answer;
    if (/^(explain|what is|what are|define)\\b/i.test(t) && !/^(what is|what's|whats) the date\\b/i.test(t) && !/\\d/.test(t.replace(/^(explain|what is|what are|define)\s*/,"").replace(/\\b(fractions?|percentages?)\\b/g,"")) ) { const topic=t.replace(/^(explain|what is|what are|define)\s*/,"").replace(/\\?$/,""); return `I don't have a verified encyclopedia entry for “${topic}” in the offline library yet. I won't guess; try a related keyword or use the online model when available.`; }
    const n=math(raw);if(n!==null)return `That's ${n}.`;
    if (/\b(what time|current time|time is it)\b/.test(t)) return `It's ${new Date().toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})} on your device.`;
    if (/\b(what date|what day|what is the date|what's the date|whats the date|today's date|todays date)\b/.test(t)) return `Today is ${new Date().toLocaleDateString([], {weekday:"long",year:"numeric",month:"long",day:"numeric"})}.`;
    // Friendly offline small talk. These replies are built in, so they work without Wi-Fi or Gemini.
    if (/^(hi+|hello+|hey+|heya|yo|sup|what'?s up|wassup|good morning|morning|good afternoon|good evening|evening)(\s+dax)?$/.test(chatText)) {
      if (/good morning|^morning/.test(chatText)) return "Good morning! ☀️ What are we working on today?";
      if (/good afternoon/.test(chatText)) return "Good afternoon! How can I help you today?";
      if (/good evening|^evening/.test(chatText)) return "Good evening! What's on your mind?";
      if (/^(sup|what'?s up|wassup)/.test(chatText)) return "Not much! I'm here and ready to help. What's up with you?";
      return "Hey! 👋 I'm Dax. What's up?";
    }
    if (/^(how are you|how r u|hru|how are you doing|how'?s it going|you good)(\s+dax)?$/.test(chatText)) return "I'm here and ready to help! How are you doing?";
    if (/^(i'?m good|im good|doing good|i am good|great|not bad|i'?m fine|im fine)$/.test(chatText)) return "Nice! 😊 What would you like to do?";
    if (/^(who are you|what are you|are you dax)(\s+dax)?$/.test(chatText)) return "I'm Dax AI! I can chat casually and use my built-in offline tools, even without Wi-Fi.";
    if (/^(what can you do|how can you help|help me)(\s+dax)?$/.test(chatText)) return "I can help offline with calculations, conversions, saved notes, flashcards, study topics, spelling checks, and more. I can also have a little chat!";
    if (/^(thank you|thanks|thx|ty|cheers)(\s+dax)?$/.test(chatText)) return "You're welcome! 😊";
    if (/^(bye|goodbye|see you|see ya|goodnight|good night)(\s+dax)?$/.test(chatText)) return "See you later! Your chats stay saved on this device. 👋";
    if (/^(lol|lmao|haha+|😂+)$/.test(chatText)) return "😂 What's so funny?";
    if (/^(nice|cool|awesome|okay|ok|alright)$/.test(chatText)) return "Alright! Just let me know what you need.";
    if (/\b(help|what can you do)\b/.test(t)) return "Offline I can do maths, time/date, simple explanations, study help, common spelling checks, chat summaries and saved facts. No Render or API is needed.";
    return "I can answer using my built-in offline tools and saved knowledge. I don't have a verified answer for that request in the offline library, so I won't invent one. Try a calculation, a saved topic, a spelling check, or a note search.";
  };
  // Preload source-backed Q&A while online so it is ready for later offline use.
  if (navigator.onLine) loadStoredSentenceAnswers();
})();

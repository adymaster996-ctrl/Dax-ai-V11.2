(() => {
  const $ = id => document.getElementById(id);
  const dialog = $("sentenceBrowserDialog");
  if (!dialog) return;
  const search = $("sentenceBrowserSearch"), topic = $("sentenceBrowserTopic");
  const list = $("sentenceBrowserList"), count = $("sentenceBrowserCount"), pageLabel = $("sentenceBrowserPage");
  const prev = $("sentenceBrowserPrev"), next = $("sentenceBrowserNext"), random = $("sentenceBrowserRandom");
  const pageNumbers = $("sentenceBrowserPageNumbers"), pageSizeSelect = $("sentenceBrowserPageSize"), pageJump = $("sentenceBrowserPageJump"), pageGo = $("sentenceBrowserPageGo");
  let ideas = [], filtered = [], page = 0, PAGE_SIZE = 100, answerByTopic = new Map(), answerCount = 0;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function filter() {
    const q = search.value.trim().toLowerCase(), selected = topic.value;
    filtered = ideas.filter(item => (!selected || item.topic === selected) &&
      (!q || item.question.toLowerCase().includes(q) || item.topic.toLowerCase().includes(q) || (answerByTopic.get(item.topic) || "").toLowerCase().includes(q)));
    page = 0; render();
  }
  function useIdea(question) {
    const input = $("message");
    if (!input) return;
    input.value = question; input.dispatchEvent(new Event("input", {bubbles:true}));
    dialog.close(); input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
  function render() {
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    page = Math.min(page, totalPages - 1);
    const start = page * PAGE_SIZE, shown = filtered.slice(start, start + PAGE_SIZE);
    count.textContent = filtered.length.toLocaleString() + " of " + ideas.length.toLocaleString() + " sentence prompts · " + answerCount.toLocaleString() + " stored offline answers";
    pageLabel.textContent = "Page " + (page + 1) + " of " + totalPages;
    prev.disabled = page === 0; next.disabled = page >= totalPages - 1;
    pageNumbers.innerHTML = Array.from({length: totalPages}, (_, n) =>
      '<button type="button" data-page="' + n + '"' + (n === page ? ' aria-current="page" disabled' : '') + '>' + (n + 1) + '</button>'
    ).join("");
    pageJump.max = String(totalPages);
    pageJump.value = String(page + 1);
    pageJump.setAttribute("aria-label", "Go to page, 1 to " + totalPages);
    pageNumbers.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", () => { page = Number(button.dataset.page); render(); }));
    list.innerHTML = shown.length ? shown.map((item, i) =>
      '<article class="sentence-idea"><div><strong>' + esc(item.question) + '</strong><small>' + esc(item.topic) + '</small>' + (answerByTopic.has(item.topic) ? '<p class="sentence-answer">' + esc(answerByTopic.get(item.topic)) + '</p>' : '') + '</div><button type="button" data-idea-index="' + i + '">Use</button></article>'
    ).join("") : '<p class="sentence-empty">No matching ideas. Try another keyword or choose All topics.</p>';
    list.querySelectorAll("[data-idea-index]").forEach(button => button.addEventListener("click", () => {
      const item = shown[Number(button.dataset.ideaIndex)]; if (item) useIdea(item.question);
    }));
  }
  async function openBrowser() {
    dialog.showModal();
    if (ideas.length) return;
    count.textContent = "Loading the offline sentence library…";
    try {
      const [ideasResponse, answersResponse] = await Promise.all([
        fetch("/sentence-ideas.json", {cache:"force-cache"}),
        fetch("/sentence-answers.json", {cache:"force-cache"}).catch(() => null)
      ]);
      if (!ideasResponse.ok) throw new Error("Sentence prompts HTTP " + ideasResponse.status);
      const data = await ideasResponse.json();
      ideas = Array.isArray(data.ideas) ? data.ideas.filter(x => x && typeof x.question === "string" && typeof x.topic === "string") : [];
      let pairs = [];
      if (answersResponse?.ok) {
        const answerData = await answersResponse.json();
        pairs = Array.isArray(answerData.pairs) ? answerData.pairs : [];
        if (pairs.length >= 10000) {
          try { localStorage.setItem("dax_sentence_answers_v1", JSON.stringify(pairs)); } catch {}
        }
      } else {
        try { const saved = JSON.parse(localStorage.getItem("dax_sentence_answers_v1") || "[]"); if (Array.isArray(saved)) pairs = saved; } catch {}
      }
      answerCount = pairs.length;
      for (const pair of pairs) if (pair && pair.topic && pair.answer && !answerByTopic.has(pair.topic)) answerByTopic.set(pair.topic, pair.answer);
      const topics = [...new Set(ideas.map(x => x.topic))].sort((a,b) => a.localeCompare(b));
      topic.innerHTML = '<option value="">All topics</option>' + topics.map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join("");
      filter();
    } catch (error) {
      count.textContent = "Couldn't load the sentence library. Refresh and try again.";
      list.innerHTML = '<p class="sentence-empty">The sentence ideas file could not be loaded (' + esc(error.message) + ').</p>';
    }
  }
  $("browseSentenceIdeasBtn")?.addEventListener("click", openBrowser);
  $("closeSentenceBrowser")?.addEventListener("click", () => dialog.close());
  search.addEventListener("input", filter); topic.addEventListener("change", filter);
  pageSizeSelect.addEventListener("change", () => { PAGE_SIZE = Math.max(1, Math.min(100, Number(pageSizeSelect.value) || 25)); page = 0; render(); });
  prev.addEventListener("click", () => { if (page > 0) { page--; render(); } });
  next.addEventListener("click", () => { if ((page + 1) * PAGE_SIZE < filtered.length) { page++; render(); } });
  pageGo.addEventListener("click", () => { const requested = Number(pageJump.value); const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)); if (Number.isInteger(requested) && requested >= 1 && requested <= totalPages) { page = requested - 1; render(); } });
  pageJump.addEventListener("keydown", event => { if (event.key === "Enter") pageGo.click(); });
  random.addEventListener("click", () => {
    if (!ideas.length) return;
    const pool = filtered.length ? filtered : ideas;
    useIdea(pool[Math.floor(Math.random() * pool.length)].question);
  });
})();
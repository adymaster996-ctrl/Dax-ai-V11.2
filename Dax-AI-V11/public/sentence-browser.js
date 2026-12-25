(() => {
  const $ = id => document.getElementById(id);
  const dialog = $("sentenceBrowserDialog");
  if (!dialog) return;
  const search = $("sentenceBrowserSearch"), topic = $("sentenceBrowserTopic");
  const list = $("sentenceBrowserList"), count = $("sentenceBrowserCount"), pageLabel = $("sentenceBrowserPage");
  const prev = $("sentenceBrowserPrev"), next = $("sentenceBrowserNext"), random = $("sentenceBrowserRandom");
  const pageNumbers = $("sentenceBrowserPageNumbers"), pageSizeSelect = $("sentenceBrowserPageSize");
  let ideas = [], filtered = [], page = 0, PAGE_SIZE = 25;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function filter() {
    const q = search.value.trim().toLowerCase(), selected = topic.value;
    filtered = ideas.filter(item => (!selected || item.topic === selected) &&
      (!q || item.question.toLowerCase().includes(q) || item.topic.toLowerCase().includes(q)));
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
    count.textContent = filtered.length.toLocaleString() + " sentence ideas";
    pageLabel.textContent = "Page " + (page + 1) + " of " + totalPages;
    prev.disabled = page === 0; next.disabled = page >= totalPages - 1;
    const windowStart = Math.max(0, Math.min(page - 2, totalPages - 5));
    const pageList = [...new Set([0, ...Array.from({length: Math.min(5, totalPages)}, (_, i) => windowStart + i), totalPages - 1])].filter(n => n >= 0 && n < totalPages).sort((a,b) => a-b);
    let previousPage = -1;
    pageNumbers.innerHTML = pageList.map(n => {
      const gap = n > previousPage + 1 ? '<span class="who" aria-hidden="true">…</span>' : '';
      previousPage = n;
      return gap + '<button type="button" data-page="' + n + '"' + (n === page ? ' aria-current="page" disabled' : '') + '>' + (n + 1) + '</button>';
    }).join("");
    pageNumbers.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", () => { page = Number(button.dataset.page); render(); }));
    list.innerHTML = shown.length ? shown.map((item, i) =>
      '<article class="sentence-idea"><div><strong>' + esc(item.question) + '</strong><small>' + esc(item.topic) + '</small></div><button type="button" data-idea-index="' + i + '">Use</button></article>'
    ).join("") : '<p class="sentence-empty">No matching ideas. Try another keyword or choose All topics.</p>';
    list.querySelectorAll("[data-idea-index]").forEach(button => button.addEventListener("click", () => {
      const item = shown[Number(button.dataset.ideaIndex)]; if (item) useIdea(item.question);
    }));
  }
  async function openBrowser() {
    dialog.showModal();
    if (ideas.length) return;
    count.textContent = "Loading the 10,000 sentence ideas…";
    try {
      const response = await fetch("/sentence-ideas.json", {cache:"no-cache"});
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      ideas = Array.isArray(data.ideas) ? data.ideas.filter(x => x && typeof x.question === "string" && typeof x.topic === "string") : [];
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
  random.addEventListener("click", () => {
    if (!ideas.length) return;
    const pool = filtered.length ? filtered : ideas;
    useIdea(pool[Math.floor(Math.random() * pool.length)].question);
  });
})();
(() => {
  const host = document.getElementById("capabilityStatus");
  const refresh = document.getElementById("refreshCapabilities");
  if (!host) return;
  const items = [
    ["chat", "AI chat"],
    ["reasoning", "Reasoning"],
    ["imageUnderstanding", "Image understanding"],
    ["documentUnderstanding", "PDF and text files"],
    ["videoUnderstanding", "Video analysis"],
    ["webResearch", "Google Search research"],
    ["websiteReading", "Public website reading"],
    ["imageGeneration", "Image generation"],
    ["liveVoice", "Live voice"],
    ["backupTextModel", "Backup text model"],
    ["offlineKnowledge", "Offline knowledge"],
    ["localTools", "Local tools"]
  ];
  const render = (data) => {
    host.replaceChildren();
    for (const [key, label] of items) {
      const capability = data?.capabilities?.[key];
      const row = document.createElement("div");
      row.className = "capability-row";
      const name = document.createElement("span");
      name.className = "capability-name";
      name.textContent = label;
      const status = document.createElement("span");
      status.className = "capability-state " + (capability?.available ? "is-ready" : "needs-setup");
      status.textContent = capability?.available ? (key === "offlineKnowledge" || key === "localTools" ? "Local" : "Ready") : "Needs setup";
      row.append(name, status);
      host.append(row);
    }
    const note = document.createElement("small");
    note.className = "who";
    note.textContent = data?.providerLimitsApply
      ? "Dax has no daily message quota of its own. Gemini and other providers can still enforce usage, billing, rate and model limits."
      : "Capability status is based on this deployment's configuration.";
    host.append(note);
  };
  async function load() {
    if (refresh) { refresh.disabled = true; refresh.textContent = "Checking…"; }
    try {
      const response = await fetch("/api/capabilities", { cache: "no-store" });
      if (!response.ok) throw new Error("Status request failed");
      render(await response.json());
    } catch {
      host.textContent = "Capability status is unavailable while the server is offline. Local tools may still work.";
    } finally {
      if (refresh) { refresh.disabled = false; refresh.textContent = "↻ Refresh capability status"; }
    }
  }
  refresh?.addEventListener("click", load);
  load();
})();
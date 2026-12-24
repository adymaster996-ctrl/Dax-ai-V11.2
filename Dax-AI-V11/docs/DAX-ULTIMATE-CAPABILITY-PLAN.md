# Dax AI V12.2 — Ultimate Capability Architecture

## Product direction

Dax AI combines capabilities inspired by ChatGPT and Gemini in one assistant. It is not a copy of either service and does not inherit their private models, infrastructure, proprietary interfaces, or account entitlements. Gemini remains the configured online model; Dax's bundled browser-side tools and datasets provide the offline layer.

The product rule is: **no artificial Dax-side daily message quota**, one coherent chat interface, simple defaults with advanced controls available, and honest capability reporting. External model, hosting, storage, browser, and API quotas or costs still apply.

## Capability groups

### Core assistant
- Adaptive conversation, follow-up context, detailed/fast/simple/maths-and-coding response modes.
- Multi-step problem solving with concise explanations of methods (not hidden chain-of-thought).
- Custom assistant profiles, personality and response preferences.
- Long-context conversation handoff within the selected model's context window.
- Clear uncertainty and source transparency.

### Multimodal
- Image and screenshot understanding.
- PDF and text-file understanding.
- Supported video upload and analysis.
- Image generation through a separately configured Gemini image model.
- Live voice through the separately configured Gemini Live model.
- Text-to-speech and speech input where supported by the browser/device.

### Research and creation
- Google Search grounding when enabled and supported by the configured Gemini model.
- Safe public-page reading for supported HTML/text URLs.
- Research summaries, comparisons, reports, study material, diagrams, charts and code assistance through model prompts and existing tools.
- Source links when the provider returns grounding metadata or the website reader retrieves a page.

### Personal productivity
- Local chat history, preferences, tasks, custom assistants, notes and existing workflow tools.
- File and data workflows exposed by the existing Dax tool modules.
- Browser-side storage and exports where implemented by the current modules.

### Offline layer
- Bundled encyclopedia, dictionary and study datasets.
- Local calculators, converters and other browser-side utilities.
- Offline mode must report when a question is outside the installed local knowledge instead of fabricating an answer.
- Online Gemini reasoning, live web research, cloud image generation and live voice are not available without a network and configured provider.

## Implemented in this change

- Added `GET /api/capabilities`, a machine-readable capability manifest. It reports whether the deployment has the Gemini key, Search grounding, image generation, Live voice and optional backup provider configured.
- The manifest distinguishes Dax's lack of an app-side message quota from provider-side limits.
- Expanded the conversation history passed to the model from the latest 10 to the latest 40 messages. The Gemini model's own context window and request size still apply.
- Removed the special 700-token cap previously imposed by Dax on Fast/Simple responses. Those modes still request concise answers through their instructions, without a Dax-specific output cap.

## Configuration

The server reads these optional settings (see `.env.example`):
- `GEMINI_API_KEY`: primary Gemini API key.
- `GEMINI_MODEL`: chat model.
- `GEMINI_GROUNDING`: enable/disable Google Search grounding.
- `GEMINI_IMAGE_MODEL`: image-generation model available to the API key.
- `GEMINI_LIVE_MODEL`: Live voice model available to the API key.
- `GEMINI_LIVE_VOICE`: supported voice name.
- `DAX_FALLBACK_API_KEY`, `DAX_FALLBACK_BASE_URL`, `DAX_FALLBACK_MODEL`: optional OpenAI-compatible text backup.
- `DATABASE_URL`: optional PostgreSQL persistence; otherwise local JSON/file storage is used.
- `SESSION_SECRET`: stable secret for anonymous session cookies.

Never put provider keys in browser JavaScript or commit real secrets to Git.

## Honest limits

"All features" does not mean unlimited external services. Gemini model availability, API billing, rate limits, context windows, supported media formats, hosting limits, storage capacity, device permissions and browser support remain controlled by their respective providers/platforms. The app must not claim a capability is ready merely because it appears in a roadmap. The capability endpoint reports configuration, not a guarantee that a provider request will succeed.

## Next implementation phases

1. Build a capability centre in Settings that reads `/api/capabilities` and labels each feature Ready, Needs setup, or Offline/local.
2. Audit every existing tool module and connect working tools to the single chat composer without duplicating the plus menu.
3. Add model-aware context budgeting and graceful conversation summarisation before a model context window is exceeded.
4. Complete multimodal workflows with progress, file validation, size feedback and recoverable errors.
5. Add offline dataset integrity checks, coverage counts based on real unique records, and search-quality tests.
6. Add automated server and browser tests for every capability; keep deployment status separate from code-commit status.

## Acceptance principles

- One assistant, one conversation, one concise attachment menu.
- Existing advanced capabilities remain accessible; simplify how they are used rather than removing them.
- No false "unlimited" claims about third-party providers.
- No fabricated offline knowledge, citations, files, successful actions or test results.
- Optional services fail clearly and never block unrelated local features.

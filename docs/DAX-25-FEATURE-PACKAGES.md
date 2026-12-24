# Dax AI — 25 Feature Packages

**Target branch:** `v12-additive-merge`  
**Purpose:** Consolidate the 100-feature roadmap into 25 buildable packages. Each package contains four capabilities. This file is a delivery plan, not a claim that every capability is already implemented.

## Status rules

- **Existing / partial:** related code or UI already exists; it still needs feature-level verification.
- **Planned:** not yet verified as implemented.
- A visible button is not proof that the underlying feature works.
- Keep Gemini as the configured online AI engine, preserve useful offline tools, and do not generate videos. Video upload and analysis remain in scope.

## 25 packages (100 capabilities)

| # | Package | Four capabilities | Current status |
|---:|---|---|---|
| 1 | Intent & conversation intelligence | Intent detection; multi-step reasoning; conversation context; focused clarification | Partial: online chat and current-chat context exist; robust intent tests planned |
| 2 | Answer quality & evidence | Confidence/uncertainty labels; source-aware answers; fact consistency checks; structured answer formats | Partial: online research/citations depend on provider; consistent confidence and validation planned |
| 3 | Offline knowledge library | 50,000 genuine unique topics; A–Z browsing; topic relationships; verified incremental packs | Partial: A–Z JSON shards and build pipeline exist; 50K unique verified records not yet confirmed |
| 4 | Offline language understanding | Synonym matching; sentence intent matching; offline definitions; offline concept summaries | Partial: local topic search and offline definitions exist; full natural-language coverage planned |
| 5 | Knowledge discovery | Coverage indicators; related-topic suggestions; topic search filters; knowledge quality checks | Planned |
| 6 | Personal memory | Conversation history search; user-controlled memories; per-chat memory toggle; pinned facts | Partial: chat history and local memory-related code exist; full controls need verification |
| 7 | Project workspace | Project grouping; chat bookmarks; chat branches; project files and decisions | Partial: folders/history exist; project-level workspace and branches planned |
| 8 | Temporary chats & portability | Temporary chats; memory conflict detection; memory export; memory import | Planned; temporary-chat retention must be explicit and predictable |
| 9 | Dax Browser | Branded browser home; unified search/address field; reader mode; page summariser | Partial: Orsay browser shell exists; browsing/search integration needs verification |
| 10 | Research engine | Multi-source research; source comparison; citations; research notes | Partial: online research and citations depend on configured provider |
| 11 | Browser organisation | Tab groups; bookmark folders; download manager; safe page navigation | Planned / browser-platform dependent |
| 12 | Smart files & documents | Local file search; document summariser; document Q&A; screenshot reader | Partial: file/editor and screenshot-related tools exist; end-to-end file workflows need tests |
| 13 | Notes & planning | Smart notes; note tags/folders; task manager; reminders | Partial: notes/tasks/reminders require verification and persistence checks |
| 14 | File operations & dashboard | File conversion; project dashboard; automatic note organisation; file activity overview | Partial: converter/tool modules exist; dashboard integration and format coverage planned |
| 15 | Personal tutor | Tutor mode; step-by-step maths help; quiz generator; flashcards | Partial: tutor and offline study modules exist; validate answers and learning flows |
| 16 | Learning progress | Spaced revision; reading practice; language learning; study progress tracking | Partial: language teacher and offline study modules exist; progress tracking planned |
| 17 | Creative & coding studio | Writing assistant; story planner; code assistant; code review | Partial: AI Studio/code-related modules exist; test real outputs and safe execution boundaries |
| 18 | Visual creation & data | Diagram maker; bar/line/pie chart builder; presentation outlines; image creation interface | Partial: image creation and smart-chart work exist; chart and export paths need verification |
| 19 | Voice & audio | Speech input; read-aloud; playback controls; audio transcription/summaries | Partial: voice module exists; browser/device/provider support varies |
| 20 | Video & image understanding | Video upload/analysis; timestamped video questions; image understanding; frame/scene summaries | Partial: video upload and face/object-related modules exist; keep analysis only, no video generation |
| 21 | Accessibility & low bandwidth | Text scaling; keyboard navigation; reduced motion; low-bandwidth mode | Partial: responsive CSS exists; accessibility audit and low-bandwidth controls planned |
| 22 | Online/offline reliability | Automatic online/offline routing; clear answer-source status; reliable answer cache; cache controls | Partial: hybrid routing and local answer cache exist; improve tests and cache controls |
| 23 | Speed & diagnostics | Fast startup; lazy-loaded modules; storage manager; health diagnostics | Partial: modular scripts exist; startup, storage and diagnostics need measurement |
| 24 | Recovery & performance | Low-memory mode; crash/draft recovery; bounded retries; API health and rate-limit handling | Partial: backup/recovery and server error handling exist; test across devices |
| 25 | Privacy, security & customisation | Private-by-default controls; app lock/session/permission controls; backup/restore and safe links; theme, layout and feedback settings | Partial: theme creator, bubble customisation and auto-backup code exist; app lock and complete privacy controls planned |

## Customisation already present in this branch

The current app includes code for:
- User and Dax chat bubble colours and text colours.
- User bubble roundness, width and spacing.
- Main background, panel, secondary panel, text, accent and border colours.
- Optional background image URL and dim level.
- Interface corner roundness and font choice.
- Apply/reset actions and local persistence.

These controls are **implemented in code but not live-device verified**. Background images are configured by URL; image upload is not currently part of this control.

## Priority order for implementation and repair

1. **First: build and runtime correctness.** Check script loading, event handlers, API configuration, mobile layout, and browser console/server errors.
2. **Second: core chat correctness.** Ensure ordinary sentences are not misrouted to encyclopedia definitions; preserve one relevant answer per user request; test online and offline paths separately.
3. **Third: offline data integrity.** Count unique normalized titles from the actual generated data, reject duplicates and placeholder variants, and report the verified total. Do not claim 50,000 until the data passes this check.
4. **Fourth: existing controls.** Test chat bubble and theme customisation, including reset, reload persistence, contrast, and narrow screens.
5. **Fifth: package-by-package delivery.** Implement one package at a time, with loading, empty, error, offline, and success states plus tests.

## Acceptance checklist

A package is complete only when:
- Its controls are connected to working logic and real data/services.
- Online/offline behaviour is explicit and accurate.
- Loading, empty, and error states work.
- Data is validated and duplicate counts are not inflated.
- It has automated or repeatable checks and a manual mobile/desktop test.
- No secret keys are exposed in client files or diagnostics.
- Documentation states what is implemented, what is partial, and what remains planned.

## Known limits

This consolidation does not itself implement all 100 capabilities. Some features require external services, browser permissions, persistent backend storage, or device support. Keep unsupported capabilities clearly labelled rather than presenting placeholders as working tools.

# Brief — Every owner ask on the owner board

Task: orchestrator thread (no app-tasks.json row) · Lap: temp_job_owner-board · Harness: v0.44.0

## Problem
Owner asks are split: tests go to the test board, but decisions, protected-file consent and owner-only jobs still arrive in chat, so the owner has to watch two places.

## Success check
Where artifacts exist, no rule or skill sends a decision, a job or test steps to chat; each is a card on one board, and a turn that owes the owner anything ends with `Open: X decisions, Y tests · <board url>`. Without artifacts, the question tool and chat stay.

## Owner test
app — on the published board, answer the example decision card and the example test card; on the agent's next turn both close and it reports `Open: 0 decisions, 0 tests`.

## In scope
- Decision cards (Stop 1, true ties, stop-list items, protected-file consent, lessons gate) and job cards (numbered steps, Done) on the board.
- Page: Decisions / Tests tabs with open-count badges, tests folded, recommended option first and marked, note fields, drafts and tab kept on the device, new-card notice, closed cards hidden, Markdown export of open tests, phone width.
- Answer loop: entries read at the start of every turn; cards updated in place, closed as moot, failed tests become a fix round or a backlog task.
- Open line ending; threads send asks to the orchestrator.
- Rule `agent-behavior` § How to ask, § Turn ending, § Handing an action, § Protected Files 2; skills loop-verdict, loop-refine (asking, ready-check), loop-backlog (+ onboarding), loop-orchestrate, loop-ship, loop-check, meta-learn-lessons, spec-check-layer, router loop-map.

## Out of scope
- Will NOT touch: `src/config/app-tasks.json` (orchestrator owns it).
- Will NOT do: a fallback board for Cursor or a terminal; those keep the question tool and chat.

## Edges
| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| loop-verdict board references | test board: PR and question cards, doorbell, `handled` | `owner-board.md`, `owner-board-page.md` | ride — extend cards and page |
| agent-behavior rule | question tool + chat jobs | § How to ask / Turn ending / Handing / Protected Files | ride — rewrite, shorter |
| loop skills listed above | ask with the question tool or in chat | their ask lines | ride — point to the board |

## Foundation signals
- Absorbed: none

## Size
M — one concept (where owner asks live) across one rule, nine skills and the board page; no app code.

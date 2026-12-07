# Left No Crumbs

Hyperlocal two-sided food-rescue marketplace PWA for Pakistan (React + Express + MongoDB + Socket.io).

## Where things live

| Folder | Role | What it holds |
|---|---|---|
| `docs/` | Factory (specs) | PRD, TRD, backend blueprint, database schema, and `PROGRESS.md` |
| `frontendpanels/` | Factory (UI ref) | Read-only design system and 19 HTML/Tailwind panel prototypes |
| `server/` | Product (backend) | Express + Mongoose + Socket.io API (see [server/CONTEXT.md](server/CONTEXT.md)) |
| `client/` | Product (frontend) | React + Vite + Tailwind PWA converted from panels (see [client/CONTEXT.md](client/CONTEXT.md)) |
| `_tools/` | Workspace tools | `links.py` to verify all internal markdown links and contract inputs |

## Route by task

| If you need to | Go to | Then |
|---|---|---|
| See what is done / next | [docs/PROGRESS.md](docs/PROGRESS.md) | Pick the next `[ ]` task in order |
| Build or edit backend | [server/CONTEXT.md](server/CONTEXT.md) | Follow its Inputs, Process, and Check |
| Convert a panel / build UI | [client/CONTEXT.md](client/CONTEXT.md) | Load 1 panel at a time; follow Check |
| Look up product or tech specs | [docs/CONTEXT.md](docs/CONTEXT.md) | Read only the needed spec file |
| Browse UI prototype references | [frontendpanels/CONTEXT.md](frontendpanels/CONTEXT.md) | Never edit `frontendpanels/` |
| Validate workspace links | `python _tools/links.py` | Fix any broken relative path |

## Rules

1. Load only the active `CONTEXT.md` and its listed inputs—never load all 19 `frontendpanels/*/code.html` files at once.
2. One home per fact: link to `docs/`, never duplicate schemas or rules.
3. Update [docs/PROGRESS.md](docs/PROGRESS.md) (`[ ]` -> `[x]`) after each verified task.

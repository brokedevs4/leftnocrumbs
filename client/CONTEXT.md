# client - React + Vite + Tailwind PWA

One job: convert the 19 HTML prototypes in `../frontendpanels/` into a working React PWA wired to `../server/`.

## Inputs
- Working (current state): `../docs/PROGRESS.md`
- Working (1 panel at a time): `../frontendpanels/left_no_crumbs_<panel>/code.html`
- Reference (tokens & layout): `../frontendpanels/left_no_crumbs_design_system.md`
- Reference (routes & panel map): `../docs/TRD.md`

Do NOT load: multiple `../frontendpanels/*/code.html` files at once, or `../server/` controller internals.

## Process
1. Read `../docs/PROGRESS.md` and pick the next `[ ]` task in Phases 3–6.
2. For panel conversions, read only the single target `code.html` and map its UI to React (`useState`, `useEffect`, React Router) using the shared components and contexts.
3. Wire API calls and Socket.io listeners to the endpoints defined in `../docs/TRD.md`.
4. Mark the completed task `[x]` in `../docs/PROGRESS.md`.

## Outputs
- React app in `src/` (`pages/`, `components/`, `context/`, `api/`) and PWA assets in `public/`.

## Check
Run `npm run build` in `client/` with zero errors and verify the converted route renders with design-system tokens and live backend data.

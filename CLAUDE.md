# CLAUDE.md

@.claude/Instructions/UserRequests.md

## Claude Notes

<!-- For humans: Claude records project knowledge below (the rule is in UserRequests.md §4). Keep only what Claude cannot infer from the code. Run /fill-claude-notes to draft it. HTML comments are stripped before Claude reads this file, so they cost no tokens. -->

### Commands

- Install / dev server: `npm install`, `npm run dev`
- All tests: `npm test` (Vitest). One file: `npx vitest run src/domain/memoContent.test.ts`
- Type-check + build: `npm run build` (`vue-tsc -b && vite build`). Run both `npm test` and `npm run build` before committing; CI runs them before deploying.

### Conventions

@AGENTS.md

- Commit directly to `main`, one commit per meaningful feature or change (Conventional Commits), and always credit `Co-Authored-By: Aotumuri <177696764+Aotumuri@users.noreply.github.com>`.
- README exists in English and Japanese (`README.md`, `README.ja.md`); update both together.

### Gotchas

- Every push to `main` deploys to GitHub Pages (`.github/workflows`), so a broken `main` breaks the live site.
- The Pages base path (`/<repo>/`) is set in `vite.config.ts` only when `GITHUB_ACTIONS=true`; local builds use `/`, so use relative or `import.meta.env.BASE_URL` paths for assets.
- Database tests use `fake-indexeddb`; no browser is needed for `npm test`.

# Implementation notes

This archive implements the complete file-level material present in the supplied prompt for Branch 1: `infra/backend-foundation`.

The prompt describes Branches 2–5 at architecture and endpoint level only; it explicitly defers their implementation until Branch 1 has been reviewed and approved. Their feature modules, models, migrations, and endpoints are therefore not fabricated in this archive.

The prompt refers to an external Backend Engineering Standard and says `scripts/check-i18n.mjs` should be copied from Appendix B.5, but that appendix was not included in the supplied material. The script here is a local structural parity check for the provided English and Persian JSON dictionaries, not a verbatim copy of that appendix.

## Verification

- The provided JSON files parse successfully.
- `node scripts/check-i18n.mjs` passes.
- `node --check scripts/check-i18n.mjs` passes.
- Full dependency installation, TypeScript compilation, Jest suites, and Nest build were not run: this environment has Node 22 while the project requires Node 24, and dependency installation did not complete.

Use Node 24, then run:

```bash
npm install
npm run check
npm run typecheck
npm test
npm run build
```

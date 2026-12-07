# Release Checklist — Phase 5

**Decision: NO-GO.** Do not release production while the production dependency audit reports unresolved high/moderate Angular vulnerabilities. A major Angular migration requires explicit approval.

## Security and dependencies

- [x] Run full production dependency audit and capture package/advisory details in `SECURITY-REVIEW.md`.
- [x] Check same-major Angular patch availability; no Angular 19 patch above `19.2.25` was published at review time.
- [x] Avoid force-fix and keep Angular major versions unchanged.
- [ ] Resolve all production advisories through a verified vendor patch or an approved, staged Angular major migration.
- [ ] Re-run `npm audit --omit=dev`; release gate must exit successfully without suppressions.
- [ ] Review the final lockfile and dependency changes; verify framework, CLI, compiler, CDK, TypeScript, and chart-wrapper compatibility.

## Runtime and build validation

- [x] Standardize local and CI declarations on Node 22 using `.nvmrc`, `package.json` engines, and `.github/workflows/ci.yml`.
- [x] Run all release commands using Node `v22.23.5`; the machine's preinstalled default remains Node `v26.13.1`.
- [ ] Confirm CI on Node 22 completes unit tests, Playwright, production build, and security audit.
- [x] Unit suite on current environment: **21 passed** (`npm test -- --watch=false --browsers=ChromeHeadless`).
- [x] Full Playwright E2E suite after Phase 5 code changes: **4 passed** (`npm run e2e`).
- [x] Production build after Phase 5 code changes: **passed**, 249.06 kB initial bundle (72.59 kB estimated transfer).

## Application security and accessibility

- [x] Mitigate CSV formula injection for user-controlled scenario names; regression test covers formula-leading data.
- [x] Reject fractional domain values that discrete controls cannot produce; test invalid values and date overflow.
- [x] Review local persistence and restore validation; retain recoverable invalid-data/storage handling.
- [ ] Add accessible textual/table data equivalents for all chart points and verify with assistive technology or an automated accessibility check.
- [ ] Recheck saved scenario CRUD, restore, comparison, and exports end-to-end.
- [ ] Confirm no critical defects or unsupported-runtime issues remain.

## Final release gate

Release only when every unchecked security, Node 22, CI, and accessibility item is closed with evidence. Current recommendation remains **NO-GO** because the audit has 7 vulnerable production package records (4 high, 3 moderate), GitHub Actions has not yet been observed running, and chart data-table/accessibility validation remains incomplete. Unit/E2E/build verification did pass locally on Node `v22.23.5`.
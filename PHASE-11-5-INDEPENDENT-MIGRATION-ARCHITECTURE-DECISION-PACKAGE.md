# Phase 11.5 — Independent Angular Migration Architecture Decision Package

**Prepared:** 2026-12-09  
**Purpose:** Request an independent migration-specialist decision; this package is not migration authorization.  
**Current release status:** **NO-GO**

## Decision requested

Determine whether the proposed sequence `Angular 19 → 20 → 21 → 22` is defensible when Angular 20 is restricted to a temporary migration-only checkpoint, or whether the project must wait for another officially documented route. The evidence below distinguishes published Angular policy from technical inference; no migration has been run.

## Current situation

- **Repository baseline:** npm-based browser-only Angular 19 application. The lockfile resolves framework/compiler packages to `19.2.25`, CLI/build to `19.2.27`, CDK to `19.2.19`, TypeScript to `5.7.3`, RxJS to `7.8.2`, and Zone.js to `0.15.1`. CI pins Node `22.23.5` and npm `10.9.9`; `.nvmrc` and the package engine declaration allow Node 22 versions below the Angular 22 minimum.
- **Application shape:** standalone components, Signals/computed state, lazy routing, CDK, `ng2-charts`/Chart.js, Karma/Jasmine and Playwright. No Angular Material dependency is declared. No broad rewrite is evidenced as necessary.
- **Security:** the Phase 11.1 fresh lockfile-backed production audit exited nonzero with **7 vulnerable direct Angular package records: 4 high, 3 moderate, 0 critical**, covering **11 advisory IDs**. Direct records include inherited Angular dependency paths; affected implementation packages are `@angular/common`, `@angular/compiler`, `@angular/core`, and `@angular/router`. Production remains **NO-GO**.
- **Historical discrepancy:** CI run `47920029787` showed the same seven-record/severity count but omitted two router advisory IDs (`GHSA-ff3f-86qr-9cv3`, `GHSA-62vg-58rm-qff7`) from its retrieved output. The cause is unverified; the omissions are not evidence of remediation.

## Unresolved architecture question: temporary Angular 20 bridge

**Published policy evidence (checked 2026-12-09):** Angular’s release guidance says an `ng update` target must be supported and a source may be at most one major behind; multi-major upgrades are done one major at a time. At the assessment date Angular 20 was unsupported (support ended 2026-11-28), Angular 21 was LTS, and Angular 22 was Active. The Update Guide provides adjacent 19→20, 20→21 and 21→22 instructions, but the reviewed official material does not define an exception for an unsupported, private migration checkpoint.

**Technical assessment:** An isolated 19→20→21→22 sequence is plausible from adjacent guide steps and dated package compatibility metadata. It has not been executed: no schematic run, target installation, peer-tree validation, test, build or audit proves this project’s graph or migration behavior. A short-lived Angular 20 state could be kept off release branches and barred from deployment by procedure, but the current CI/repository evidence does not establish technical enforcement of those controls.

**Boundary:** The sequence meets the one-major-at-a-time shape but its first target fails the currently published supported-target condition. Therefore it cannot be described as officially supported on the available evidence. The documents neither establish an explicit official prohibition of a private temporary checkpoint nor grant permission for one. Owner risk acceptance would be an exception decision, not proof of policy compliance.

## Alternative strategies

| Strategy | Evidence-based assessment | Decision status |
|---|---|---|
| Temporary Angular 20 bridge: 19→20→21→22 | Adjacent hops and dated compatibility ranges make it technically plausible; Angular 20 is unsupported, the policy exception is unaddressed, and project execution/enforcement is unverified. | **Unresolved; do not start without specialist determination and separate owner authorization.** |
| Direct 19→22 | Skips more than one major. The official update policy and selected guide warning do not support treating it as a routine `ng update` route. | **Not established; not recommended.** |
| Angular 21 intermediate: 19→21→22 | Angular 21 is supported, but 19→21 skips a major and does not resolve the first-hop constraint. | **Not established; not recommended as a compliant route.** |
| Other officially documented approach | Phases 11.1–11.4 identified no alternative supported first hop from Angular 19. | **None evidenced; specialist should identify authoritative new guidance if available.** |

Angular 22 is a **conditional destination**, not a verified migration route or approved package set. Official compatibility ranges cited in the source reports indicate Angular 22 requires TypeScript `>=6.0 <6.1` and Node `^22.22.3 || ^24.15.0 || ^26.0.0`; existing CI Node `22.23.5` meets the Node 22 floor, but local declarations do not enforce it. Dated npm metadata candidates are not pins and do not prove a complete compatible graph. If Angular 22 is approved later, revalidate exact framework/compiler/compiler-cli, CLI/build, CDK and third-party peers; align runtime declarations; and review TypeScript 6 compatibility. Keep Angular’s TypeScript constraints separate from any unrelated mobile/Expo stack.

## Questions for the independent migration specialist

1. Does Angular’s one-major-at-a-time guidance, together with the supported-target requirement, permit or rule out an unsupported Angular 20 checkpoint used only for migration? What exact official text supports that interpretation?
2. Is the sequence 19→20→21→22 defensible as a private, non-production technical process, and what must be treated as an explicit policy exception rather than compliant guidance?
3. Does the Angular Update Guide or CLI provide a documented, supported first hop from this Angular 19 baseline to a currently supported major? If not, what authoritative escalation or wait-for-support decision is appropriate?
4. Do dated package peers and the stated Node/TypeScript ranges establish only theoretical compatibility, or is there a specific, independently supportable package-selection and schematic sequence? Identify what must be rechecked at execution time.
5. If a temporary bridge is considered, are branch/worktree isolation, no merge/tag/release/deployment, short dwell time, full checkpoint rollback, and per-hop test/build/audit gates sufficient—and can this repository’s present CI and GitHub policy actually enforce them?
6. What evidence is required before claiming that all applicable advisory thresholds are covered, given the unexplained two-router-advisory discrepancy between the fresh audit and CI run `47920029787`?
7. Should Angular 22 remain the conditional destination, or should the target be reconsidered based on current support lifetime, package compatibility, and the lack of a verified route?

## Security and release decision boundary

The advisory thresholds recorded in Phases 11.1–11.4 indicate candidate coverage by selected Angular 20/21/22 package lines; they are not proof of a clean audit. `GHSA-jfgx-762w-99vr` does not list Angular 22 as affected; no Angular 22 fix threshold should be invented. Angular 20 may retain advisories if selected below the documented thresholds and would remain unsupported even if the thresholds were met. A new lockfile and fresh unsuppressed `npm audit --omit=dev` are required to establish actual status. The prior audit excluded development dependencies and does not clear a future dependency graph.

Do not use force/legacy peer resolution, suppress findings, or treat a green functional CI job as production security approval. **Production remains NO-GO** until an approved supported route and target are established, the final lockfile-backed production audit has no disallowed findings, and the authorized release gates pass.

## Specialist response requested

Return a written decision with: (a) the policy interpretation and authoritative citations; (b) whether the temporary bridge is acceptable, unacceptable, or unresolved; (c) the recommended route or exact blocker to resolve; (d) required safeguards and evidence; and (e) remaining owner decisions. Do not treat this request as authorization to change dependencies, code, CI, Git history, or GitHub settings.

## Source record

Consolidated from `PHASE-11-1-ANGULAR-SECURITY-REASSESSMENT.md`, `PHASE-11-2-REVISED-ANGULAR-MIGRATION-STRATEGY.md`, `PHASE-11-3-MIGRATION-STRATEGY-VALIDATION-REPORT.md`, and `PHASE-11-4-TEMPORARY-MIGRATION-BRIDGE-ASSESSMENT.md`. Those assessments cite Angular’s official release, versions, update, and Update Guide material and package/advisory metadata checked on 2026-12-09. Package candidates and advisory thresholds remain dated evidence; consult the cited source reports for their detailed matrices and references.

**No source, dependency, package manifest, lockfile, CI workflow, Git history, or GitHub setting was modified. No migration, install, test, build, or audit was performed for this decision package.**
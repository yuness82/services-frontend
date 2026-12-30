# FRONTEND-NAV-20261206

Status: VERIFYING (code checks pass; live authenticated acceptance BLOCKED). Owner explicitly requested frontend repair, especially menus.
Baseline frontend b14e8c9; backend 909a681. Existing untracked screenshots and backend env/main/certificate/report changes are preserved.

Acceptance scope within existing Angular/PrimeNG/ALMAS infrastructure:
- NAV-01: Central menus only; existing auth, timeout, malformed-response and logout protection retained. Explicit refresh must bypass a successful/empty cache and must not keep stale permissions after a failure.
- NAV-02: Persian search retains ancestors and does not mutate authorization data; active nested route opens its ancestors after navigation/refresh.
- NAV-03: Resource selection resolves arbitrarily nested returned menu links, longest matching path, no stale selection after logout or route change.
- NAV-04: Mobile/overlay toggles reflect actual visibility, close on navigation/Escape and release scroll locks on teardown.
- NAV-05: Production build, artifact checks and focused browser tests pass; live authenticated acceptance must be separately recorded, never inferred from fixtures.

No architecture replacement, dependency upgrade, IAM administration, DB/migration or financial-rule change. Recovery: revert only this task's file changes; never reset unrelated work. Root checkpoint documents are outside both Git repositories. No new migration; historical migration state unchanged.

Initial findings: menu cache lacked an explicit refresh path; selected-resource lookup was two levels deep and truncated current paths; overlay toggling mixed desktop and mobile state. Apparent Persian corruption in terminal output was disproved by UTF-8 inspection; source strings are intact.

## Final evidence

- 71 foundation/navigation/dashboard/browser tests PASS in installed Edge 158 using Karma's Chromium launcher. Includes rendered PrimeNG navigation, request timeout/retry, empty-cache refresh, stale-grant clearing, Persian search, deep resource lookup, canonical editor paths, mobile/overlay state, Escape focus restoration, breakpoint cleanup and malformed notification-cache handling.
- Full spec TypeScript compilation PASS before the final responsive-only increment; final Angular foundation compilation and production AOT build PASS after that increment.
- 12 public-artifact guard tests PASS; final production artifact scan PASS, 343 files.
- Final production build PASS; existing CommonJS/style warnings remain. `git diff --check` PASS.
- Initial ChromeHeadless failed to launch in this host. Existing Microsoft Edge successfully ran the browser suite; no browser security setting changed.
- Frontend development server started on configured HTTPS localhost:4300 and compiled successfully. Current loan API localhost:3020 and ALMAS localhost:4000 refused TCP connections. In-app browser also rejected the existing frontend certificate (ERR_CERT_AUTHORITY_INVALID); no bypass or certificate change was performed.
- Real account login, returned production menu, visual desktop/mobile acceptance and navigation against the live API remain NOT_VERIFIED. This is not completion of every business screen or the full frontend mission.
- Existing backend changes and screenshot directories remain untouched. No central IAM configuration, DB connection, migration, financial write, remote push or deployment performed.

## Reproduction

Use the already installed Node 20.20.2 and Edge executable via per-process PATH/CHROME_BIN. No global installation/configuration change is required.

```text
node node_modules/@angular/cli/bin/ng.js test --watch=false --browsers=ChromeHeadless --ts-config=tsconfig.foundation-spec.json --include=src/app/foundation/**/*.spec.ts
node node_modules/@angular/cli/bin/ng.js build --configuration production
node --test scripts/check-public-artifacts.test.cjs
node scripts/check-public-artifacts.cjs dist
```

Local transient logs: `.local/nav-repair-foundation-final.log`, `.local/nav-repair-build-final.log`, `.local/nav-repair-serve.log` in the workspace root. These contain build/test output only and are outside the repositories. Next acceptance step: restore the existing backend/ALMAS runtime and use a normally trusted browser with the owner's valid session; verify refresh, search, nested navigation, back/forward and mobile drawer with real returned menus. Keep integrated status incomplete until then.
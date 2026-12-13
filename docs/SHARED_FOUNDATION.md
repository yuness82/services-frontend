# IMP-02 shared Angular foundation

Reuse existing Angular16/PrimeNG RTL AppLayout, responsive sidebar, hash location strategy and all legacy page routes/guards. No new package, banking workflow, formula or local IAM management.

## Navigation and routing

`src/app/foundation/navigation/menu-page-catalog.json` is the exact approved design-catalog snapshot from workspace `docs/deployment/MENU_PAGE_CATALOG.json`:8 menus/81 planned pages/38 sections. Stable IDs are internal product identifiers, not IAM permission codes. `loan-navigation.ts` builds the development menu from this catalog and explicitly maps13 existing page routes for compatibility. Unimplemented entries are disabled and labelled planned; no financial placeholder is presented as working. Planned `/loan/...` routes are not registered as operational pages by this task; legacy URLs stay unchanged.

In a development build, `/#/development/catalog` is a standalone responsive RTL preview with no HTTP/IAM providers or business actions. It displays the approved structure without central IAM. Existing-page links still enter the unchanged guards and may require real login; this is not an auth bypass. Regular development menus also use the catalog and do not populate PermissionService with fake assignments. Central access is unnecessary to develop new pages against this foundation.

In production builds, developmentRoutes returns no routes and developmentNavigation returns no fallback. Existing central MenuService behavior is retained; this task does not integrate or invent IAM. Menu registration, role assignment and IAM integration belong personally to the owner. Menu visibility is never backend authorization. No development switch in localStorage/query/headers grants production access.

New feature route registration must preserve catalog stable IDs, record the actual implemented route and keep unknown/unimplemented pages non-operational. Central registration export must be reconciled with the release's actual implemented routes; the design catalog alone is not a deploy-ready authorization map.

## Shared UI and HTTP conventions

- `PageFrameComponent`: standalone RTL heading/description, accessible loading/error/empty states and projected feature content. Use normal Angular text bindings; do not insert raw backend HTML. Existing pages are not mass-rewritten.
- `RequestActivityService`: reference-counted requests, starts on subscription and releases once on completion, failure or cancellation. `RequestStatusComponent` replaces the previous global ng-http-loader display with a nonblocking accessible indicator. Features can bind pending state to their own controls. No automatic retry or financial double-click policy is invented here.
- `FoundationHttpInterceptor` is outermost around the existing auth interceptor. It adds correlation only to the loan API origin/path, generates a UUID when supported, and shows one normalized error after auth processing. It never adds authorization. Original HttpErrorResponse identity/status/domain code are rethrown to callers.
- The legacy auth interceptor retains login/refresh behavior, but no longer emits duplicate400 toasts; final refresh failure preserves HttpErrorResponse instead of throwing only its body. Existing retry/renewal semantics are not reengineered here.
- `apiErrorMessages` accepts new `errors` and old string/array/JSON `message` bodies, retains field paths, offers Persian explanations for technical errors, masks500 details and displays only validated tracking IDs. Network/5xx messages describe an uncertain outcome rather than claiming rollback. Request IDs are not operation-status IDs and cannot be used to retry financial work automatically.

Dependencies: `foundation/http` may use ToastService and environment; `foundation/ui` uses reusable components/state; `foundation/navigation` uses catalog and Router, never IAM role management or feature services. Existing page modules depend on shared facilities; shared infrastructure must not import domain page modules. The preview is composition, not a business workflow.

## Commands and evidence

```text
node node_modules/@angular/cli/bin/ng.js test --watch=false --browsers=ChromeHeadless --ts-config=tsconfig.foundation-spec.json --include=src/app/foundation/**/*.spec.ts --include=src/app/pages/loan-*/**/*.spec.ts --include=src/app/pages/formula-evaluator/**/*.spec.ts --include=src/app/pages/installment-suspensions/**/*.spec.ts --include=src/app/components/persian-date-picker/**/*.spec.ts
node --max-old-space-size=4048 node_modules/@angular/cli/bin/ng.js build --configuration production --output-hashing=all --aot --base-href=/
node scripts/check-public-artifacts.cjs dist
node --test scripts/check-public-artifacts.test.cjs
node node_modules/typescript/bin/tsc --project tsconfig.spec.json --noEmit
```

44 selected Chrome tests passed (15 new shared +29 existing);12 security tests passed. Initial sandbox Chrome launch failed on GPU/access; the authorized outside-sandbox run passed. Full-spec TypeScript compile still fails on preexisting `base-item.component.spec.ts` importing nonexistent `AllInfoComponent` (TS2305); not silently fixed outside scope. Build/artifact final evidence is in root `docs/audit/IMP02_VERIFICATION.md`. No full frontend/financial E2E or real IAM integration is claimed.

Recovery: review task files only; preserve legacy guards/routes, T01 artifact exclusions and ignored development TLS files. No schema rollback, central role changes, deployment or key rotation performed. Do not enable the development catalog as a production access fallback.

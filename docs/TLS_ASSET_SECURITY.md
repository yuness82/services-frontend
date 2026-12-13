# T01: Public artifacts and TLS credentials

## Cause and correction

Angular previously copied all of `src/assets`, including the tracked development
`src/assets/crt/ssl.key`. The production output contained identical private-key
bytes. `ssl/ssl.key` is the same key and Docker previously embedded it in its image.
This establishes artifact exposure, not which versions were deployed or accessed.

Development `ssl.key` and `ssl.crt` now live in ignored `.local/tls/` outside every
Angular asset input. The old deployment key is preserved locally in ignored
`.local/deployment-tls/ssl.key`; the existing public certificate `ssl/ssl.crt` is
retained. No certificate was revoked or rotated and no Git history was rewritten.
Working-tree deletions remove both tracked private-key paths in the next reviewed
commit; until committed, the Git index and old commits still contain them.

Build and Karma asset patterns exclude the old `crt/` directory and credential
extensions/names. The explicit `assets/stimulsoft/license.key` copy preserves the
existing report viewers' client license. This is a filename-only exception: the
artifact guard still rejects private-key content at that path. Do not add other
exceptions without reviewing their usage and whether they belong in a browser.

## Local HTTPS

`ng serve` keeps SSL enabled and reads `.local/tls/ssl.key` and `ssl.crt`.
The existing pair was relocated without alteration. A fresh checkout must obtain
a locally approved development certificate/key pair and put them at those paths;
never download them from a public artifact or copy them into `src/assets`.
Keep private-key filesystem access limited to the developer/service account.
Do not use this historically exposed pair for any new trusted environment.

## Build and security gate

```text
npm run test:security
npm run build
npm run check:artifacts
```

Both `build` and the historically named `deploy` script perform a production build
followed by `scripts/check-public-artifacts.cjs dist`. The latter does not deploy
anything. No new dependencies were added. A direct Angular CLI build bypasses npm
scripts: CI must explicitly run the artifact guard on the exact directory it will
publish, after all postprocessing and before upload/image publication.

The guard fails on missing/empty/unreadable output, linked entries, known credential
filenames, PEM/SSH private-key markers (including renamed files and UTF16), selected
JSON/environment secrets and opaque archives. Gzip/Brotli files are inspected after
decompression. It logs paths/reasons only. This is a targeted guard, not a guarantee
to identify every possible proprietary/encoded credential format. Non-public
archives require independent inspection; don't bypass a failing check.

## Deployment change (required before publishing a new container)

Docker excludes local and historical TLS files from its context; its final image
no longer copies a TLS certificate/key. Nginx now requires runtime files:

```text
/run/secrets/loan-tls/ssl.crt
/run/secrets/loan-tls/ssl.key
```

Mount a newly issued, approved production certificate/key pair read-only from your
deployment secret store. These files must be outside `/usr/share/nginx/html`.
Nginx will fail to start without them; never fall back to an embedded development
key. Review the existing `node_modules.zip` dependency input separately: its contents
must not carry credentials. This task does not replace the dependency packaging.

Publish only the checked `dist` directory, not the repository/worktree or `.local`.
Replace the old deployed directory atomically (do not merely overlay files, which
can leave `assets/crt/ssl.key` behind). Remove obsolete artifacts/images under the
operator's approved retention policy, invalidate affected CDN/cache copies, and
verify the former key URL no longer returns private material. A SPA fallback may
return HTML with HTTP 200; status alone is not evidence of a key leak or its absence.

## Rotation and residual risk

Treat the shared historical key as compromised: it was tracked, copied to public
artifacts, and included in the container build. Any environment trusting this key
needs replacement and appropriate certificate revocation/reissuance coordinated
with operations. First identify its actual deployments, trust and consumers.
Local development should also move to a fresh per-developer pair under the local
certificate policy. Rotation, revocation, redeployment, CDN cleanup and history
rewriting have NOT been performed. Removing the latest artifact cannot undo prior
exposure; old Git commits, clones, images and caches remain possible copies.

See the root project `docs/audit/T01_VERIFICATION.md` for actual executed results
and environment limitations; configuration tests do not prove a deployed container.

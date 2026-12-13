'use strict';

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

// A browser-consumed reporting license, not a TLS/SSH credential. The exemption
// applies to its filename only; private-key content checks still always run.
const publicLicense = 'assets/stimulsoft/license.key';
function sensitiveName(relative) {
  const name = relative.replaceAll('\\', '/').toLowerCase();
  if (name === publicLicense) return false;
  return /\.(?:key|pem|p12|pfx|jks|keystore)(?:\.|$)/i.test(name)
    || /(?:^|\/)(?:\.env(?:\..*)?|\.npmrc|\.netrc|\.git|\.ssh|\.aws|id_rsa(?:\..*)?|id_ed25519(?:\..*)?|id_ecdsa(?:\..*)?|id_dsa(?:\..*)?)(?:\/|$)/i.test(name)
    || /(?:^|\/)(?:credentials?|secrets?|service[-_]?account)(?:[-_.].*)?\.json$/i.test(name);
}

function containsPrivateMaterial(bytes) {
  const patterns = [
    /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/i,
    /PuTTY-User-Key-File-\d:/,
    /["'](?:private_key|privateKey|client_secret|aws_secret_access_key)["']\s*:\s*["'][^"']+/i,
    /(?:^|\n)\s*(?:AWS_SECRET_ACCESS_KEY|CLIENT_SECRET|PRIVATE_KEY)\s*=\s*\S+/i,
  ];
  return [bytes.toString('utf8'), bytes.toString('utf16le')]
    .some(text => patterns.some(pattern => pattern.test(text)));
}

function scanArtifacts(directory) {
  const root = path.resolve(directory);
  if (!fs.existsSync(root) || !fs.lstatSync(root).isDirectory() || fs.lstatSync(root).isSymbolicLink()) {
    throw new Error('Artifact directory is missing, invalid or linked');
  }
  let files = 0;
  const violations = [];
  function visit(folder) {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, entry.name);
      const relative = path.relative(root, full).replaceAll('\\', '/');
      if (entry.isSymbolicLink()) {
        violations.push({ file: relative, reason: 'Linked artifacts are forbidden' });
        continue;
      }
      if (entry.isDirectory()) { visit(full); continue; }
      if (!entry.isFile()) throw new Error('Unsupported artifact entry');
      files++;
      let bytes = fs.readFileSync(full);
      let name = relative;
      if (/\.(?:gz|br)$/i.test(name)) {
        bytes = /\.gz$/i.test(name)
          ? zlib.gunzipSync(bytes, { maxOutputLength: 128 * 1024 * 1024 })
          : zlib.brotliDecompressSync(bytes, { maxOutputLength: 128 * 1024 * 1024 });
        name = name.replace(/\.(?:gz|br)$/i, '');
      }
      let reason;
      if (sensitiveName(name)) reason = 'Sensitive credential filename';
      else if (containsPrivateMaterial(bytes)) reason = 'Private credential content';
      else if (/\.(?:zip|tar|tgz|7z|rar)$/i.test(name)) reason = 'Archive requires separate inspection before publication';
      if (reason) violations.push({ file: relative, reason });
    }
  }
  visit(root);
  if (!files) throw new Error('Artifact directory is empty');
  return { files, violations };
}

if (require.main === module) {
  try {
    const result = scanArtifacts(process.argv[2] || 'dist');
    if (result.violations.length) {
      // Never log bytes, snippets, parse errors or credential values.
      console.error('Public artifact security check FAILED');
      for (const item of result.violations) console.error(`${JSON.stringify(item.file)}: ${item.reason}`);
      process.exitCode = 1;
    } else console.log(`Public artifact security check PASS (${result.files} files)`);
  } catch {
    console.error('Public artifact security check FAILED: missing, unreadable or unsupported artifacts');
    process.exitCode = 1;
  }
}
module.exports = { scanArtifacts };

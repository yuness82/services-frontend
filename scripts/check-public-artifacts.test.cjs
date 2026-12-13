'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawnSync } = require('node:child_process');
const { scanArtifacts } = require('./check-public-artifacts.cjs');
const fakeKey = '-----BEGIN PRIVATE KEY-----\nFAKE_TEST_VALUE_NOT_A_KEY\n-----END PRIVATE KEY-----';
function fixture(t, files) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'loan-artifact-test-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  for (const [name, bytes] of Object.entries(files)) {
    const full = path.join(directory, name);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, bytes);
  }
  return directory;
}
test('normal assets and the required public client license pass', t => {
  assert.deepEqual(scanArtifacts(fixture(t, { 'index.html':'<html></html>', 'assets/a.svg':'<svg/>',
    'assets/stimulsoft/license.key':'FAKE_PUBLIC_REPORT_LICENSE', 'assets/public.crt':'-----BEGIN CERTIFICATE-----' })).violations, []);
});
test('renamed and embedded PEM variants are rejected by content', t => {
  for (const type of ['PRIVATE KEY','RSA PRIVATE KEY','EC PRIVATE KEY','ENCRYPTED PRIVATE KEY','OPENSSH PRIVATE KEY']) {
    const directory = fixture(t, { 'assets/innocent.txt':`prefix -----BEGIN ${type}----- fake` });
    assert.equal(scanArtifacts(directory).violations.length, 1);
  }
});
test('public license filename cannot bypass private content detection', t => {
  assert.equal(scanArtifacts(fixture(t, {'assets/stimulsoft/license.key':fakeKey})).violations.length,1);
});
test('known secret filenames, backup suffixes, and binary key containers fail', t => {
  const names=['assets/server.key.bak','assets/SERVER.PFX','assets/client.p12','assets/store.jks',
    'assets/.env.production','assets/.npmrc','assets/.aws/credentials','assets/id_ed25519',
    'assets/service-account-prod.json','assets/credentials.json','assets/another/license.key'];
  const directory=fixture(t,Object.fromEntries(names.map(name=>[name,Buffer.from([0,1,2])])));
  assert.equal(scanArtifacts(directory).violations.length,names.length);
});
test('JSON credentials under arbitrary filenames fail', t => {
  assert.equal(scanArtifacts(fixture(t,{'assets/config.txt':'{"client_secret":"FAKE_SECRET"}'})).violations.length,1);
});
test('UTF16 private material fails', t => {
  assert.equal(scanArtifacts(fixture(t,{'assets/config.txt':Buffer.from(fakeKey,'utf16le')})).violations.length,1);
});
test('precompressed artifacts are checked after decompression', t => {
  assert.equal(scanArtifacts(fixture(t,{'assets/a.txt.gz':zlib.gzipSync(fakeKey),
    'assets/b.txt.br':zlib.brotliCompressSync(Buffer.from(fakeKey))})).violations.length,2);
});
test('opaque archives fail closed', t => {
  assert.equal(scanArtifacts(fixture(t,{'assets/package.zip':'fake'})).violations.length,1);
});
test('missing and empty artifact folders cannot pass', t => {
  const empty=fixture(t,{});
  assert.throws(()=>scanArtifacts(empty));
  assert.throws(()=>scanArtifacts(path.join(empty,'absent')));
});
test('CLI exits nonzero without printing credential content', t => {
  const directory=fixture(t,{'assets/innocent.txt':fakeKey});
  const result=spawnSync(process.execPath,[path.join(__dirname,'check-public-artifacts.cjs'),directory],{encoding:'utf8'});
  assert.equal(result.status,1);
  assert.ok(!`${result.stdout}${result.stderr}`.includes('FAKE_TEST_VALUE'));
});
test('build, deploy and Angular development/test assets retain the security gate', () => {
  const root=path.join(__dirname,'..');
  const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json')));
  for(const command of ['build','deploy']) assert.match(pkg.scripts[command],/&& node scripts\/check-public-artifacts\.cjs dist$/);
  const targets=JSON.parse(fs.readFileSync(path.join(root,'angular.json'))).projects['sakai-ng'].architect;
  assert.equal(targets.serve.options.ssl,true);
  assert.equal(targets.serve.options.sslKey,'.local/tls/ssl.key');
  assert.equal(targets.serve.options.sslCert,'.local/tls/ssl.crt');
  for(const target of ['build','test']) {
    const pattern=targets[target].options.assets.find(asset=>asset.input==='src/assets');
    assert.ok(pattern.ignore.includes('crt/**'));
    assert.ok(pattern.ignore.includes('**/*.key'));
  }
});
test('container configuration uses runtime TLS and excludes local credentials', () => {
  const root=path.join(__dirname,'..');
  const docker=fs.readFileSync(path.join(root,'Dockerfile'),'utf8');
  assert.ok(!docker.split('\n').some(line=>/^COPY\s/i.test(line)&&/ssl\.(key|crt)/i.test(line)));
  assert.match(docker,/RUN npm run deploy/);
  const ignore=fs.readFileSync(path.join(root,'.dockerignore'),'utf8').split(/\r?\n/);
  for(const pattern of ['.local','src/assets/crt','**/*.key','ssl/*.crt']) assert.ok(ignore.includes(pattern));
  const nginx=fs.readFileSync(path.join(root,'ssl/ssl.conf'),'utf8');
  assert.match(nginx,/ssl_certificate_key \/run\/secrets\/loan-tls\/ssl.key;/);
});

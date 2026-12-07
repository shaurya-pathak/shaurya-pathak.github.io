import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { generateKeys, fingerprint, encryptPost, decryptPost, parsePost, parsePublicKey, parseLockedKey } from '../app/lib/private-posts.ts';

const password = 'test-only passphrase; never use for real keys';
const message = { title: 'Private test title 🔐', body: '<script>alert("not HTML")</script>\nUnicode: ♟ 日本語.\nSecond line.' };
const keys = await generateKeys(password);
const post = await encryptPost(keys.publicKey, message);
function flip(value) { const bytes = Buffer.from(value, 'base64'); bytes[0] ^= 1; return bytes.toString('base64'); }

test('encrypted key and message round trip, preserving Unicode and plain text', async () => {
  assert.deepEqual(await decryptPost(post, keys.privateKey, password), message);
  const serialized = JSON.stringify(post);
  assert.ok(!serialized.includes(message.title));
  assert.ok(!serialized.includes(message.body));
  assert.ok(!JSON.stringify(keys.privateKey).includes(password));
  assert.equal(post.recipient, await fingerprint(keys.publicKey));
});
test('fresh encryption changes IDs, encapsulation, nonces, and ciphertext', async () => {
  const second = await encryptPost(keys.publicKey, message);
  for (const field of ['id', 'kemCiphertext', 'salt', 'iv', 'ciphertext']) assert.notEqual(post[field], second[field]);
});
test('wrong password and wrong recipient fail closed', async () => {
  await assert.rejects(decryptPost(post, keys.privateKey, 'wrong password'), /Could not unlock/);
  const other = await generateKeys(password);
  await assert.rejects(decryptPost(post, other.privateKey, password), /different key/);
});
test('changes to ciphertext, encapsulation, nonce, salt, ID, or date fail authentication', async () => {
  for (const field of ['ciphertext', 'kemCiphertext', 'iv', 'salt']) {
    await assert.rejects(decryptPost({ ...post, [field]: flip(post[field]) }, keys.privateKey, password), /Could not unlock/);
  }
  await assert.rejects(decryptPost({ ...post, id: crypto.randomUUID() }, keys.privateKey, password), /Could not unlock/);
  await assert.rejects(decryptPost({ ...post, createdAt: '2026-01-01T00:00:00.000Z' }, keys.privateKey, password), /Could not unlock/);
});
test('modified private-key header and ciphertext cannot unlock', async () => {
  await assert.rejects(decryptPost(post, { ...keys.privateKey, salt: flip(keys.privateKey.salt) }, password), /Could not unlock/);
  await assert.rejects(decryptPost(post, { ...keys.privateKey, ciphertext: flip(keys.privateKey.ciphertext) }, password), /Could not unlock/);
});
test('strict format validation rejects plaintext, keys, extra fields, versions, malformed base64 and size abuse', () => {
  assert.throws(() => parsePost(message));
  assert.throws(() => parsePost(keys.privateKey));
  assert.throws(() => parsePost({ ...post, title: message.title }));
  assert.throws(() => parsePost({ ...post, version: 2 }));
  assert.throws(() => parsePost({ ...post, suite: 'AES-only' }));
  assert.throws(() => parsePost({ ...post, ciphertext: '!invalid!' }));
  assert.throws(() => parsePost({ ...post, ciphertext: Buffer.alloc(65_553).toString('base64') }));
  assert.throws(() => parsePost({ ...post, id: '../escape' }));
  assert.throws(() => parsePost({ ...post, createdAt: '2026-02-30T00:00:00.000Z' }));
  assert.throws(() => parsePublicKey(keys.privateKey));
  assert.throws(() => parseLockedKey({ ...keys.privateKey, iterations: 1 }));
});
test('empty messages, oversized messages and weak key passwords are refused', async () => {
  await assert.rejects(generateKeys('short'), /at least 16/);
  await assert.rejects(encryptPost(keys.publicKey, { title: 'Test', body: ' ' }), /title and message/);
  await assert.rejects(encryptPost(keys.publicKey, { title: 'Test', body: '🧪'.repeat(20000) }), /64 KiB/);
});
test('publishing CLI accepts only ciphertext and never overwrites an existing post', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'pqc-blog-test-'));
  const output = path.join(process.cwd(), 'content/private-posts', `${post.id}.pqc-post.json`);
  try {
    const file = path.join(directory, 'encrypted.json');
    await writeFile(file, JSON.stringify(post));
    const run = () => spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/publish-private-post.mjs', file], { encoding: 'utf8' });
    assert.equal(run().status, 0);
    assert.notEqual(run().status, 0);
    await writeFile(file, JSON.stringify({ ...post, body: 'never publish this' }));
    assert.notEqual(run().status, 0);
    await writeFile(file, JSON.stringify(keys.privateKey));
    assert.notEqual(run().status, 0);
  } finally {
    await rm(output, { force: true });
    await rm(directory, { recursive: true, force: true });
  }
});

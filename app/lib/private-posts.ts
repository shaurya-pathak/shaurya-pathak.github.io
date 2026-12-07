import { ml_kem1024 } from "@noble/post-quantum/ml-kem.js";

export const SUITE = "ML-KEM-1024/HKDF-SHA-512/AES-256-GCM";
const KEY_KDF = "PBKDF2-SHA-512";
const ITERATIONS = 600_000;
const MAX_CONTENT = 65_536;
const PUBLIC_KEY_BYTES = 1568;
const SECRET_KEY_BYTES = 3168;
const KEM_CIPHERTEXT_BYTES = 1568;
const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

type RecordValue = Record<string, unknown>;
export type PublicKeyFile = { kind: "pqc-public-key"; version: 1; suite: string; publicKey: string };
export type LockedKeyFile = {
  kind: "pqc-private-key"; version: 1; suite: string; publicKey: string;
  kdf: string; iterations: number; salt: string; iv: string; ciphertext: string;
};
export type EncryptedPost = {
  version: 1; suite: string; id: string; createdAt: string; recipient: string;
  kemCiphertext: string; salt: string; iv: string; ciphertext: string;
};
export type PostContent = { title: string; body: string };

function record(value: unknown, fields: string[]): RecordValue {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid file format.");
  const r = value as RecordValue;
  if (Object.keys(r).length !== fields.length || fields.some((key) => !Object.hasOwn(r, key))) {
    throw new Error("Unexpected or missing fields. Only encrypted post files can be published.");
  }
  return r;
}
function text(value: unknown, max = 100_000): string {
  if (typeof value !== "string" || value.length > max) throw new Error("Invalid text field.");
  return value;
}
function bytes(value: Uint8Array): ArrayBuffer { return Uint8Array.from(value).buffer; }
function base64(value: Uint8Array): string {
  let s = "";
  for (const b of value) s += String.fromCharCode(b);
  return btoa(s);
}
function unbase64(value: unknown, expected?: number): Uint8Array {
  const s = text(value);
  if (!s || s.length % 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(s)) throw new Error("Invalid encoded field.");
  const raw = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  if (base64(raw) !== s || (expected !== undefined && raw.length !== expected)) throw new Error("Invalid encoded length.");
  return raw;
}
function versionAndSuite(r: RecordValue) {
  if (r.version !== 1 || r.suite !== SUITE) throw new Error("Unsupported encryption format or version.");
}
function random(length: number) { return crypto.getRandomValues(new Uint8Array(length)); }
function json(value: unknown) { return encoder.encode(JSON.stringify(value)); }

export function parsePublicKey(value: unknown): PublicKeyFile {
  const r = record(value, ["kind", "version", "suite", "publicKey"]);
  versionAndSuite(r);
  if (r.kind !== "pqc-public-key") throw new Error("Choose a public key file, not a private key.");
  unbase64(r.publicKey, PUBLIC_KEY_BYTES);
  return r as PublicKeyFile;
}
export function parseLockedKey(value: unknown): LockedKeyFile {
  const r = record(value, ["kind", "version", "suite", "publicKey", "kdf", "iterations", "salt", "iv", "ciphertext"]);
  versionAndSuite(r);
  if (r.kind !== "pqc-private-key" || r.kdf !== KEY_KDF || r.iterations !== ITERATIONS) throw new Error("Unsupported private key file.");
  unbase64(r.publicKey, PUBLIC_KEY_BYTES);
  unbase64(r.salt, 32); unbase64(r.iv, 12);
  unbase64(r.ciphertext, SECRET_KEY_BYTES + 16);
  return r as LockedKeyFile;
}
export function parsePost(value: unknown): EncryptedPost {
  const r = record(value, ["version", "suite", "id", "createdAt", "recipient", "kemCiphertext", "salt", "iv", "ciphertext"]);
  versionAndSuite(r);
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(text(r.id, 36))) throw new Error("Invalid post ID.");
  const date = text(r.createdAt, 24);
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString() !== date) throw new Error("Invalid post date.");
  if (!/^[a-f0-9]{128}$/.test(text(r.recipient, 128))) throw new Error("Invalid recipient fingerprint.");
  unbase64(r.kemCiphertext, KEM_CIPHERTEXT_BYTES);
  unbase64(r.salt, 32); unbase64(r.iv, 12);
  const ciphertext = unbase64(r.ciphertext);
  if (ciphertext.length < 17 || ciphertext.length > MAX_CONTENT + 16) throw new Error("Post is too large or empty.");
  return r as EncryptedPost;
}
export async function fingerprint(key: PublicKeyFile): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-512", bytes(unbase64(parsePublicKey(key).publicKey)));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
function keyHeader(key: LockedKeyFile) {
  return { kind: key.kind, version: key.version, suite: key.suite, publicKey: key.publicKey, kdf: key.kdf, iterations: key.iterations, salt: key.salt, iv: key.iv };
}
async function passwordKey(password: string, salt: Uint8Array, usage: "encrypt" | "decrypt") {
  const passwordBytes = encoder.encode(password);
  try {
    const material = await crypto.subtle.importKey("raw", bytes(passwordBytes), "PBKDF2", false, ["deriveKey"]);
    return await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-512", salt: bytes(salt), iterations: ITERATIONS }, material, { name: "AES-GCM", length: 256 }, false, [usage]);
  } finally { passwordBytes.fill(0); }
}
export async function generateKeys(password: string): Promise<{ publicKey: PublicKeyFile; privateKey: LockedKeyFile }> {
  if (password.length < 16) throw new Error("Use a private-key password of at least 16 characters.");
  const pair = ml_kem1024.keygen();
  try {
    const publicKey: PublicKeyFile = { kind: "pqc-public-key", version: 1, suite: SUITE, publicKey: base64(pair.publicKey) };
    const privateKey: LockedKeyFile = { kind: "pqc-private-key", version: 1, suite: SUITE, publicKey: publicKey.publicKey, kdf: KEY_KDF, iterations: ITERATIONS, salt: base64(random(32)), iv: base64(random(12)), ciphertext: "" };
    const key = await passwordKey(password, unbase64(privateKey.salt), "encrypt");
    privateKey.ciphertext = base64(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: bytes(unbase64(privateKey.iv)), additionalData: bytes(json(keyHeader(privateKey))), tagLength: 128 }, key, bytes(pair.secretKey))));
    return { publicKey, privateKey };
  } finally { pair.secretKey.fill(0); }
}
async function unlockKey(input: LockedKeyFile, password: string): Promise<Uint8Array> {
  const file = parseLockedKey(input);
  const key = await passwordKey(password, unbase64(file.salt), "decrypt");
  const secret = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(unbase64(file.iv)), additionalData: bytes(json(keyHeader(file))), tagLength: 128 }, key, bytes(unbase64(file.ciphertext))));
  if (base64(ml_kem1024.getPublicKey(secret)) !== file.publicKey) { secret.fill(0); throw new Error("Private key does not match its public key."); }
  return secret;
}
function postHeader(post: EncryptedPost) {
  return { version: post.version, suite: post.suite, id: post.id, createdAt: post.createdAt, recipient: post.recipient, kemCiphertext: post.kemCiphertext, salt: post.salt, iv: post.iv };
}
async function contentKey(secret: Uint8Array, post: EncryptedPost, usage: "encrypt" | "decrypt") {
  const material = await crypto.subtle.importKey("raw", bytes(secret), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-512", salt: bytes(unbase64(post.salt)), info: await crypto.subtle.digest("SHA-512", bytes(json({ context: "shauryapathak.com/private-post/v1", ...postHeader(post) }))) }, material, { name: "AES-GCM", length: 256 }, false, [usage]);
}
function content(input: unknown): PostContent {
  const r = record(input, ["title", "body"]);
  const title = text(r.title, 200).trim();
  const body = text(r.body, MAX_CONTENT);
  if (!title || !body.trim()) throw new Error("Add a title and message.");
  return { title, body };
}
export async function encryptPost(recipient: PublicKeyFile, input: PostContent): Promise<EncryptedPost> {
  const publicKey = parsePublicKey(recipient);
  const message = json(content(input));
  if (message.length > MAX_CONTENT) throw new Error("Keep the title and message under 64 KiB combined.");
  const { cipherText, sharedSecret } = ml_kem1024.encapsulate(unbase64(publicKey.publicKey));
  try {
    const post: EncryptedPost = { version: 1, suite: SUITE, id: crypto.randomUUID(), createdAt: new Date().toISOString(), recipient: await fingerprint(publicKey), kemCiphertext: base64(cipherText), salt: base64(random(32)), iv: base64(random(12)), ciphertext: "" };
    const key = await contentKey(sharedSecret, post, "encrypt");
    post.ciphertext = base64(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: bytes(unbase64(post.iv)), additionalData: bytes(json(postHeader(post))), tagLength: 128 }, key, bytes(message))));
    return parsePost(post);
  } finally { sharedSecret.fill(0); message.fill(0); }
}
export async function decryptPost(input: EncryptedPost, locked: LockedKeyFile, password: string): Promise<PostContent> {
  const post = parsePost(input);
  const file = parseLockedKey(locked);
  if (await fingerprint({ kind: "pqc-public-key", version: 1, suite: SUITE, publicKey: file.publicKey }) !== post.recipient) throw new Error("This post was encrypted for a different key.");
  let secret: Uint8Array | undefined;
  let shared: Uint8Array | undefined;
  let plaintext: Uint8Array | undefined;
  try {
    secret = await unlockKey(file, password);
    shared = ml_kem1024.decapsulate(unbase64(post.kemCiphertext), secret);
    const key = await contentKey(shared, post, "decrypt");
    plaintext = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(unbase64(post.iv)), additionalData: bytes(json(postHeader(post))), tagLength: 128 }, key, bytes(unbase64(post.ciphertext))));
    return content(JSON.parse(decoder.decode(plaintext)));
  } catch {
    throw new Error("Could not unlock this post. Check the password and key, or the post may have been changed.");
  } finally { secret?.fill(0); shared?.fill(0); plaintext?.fill(0); }
}

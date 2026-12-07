# Encrypted blog posts

Only versioned ciphertext envelopes (`<uuid>.pqc-post.json`) belong here.
Do not put drafts, passwords, public-key address books, or private keys here.
The build rejects unrecognized JSON formats and unexpected fields.

## Write and publish

1. The recipient opens `/blog/keys/`, creates a key pair with a long unique
   password, and downloads both files. The protected private key and password
   remain with the recipient; the writer receives only the public key.
2. Confirm the full public-key fingerprint through a trusted, independent channel.
   Replacing a recipient's public key would let someone receive future posts.
3. Open `/blog/compose/`, load that public key, and write a title and message.
   Encrypt and download the `.pqc-post.json` file. The draft is cleared once
   encryption succeeds; no draft storage or network submission is used.
4. In this checkout, run:

   ```sh
   npm run blog:publish -- /absolute/path/to/downloaded.pqc-post.json
   npm test
   git add content/private-posts
   git commit -m "Publish encrypted post"
   git push origin main
   ```

   The import command validates and copies only the ciphertext envelope. It
   refuses to overwrite an existing ID. The existing GitHub Pages workflow
   builds and publishes after the push. No publishing credentials are exposed
   to the browser composer; the public composer cannot modify the website.
5. Share `https://shauryapathak.com/blog/?post=<uuid>`. The recipient loads
   their protected private key and enters its password, then clicks Unlock.
   Downloaded post files can also be read locally through the reader's import.

A post has one recipient. For a personal journal, use your own public key.
For several people, encrypt separately to each key. Writers cannot decrypt a
post to another recipient unless they retain a separate encrypted copy.

## Privacy boundaries

- Title and body are encrypted together. Rendering is plain text, never HTML.
- The site publishes ciphertext, a random post ID, UTC timestamp, recipient
  public-key fingerprint, and encryption parameters. Dates, post count,
  approximate message size, key reuse, and visits are not secret.
- No private keys, passwords, or plaintext messages are intentionally sent to
  the server, stored in localStorage, put in URLs, or included in site builds.
  Decrypted content is held in browser memory and cleared on Lock, pagehide,
  or when the tab becomes hidden. JavaScript memory cannot be reliably erased.
- Store key backups securely. Passwords and lost keys cannot be recovered.
  Downloaded private keys use password encryption, so weak passwords remain
  vulnerable to offline guessing. Key rotation does not revoke downloaded old
  ciphertext or old keys. This system does not provide forward secrecy.
- Encryption does not independently authenticate the writer. Trust comes from
  the website's HTTPS origin and controlled Git publishing, not a signature.
- Browser decryption trusts the site code, hosting account, dependencies,
  browser, and device. Compromise of those can expose plaintext or passwords.
  No external analytics or runtime crypto CDN is added by this feature.
- This integration and its JavaScript crypto dependency have not received an
  independent security audit. Do not describe it as audited or quantum-proof.

## Format v1

The pinned `@noble/post-quantum` implementation supplies FIPS 203 ML-KEM-1024.
Web Crypto supplies HKDF-SHA-512 and AES-256-GCM with 128-bit authentication
tags. Each post uses fresh KEM randomness, a 32-byte HKDF salt, a 12-byte GCM
nonce, and a random UUID. Only the recipient public key is needed to encrypt.

Post fields are serialized in fixed order as `version`, `suite`, `id`,
`createdAt`, `recipient`, `kemCiphertext`, `salt`, `iv`; this canonical header
is the GCM additional authenticated data. HKDF's `info` is SHA-512 of compact
JSON with `context: "shauryapathak.com/private-post/v1"` followed by those same
header fields. HKDF derives a non-extractable AES-256 key from the KEM shared
secret. The recipient fingerprint is the full SHA-512 digest of the public
key bytes. Only standard padded base64 is accepted for encoded binary fields.
Unknown versions, suites, fields, invalid sizes, or failed tags are rejected.

Private keys are encrypted locally with PBKDF2-SHA-512 (600,000 iterations),
a fresh 32-byte salt, and AES-256-GCM with a fresh 12-byte nonce. The key file's
fixed-order header (`kind`, `version`, `suite`, `publicKey`, `kdf`, `iterations`,
`salt`, `iv`) is authenticated. The embedded public key is checked after
unlocking. The minimum password length is 16 characters; use a long randomly
generated passphrase rather than relying on length alone.

References: [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final),
[noble-post-quantum](https://github.com/paulmillr/noble-post-quantum).

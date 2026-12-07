"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  decryptPost, encryptPost, fingerprint, generateKeys, parseLockedKey, parsePost, parsePublicKey,
  type EncryptedPost, type LockedKeyFile, type PostContent, type PublicKeyFile,
} from "../lib/private-posts";

async function readJson(file?: File) {
  if (!file) throw new Error("Choose a file first.");
  if (file.size > 100_000) throw new Error("This file is too large.");
  return JSON.parse(await file.text()) as unknown;
}
function download(value: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(value, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function problem(error: unknown) { return error instanceof Error ? error.message : "Could not complete that action."; }
function Fingerprint({ value }: { value: string }) {
  return <p className="blog-fingerprint"><span>Recipient fingerprint</span><code>{value.match(/.{1,8}/g)?.join(" ")}</code></p>;
}
export function BlogTabs({ current }: { current: "read" | "compose" | "keys" }) {
  return <nav className="blog-tabs" aria-label="Blog tools">
    <Link href="/blog/" aria-current={current === "read" ? "page" : undefined}>Read</Link>
    <Link href="/blog/compose/" aria-current={current === "compose" ? "page" : undefined}>Write</Link>
    <Link href="/blog/keys/" aria-current={current === "keys" ? "page" : undefined}>Keys</Link>
  </nav>;
}
export function KeySetup() {
  const password = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLInputElement>(null);
  const [keys, setKeys] = useState<{ publicKey: PublicKeyFile; privateKey: LockedKeyFile } | null>(null);
  const [print, setPrint] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <section className="blog-panel">
    <h2>Create a recipient key</h2>
    <p>Each reader creates their own key pair. Share the public key with the writer; keep the private key and its password.</p>
    <p className="blog-note">Use a long, unique passphrase. Losing the private key or password means losing access to its posts. Neither can be reset here.</p>
    <form autoComplete="off" onSubmit={async (event) => {
      event.preventDefault(); setBusy(true); setError(""); setKeys(null); setPrint("");
      try {
        const pass = password.current?.value ?? "";
        if (pass !== confirmation.current?.value) throw new Error("The passwords do not match.");
        const result = await generateKeys(pass);
        setPrint(await fingerprint(result.publicKey)); setKeys(result);
        if (password.current) password.current.value = "";
        if (confirmation.current) confirmation.current.value = "";
      } catch (e) { setError(problem(e)); } finally { setBusy(false); }
    }}>
      <label>Private-key password <input ref={password} type="password" minLength={16} maxLength={512} required autoComplete="new-password" /></label>
      <label>Confirm password <input ref={confirmation} type="password" minLength={16} maxLength={512} required autoComplete="new-password" /></label>
      <button className="blog-button" disabled={busy}>{busy ? "Creating keys…" : "Create key pair"}</button>
    </form>
    {error && <p className="blog-error" role="alert">{error}</p>}
    {keys && <div aria-live="polite" className="blog-result">
      <p>Your keys are ready. Download both files before leaving this page.</p>
      <Fingerprint value={print} />
      <div className="blog-actions">
        <button className="blog-button" onClick={() => download(keys.publicKey, `recipient-${print.slice(0, 12)}.pqc-public.json`)}>Download public key</button>
        <button className="blog-button" onClick={() => download(keys.privateKey, `recipient-${print.slice(0, 12)}.pqc-private.json`)}>Download protected private key</button>
      </div>
      <p className="blog-note">The private file is password-encrypted. Keep a backup outside this website. Confirm the public-key fingerprint with the writer through a trusted channel.</p>
    </div>}
  </section>;
}
export function Composer() {
  const [recipient, setRecipient] = useState<PublicKeyFile | null>(null);
  const [print, setPrint] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [post, setPost] = useState<EncryptedPost | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return <section className="blog-panel">
    <h2>Write an encrypted post</h2>
    <p>Choose the reader’s public key. The title and message are encrypted in this browser before you download the post.</p>
    <form autoComplete="off" onSubmit={async (event) => {
      event.preventDefault(); setError(""); setPost(null); setBusy(true);
      try {
        if (!recipient) throw new Error("Choose the reader’s public key first.");
        const result = await encryptPost(recipient, { title, body });
        setPost(result); setTitle(""); setBody("");
      } catch (e) { setError(problem(e)); } finally { setBusy(false); }
    }}>
      <label>Recipient public key<input type="file" accept=".json,application/json" disabled={busy} onChange={async (event) => {
        const file = event.target.files?.[0]; setRecipient(null); setPrint(""); setPost(null); setError("");
        try { const key = parsePublicKey(await readJson(file)); setPrint(await fingerprint(key)); setRecipient(key); }
        catch (e) { setError(problem(e)); }
      }} /></label>
      {print && <Fingerprint value={print} />}
      <label>Private title<input value={title} maxLength={200} required disabled={busy} spellCheck={false} onChange={(event) => { setTitle(event.target.value); setPost(null); }} /></label>
      <label>Private message<textarea value={body} maxLength={60_000} rows={12} required disabled={busy} spellCheck={false} onChange={(event) => { setBody(event.target.value); setPost(null); }} /></label>
      <p className="blog-note">Plain text only. Drafts are not saved. Only the selected recipient can decrypt; include yourself as the recipient if this is a personal journal.</p>
      <div className="blog-actions">
        <button className="blog-button" disabled={busy || !recipient}>{busy ? "Encrypting…" : "Encrypt post"}</button>
        <button className="blog-button secondary" type="button" disabled={busy} onClick={() => { setTitle(""); setBody(""); setPost(null); setError(""); }}>Clear draft</button>
      </div>
    </form>
    {error && <p className="blog-error" role="alert">{error}</p>}
    {post && <div className="blog-result" aria-live="polite">
      <p>Encrypted successfully. The plaintext draft has been cleared.</p>
      <button className="blog-button" onClick={() => download(post, `${post.id}.pqc-post.json`)}>Download encrypted post</button>
      <h3>Publish on this blog</h3>
      <p>In the website checkout, import the downloaded file:</p>
      <pre className="blog-command">npm run blog:publish -- /path/to/{post.id}.pqc-post.json</pre>
      <p>Then build, commit, and push. The site accepts only encrypted post envelopes. This screen cannot publish directly.</p>
    </div>}
    <p className="blog-note">A post encrypted to someone else’s key cannot be recovered by the writer. Keep a separate encrypted copy for yourself if needed.</p>
  </section>;
}
export function PrivateBlog({ posts }: { posts: EncryptedPost[] }) {
  const [items, setItems] = useState(posts);
  const [lockedKey, setLockedKey] = useState<LockedKeyFile | null>(null);
  const password = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState<{ id: string; content: PostContent } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState("");
  const generation = useRef(0);
  function lock() { generation.current++; setOpen(null); if (password.current) password.current.value = ""; }
  useEffect(() => {
    setSelected(new URLSearchParams(window.location.search).get("post") ?? "");
    const clear = () => { generation.current++; setOpen(null); if (password.current) password.current.value = ""; };
    const hidden = () => { if (document.hidden) clear(); };
    window.addEventListener("pagehide", clear);
    document.addEventListener("visibilitychange", hidden);
    return () => { window.removeEventListener("pagehide", clear); document.removeEventListener("visibilitychange", hidden); };
  }, []);
  const visible = selected ? items.filter((post) => post.id === selected) : items;
  return <>
    <section className="blog-panel">
      <h2>Unlock a post</h2>
      <p>Your private key file and password stay in this browser. Decrypted text is cleared when you lock it or switch away from the tab.</p>
      <div className="blog-form">
        <label>Protected private key<input type="file" accept=".json,application/json" disabled={busy} onChange={async (event) => {
          const file = event.target.files?.[0]; lock(); setLockedKey(null); setError("");
          try { setLockedKey(parseLockedKey(await readJson(file))); } catch (e) { setError(problem(e)); }
        }} /></label>
        <label>Private-key password<input ref={password} type="password" autoComplete="off" maxLength={512} disabled={busy} /></label>
      </div>
      {open && <button className="blog-button secondary" onClick={lock}>Lock post</button>}
      {error && <p className="blog-error" role="alert">{error}</p>}
    </section>
    {selected && <p><Link className="text-link" href="/blog/" onClick={() => { lock(); setSelected(""); }}>← All encrypted posts</Link></p>}
    {!visible.length && <p className="blog-empty">{selected ? "This post is not in the published blog. You can open an encrypted file below." : "No encrypted posts published yet. Write a post, or open an encrypted file below."}</p>}
    <ol className="post-list" aria-label="Encrypted posts">
      {visible.map((post) => <li className="post-entry" key={post.id}>
        <article>
          <p className="post-meta"><time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "long", day: "numeric" })}</time> · Encrypted</p>
          {open?.id === post.id ? <>
            <h2 className="post-title">{open.content.title}</h2>
            <p className="blog-plaintext">{open.content.body}</p>
            <button className="blog-button secondary" onClick={lock}>Lock post</button>
          </> : <>
            <h2 className="post-title">Private post</h2>
            <p className="blog-note">Recipient key: {post.recipient.slice(0, 16)}…</p>
            <button className="blog-button" disabled={busy} onClick={async () => {
              setError(""); setOpen(null); setBusy(true);
              const token = ++generation.current;
              try {
                if (!lockedKey) throw new Error("Choose your protected private key above first.");
                const pass = password.current?.value ?? "";
                if (!pass) throw new Error("Enter the private-key password above first.");
                const result = await decryptPost(post, lockedKey, pass);
                if (token === generation.current) setOpen({ id: post.id, content: result });
              } catch (e) { if (token === generation.current) setError(problem(e)); }
              finally { if (password.current) password.current.value = ""; setBusy(false); }
            }}>{busy ? "Unlocking…" : "Unlock post"}</button>
          </>}
          <a className="text-link blog-permalink" href={`/blog/?post=${post.id}`}>Permalink →</a>
        </article>
      </li>)}
    </ol>
    <details className="blog-import">
      <summary>Open an encrypted post file</summary>
      <p>Read a downloaded post locally without publishing it.</p>
      <label>Encrypted post file<input type="file" accept=".json,application/json" disabled={busy} onChange={async (event) => {
        const file = event.target.files?.[0]; lock(); setError("");
        try { const post = parsePost(await readJson(file)); setItems((current) => [post, ...current.filter((item) => item.id !== post.id)]); setSelected(""); }
        catch (e) { setError(problem(e)); }
      }} /></label>
    </details>
  </>;
}

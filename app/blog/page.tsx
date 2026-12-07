import type { Metadata } from "next";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { loadPrivatePosts } from "../lib/blog-content";
import { BlogTabs, PrivateBlog } from "./PrivateBlog";

export const metadata: Metadata = { title: "Private blog", description: "Encrypted posts, unlocked locally by their recipients.", robots: { index: false, follow: false } };
export default async function BlogPage() {
  const posts = await loadPrivatePosts();
  return <main className="page-shell">
    <SiteHeader current="blog" />
    <header className="blog-header"><p className="eyebrow">Private writing</p><h1>Encrypted posts</h1><p>A public shelf for messages only their intended reader can open.</p></header>
    <BlogTabs current="read" />
    <PrivateBlog posts={posts} />
    <p className="provenance-note">Titles and bodies are encrypted with ML-KEM-1024 and AES-256-GCM. Dates, recipient fingerprints, post counts, and encrypted sizes remain public. Encryption does not hide who visits the site. This implementation has not had an independent security audit.</p>
    <SiteFooter />
  </main>;
}

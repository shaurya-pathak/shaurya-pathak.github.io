import type { Metadata } from "next";
import { SiteHeader } from "../../components/SiteHeader";
import { SiteFooter } from "../../components/SiteFooter";
import { BlogTabs, Composer } from "../PrivateBlog";
export const metadata: Metadata = { title: "Write a private post", robots: { index: false, follow: false } };
export default function ComposePage() {
  return <main className="page-shell"><SiteHeader current="blog" /><header className="blog-header"><p className="eyebrow">Private writing</p><h1>Write privately</h1><p>Encrypt first. Publish only the encrypted file.</p></header><BlogTabs current="compose" /><Composer /><SiteFooter /></main>;
}

import type { Metadata } from "next";
import { SiteHeader } from "../../components/SiteHeader";
import { SiteFooter } from "../../components/SiteFooter";
import { BlogTabs, KeySetup } from "../PrivateBlog";
export const metadata: Metadata = { title: "Blog keys", robots: { index: false, follow: false } };
export default function KeysPage() {
  return <main className="page-shell"><SiteHeader current="blog" /><header className="blog-header"><p className="eyebrow">Private writing</p><h1>Reader keys</h1><p>Create keys here before someone writes a private post for you.</p></header><BlogTabs current="keys" /><KeySetup /><SiteFooter /></main>;
}

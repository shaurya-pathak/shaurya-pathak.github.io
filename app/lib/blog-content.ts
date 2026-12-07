import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parsePost } from "./private-posts";

export async function loadPrivatePosts() {
  const directory = path.join(process.cwd(), "content/private-posts");
  const files = (await readdir(directory)).filter((file) => file.endsWith(".json"));
  const posts = await Promise.all(files.map(async (file) => {
    const raw = await readFile(path.join(directory, file), "utf8");
    if (raw.length > 100_000) throw new Error(`Oversized encrypted post: ${file}`);
    const post = parsePost(JSON.parse(raw));
    if (file !== `${post.id}.pqc-post.json`) throw new Error(`Post filename does not match ID: ${file}`);
    return post;
  }));
  if (new Set(posts.map((post) => post.id)).size !== posts.length) throw new Error("Duplicate private post ID.");
  return posts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

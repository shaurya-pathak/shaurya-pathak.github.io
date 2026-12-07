import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parsePost } from '../app/lib/private-posts.ts';

try {
  if (process.argv.length !== 3) throw new Error('Usage: npm run blog:publish -- /absolute/path/to/encrypted.pqc-post.json');
  const source = await readFile(process.argv[2], 'utf8');
  if (source.length > 100_000) throw new Error('Post file is too large.');
  const post = parsePost(JSON.parse(source));
  const directory = fileURLToPath(new URL('../content/private-posts/', import.meta.url));
  await mkdir(directory, { recursive: true });
  const destination = path.join(directory, `${post.id}.pqc-post.json`);
  await writeFile(destination, JSON.stringify(post, null, 2) + '\n', { flag: 'wx' });
  console.log(`Added encrypted post ${post.id}.\nRun npm run build, then commit and push to publish.\nReader URL: https://shauryapathak.com/blog/?post=${post.id}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const output = path.join(root, "docs", "content");
const ignored = new Set([".git", "docs", "node_modules", "scripts"]);

const titleFrom = (markdown, fallback) =>
  markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() || fallback;

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".") || ignored.has(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(absolute)));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) files.push(absolute);
  }
  return files;
}

const markdownFiles = (await walk(root)).sort();
const indexFiles = markdownFiles.filter((file) => path.basename(file).toLowerCase() === "index.md");
const courses = [];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

// Preserve every Markdown link between lessons, exercises, projects and code notes.
for (const source of markdownFiles) {
  const relative = path.relative(root, source);
  const target = path.join(output, relative);
  await mkdir(path.dirname(target), { recursive: true });
  await cp(source, target);
}

for (const indexFile of indexFiles) {
  const courseDir = path.dirname(indexFile);
  const relativeDir = path.relative(root, courseDir).split(path.sep).join("/");
  const lessonDir = path.join(courseDir, "lessons");
  let lessonFiles = [];
  try {
    lessonFiles = (await readdir(lessonDir))
      .filter((name) => /^week\d+\.md$/i.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  } catch {
    continue;
  }
  if (!lessonFiles.length) continue;

  const indexMarkdown = await readFile(indexFile, "utf8");
  const lessons = [];
  for (const name of lessonFiles) {
    const source = path.join(lessonDir, name);
    const markdown = await readFile(source, "utf8");
    lessons.push({
      id: name.replace(/\.md$/i, ""),
      title: titleFrom(markdown, name),
      path: `content/${relativeDir}/lessons/${name}`
    });
  }

  courses.push({
    id: relativeDir.replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
    title: titleFrom(indexMarkdown, path.basename(courseDir)),
    track: relativeDir.split("/")[0].replace(/^\d+_/, "").replaceAll("_", " "),
    source: relativeDir,
    lessons
  });
}

await writeFile(
  path.join(output, "catalog.json"),
  `${JSON.stringify({ generatedAt: new Date().toISOString(), courses }, null, 2)}\n`
);

console.log(`Built ${courses.length} courses and ${courses.reduce((n, c) => n + c.lessons.length, 0)} lessons.`);

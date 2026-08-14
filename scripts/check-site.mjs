import { access, readFile } from "node:fs/promises";

for (const file of ["docs/index.html", "docs/styles.css", "docs/app.js", "docs/content/catalog.json"]) {
  await access(file);
}
const catalog = JSON.parse(await readFile("docs/content/catalog.json", "utf8"));
if (!catalog.courses.length) throw new Error("Catalog has no courses");
if (catalog.courses.some((course) => !course.lessons.length)) throw new Error("A course has no lessons");
console.log(`Site check passed: ${catalog.courses.length} courses.`);

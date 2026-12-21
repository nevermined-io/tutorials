// Invariants for the screenshot guides (content/guides.ts), checked before every build:
// the types can't see a missing screenshot, an empty troubleshooting cell or a slug that
// collides with a tutorial. Run: node scripts/check-guides.mjs
// ponytail: Node 24 strips types natively, so this imports the typed content as-is; guides.ts
// must therefore keep to `import type` and no path aliases.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { guides } = await import(join(root, "content/guides.ts"));

const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);
const blank = (v) => typeof v !== "string" || v.trim() === "";
const checkShot = (where, shot) => {
  if (!shot) return;
  if (blank(shot.alt)) fail(where, "screenshot needs alt text");
  if (!shot.src.startsWith("/media/") || !existsSync(join(root, "public", shot.src)))
    fail(where, `screenshot ${shot.src} must exist under public/media/`);
};

const tutorialSource = readFileSync(join(root, "content/tutorials.ts"), "utf8");
const tutorialSlugs = new Set([...tutorialSource.matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map((m) => m[1]));
// groupedTutorials() drops a protocol group with no tutorial, and the sidebar and the index are built
// from it, so a guide in such a group would get a page that nothing links to.
const tutorialProtocols = new Set(
  [...tutorialSource.matchAll(/^\s*protocol:\s*"([^"]+)"/gm)].map((m) => m[1]),
);

if (!Array.isArray(guides) || guides.length === 0) fail("guides", "no guides defined");

const slugs = new Set();
for (const g of guides ?? []) {
  const at = `guide ${g.slug}`;
  if (blank(g.slug) || !/^[a-z0-9-]+$/.test(g.slug)) fail(at, "slug must be lowercase kebab-case");
  if (slugs.has(g.slug)) fail(at, "duplicate guide slug");
  if (tutorialSlugs.has(g.slug)) fail(at, "slug collides with a tutorial (same /t/<slug> route)");
  if (!tutorialProtocols.has(g.protocol))
    fail(at, `protocol "${g.protocol}" has no tutorial, so the sidebar and index would never list this guide`);
  slugs.add(g.slug);
  for (const f of ["title", "tagline"]) if (blank(g[f])) fail(at, `${f} is empty`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g.updated ?? "")) fail(at, "updated must be YYYY-MM-DD");
  if (!g.before?.length || g.before.some(blank)) fail(at, "before needs non-empty items");

  if (!g.steps?.length) fail(at, "no steps");
  for (const [i, s] of (g.steps ?? []).entries()) {
    const step = `${at} step ${i + 1}`;
    if (blank(s.title)) fail(step, "title is empty");
    if (!s.body?.length || s.body.some(blank)) fail(step, "body needs non-empty paragraphs");
    if (s.afterCode?.some(blank)) fail(step, "afterCode needs non-empty paragraphs");
    checkShot(step, s.shot);
  }

  if (!g.troubleshooting?.length) fail(at, "no troubleshooting rows");
  for (const [i, r] of (g.troubleshooting ?? []).entries()) {
    const row = `${at} troubleshooting ${i + 1}`;
    for (const f of ["symptom", "cause", "fix"]) if (blank(r[f])) fail(row, `${f} is empty`);
    checkShot(row, r.shot);
  }

  for (const l of g.links ?? [])
    if (blank(l.label) || !/^https:\/\//.test(l.href ?? "")) fail(at, `link needs a label and an https URL: ${l.href}`);
}

if (problems.length) {
  console.error(`check-guides: ${problems.length} problem(s)\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`check-guides: ${guides.length} guide(s) ok`);

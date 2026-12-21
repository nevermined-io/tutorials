// Invariants for the screenshot guides (content/guides.ts), checked before every build:
// the types can't see a missing screenshot, an empty troubleshooting cell, a slug that
// collides with a tutorial or a guide that no navigation would list. Run: node scripts/check-guides.mjs
// ponytail: Node 24 strips types natively, so this imports the typed content as-is; guides.ts
// must therefore keep to `import type` and no path aliases.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { guides } = await import(join(root, "content/guides.ts"));

const tutorialSource = readFileSync(join(root, "content/tutorials.ts"), "utf8");
const tutorialSlugs = new Set([...tutorialSource.matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map((m) => m[1]));
// groupedTutorials() drops a protocol group with no tutorial, and the sidebar and the index are built
// from it, so a guide in such a group would get a page that nothing links to.
const tutorialProtocols = new Set(
  [...tutorialSource.matchAll(/^\s*protocol:\s*"([^"]+)"/gm)].map((m) => m[1]),
);

const blank = (v) => typeof v !== "string" || v.trim() === "";

/** Every problem found in `list`, as `where: message` lines; empty when the guides are sound. */
export function checkGuides(list) {
  const problems = [];
  const fail = (where, msg) => problems.push(`${where}: ${msg}`);
  const checkShot = (where, shot) => {
    if (!shot) return;
    if (blank(shot.alt)) fail(where, "screenshot needs alt text");
    if (blank(shot.src) || !shot.src.startsWith("/media/") || !existsSync(join(root, "public", shot.src)))
      fail(where, `screenshot ${shot.src} must exist under public/media/`);
  };

  if (!Array.isArray(list) || list.length === 0) fail("guides", "no guides defined");

  const slugs = new Set();
  for (const g of list ?? []) {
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
  return problems;
}

// The checks guard the build, so prove each one can fail: break a copy of the real first guide in one
// way at a time and expect exactly that complaint. A check deleted or loosened turns one of these red.
function selfTest() {
  const broken = (edit) => {
    const copy = structuredClone(guides);
    edit(copy[0], copy);
    return checkGuides(copy);
  };
  const withShot = (g) => g.steps.find((s) => s.shot).shot;
  const rowShot = (g) => g.troubleshooting.find((r) => r.shot).shot;
  const cases = [
    ["kebab-case slug", (g) => (g.slug = "Not Kebab"), /slug must be lowercase/],
    ["duplicate slug", (_g, all) => all.push(structuredClone(all[0])), /duplicate guide slug/],
    ["tutorial slug collision", (g) => (g.slug = [...tutorialSlugs][0]), /collides with a tutorial/],
    ["protocol without a tutorial", (g) => (g.protocol = "no-such-protocol"), /has no tutorial/],
    ["no guides at all", (_g, all) => all.splice(0), /no guides defined/],
    ["empty title", (g) => (g.title = " "), /title is empty/],
    ["empty tagline", (g) => (g.tagline = ""), /tagline is empty/],
    ["bad date", (g) => (g.updated = "21/12/2026"), /updated must be YYYY-MM-DD/],
    ["empty before", (g) => (g.before = []), /before needs non-empty items/],
    ["no steps", (g) => (g.steps = []), /no steps/],
    ["empty step title", (g) => (g.steps[0].title = ""), /title is empty/],
    ["blank step body", (g) => (g.steps[0].body = [""]), /body needs non-empty paragraphs/],
    ["blank afterCode paragraph", (g) => (g.steps.find((s) => s.afterCode).afterCode = [" "]), /afterCode needs non-empty/],
    ["missing alt text", (g) => (withShot(g).alt = ""), /needs alt text/],
    ["missing screenshot file", (g) => (withShot(g).src = "/media/nope.png"), /must exist under public\/media/],
    ["screenshot without src", (g) => delete withShot(g).src, /must exist under public\/media/],
    ["no troubleshooting", (g) => (g.troubleshooting = []), /no troubleshooting rows/],
    ["empty symptom cell", (g) => (g.troubleshooting[0].symptom = ""), /symptom is empty/],
    ["empty cause cell", (g) => (g.troubleshooting[0].cause = ""), /cause is empty/],
    ["empty fix cell", (g) => (g.troubleshooting[0].fix = ""), /fix is empty/],
    ["troubleshooting shot without alt", (g) => (rowShot(g).alt = ""), /troubleshooting \d+: screenshot needs alt text/],
    ["troubleshooting shot file missing", (g) => (rowShot(g).src = "/media/nope.png"), /troubleshooting \d+: screenshot .* must exist/],
    ["non-https link", (g) => (g.links = [{ label: "x", href: "http://example.com" }]), /https URL/],
    ["link without a label", (g) => (g.links = [{ label: "", href: "https://example.com" }]), /https URL/],
  ];
  const slipped = cases.filter(([, edit, expected]) => !broken(edit).some((p) => expected.test(p)));
  if (slipped.length) {
    console.error(`check-guides self-test: no complaint for: ${slipped.map(([n]) => n).join(", ")}`);
    process.exit(1);
  }
  return cases.length;
}

const problems = checkGuides(guides);
if (problems.length) {
  console.error(`check-guides: ${problems.length} problem(s)\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
const proved = selfTest();
console.log(`check-guides: ${guides.length} guide(s) ok (${proved} checks proved by self-test)`);

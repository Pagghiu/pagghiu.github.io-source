import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

test("extra libraries stay separate and README links resolve without rewriting code", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "extra-libraries-"));
  const previousRepo = process.env.SANE_CPP_REPO;
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  try {
    write("Documentation/Libraries/Core.md", "@page library_core Core\n\n@brief MVP / Experimental core library\n");
    write("Extra/Experimental/Demo/README.md", `# Demo (experimental)

Experimental code maintained for evaluation.

Sender composition. [Experimental policy](../README.md).

[Core](../../../Documentation/Libraries/Core.md)
[Guide](Documentation/FirstGuide.md#setup)
[Example](Examples/Demo.cpp)
[Policy](../README.md)
[Setup](#build-and-run)

# Build and run

\`\`\`cpp
// [Example](Examples/Demo.cpp)
\`\`\`
`);
    write("Extra/Experimental/Demo/Documentation/FirstGuide.md", "# First guide\n\n[Back](../README.md) [Next](Next.md)\n\n## Setup\n");
    write("Extra/Experimental/Demo/Documentation/Next.md", "# Next\n");
    write("Extra/Deprecated/Documentation/LibrariesExtra.md", "@page libraries_extra Extra\n");
    write("Extra/Deprecated/Documentation/Old.md", "@page library_old Old\n\n@brief Historical library\n");
    process.env.SANE_CPP_REPO = root;
    const data = await import("../src/lib/site-data.ts");
    assert.deepEqual(data.getLibraries().map((entry) => entry.title), ["Core"]);
    const [experiment] = data.getExperimentalLibraries();
    assert.equal(experiment.title, "Demo");
    assert.equal(experiment.summary, "Sender composition.");
    assert.deepEqual(data.getDeprecatedLibraries().map((entry) => entry.title), ["Old"]);
    const html = await data.renderExperimentalMarkdown(experiment);
    const [guide] = data.getExperimentalGuides(experiment);
    assert.equal(guide.title, "First guide");
    assert.equal(guide.slug, "first-guide");
    assert.ok(html.includes('href="/SaneCppLibraries/experimental/demo/first-guide/#setup"'));
    const guideHtml = data.renderExperimentalMarkdown(guide);
    assert.ok(guideHtml.includes('href="/SaneCppLibraries/experimental/demo/"'));
    assert.ok(guideHtml.includes('href="/SaneCppLibraries/experimental/demo/next/"'));
    assert.match(html, /href="\/SaneCppLibraries\/libraries\/core\/"/);
    assert.match(html, /href="https:\/\/github.com\/Pagghiu\/SaneCppLibraries\/blob\/main\/Extra\/Experimental\/Demo\/Examples\/Demo.cpp"/);
    assert.match(html, /href="https:\/\/github.com\/Pagghiu\/SaneCppLibraries\/blob\/main\/Extra\/Experimental\/README.md"/);
    assert.match(html, /href="#build-and-run"/);
    assert.match(html, /<h2 id="build-and-run">Build and run<\/h2>/);
    assert.match(html, /\[Example\]\(Examples\/Demo.cpp\)/);
    fs.rmSync(path.join(root, "Extra"), { recursive: true });
    assert.deepEqual(data.getExperimentalLibraries(), []);
    assert.deepEqual(data.getDeprecatedLibraries(), []);
  } finally {
    if (previousRepo === undefined) delete process.env.SANE_CPP_REPO;
    else process.env.SANE_CPP_REPO = previousRepo;
    fs.rmSync(root, { recursive: true, force: true });
  }
});

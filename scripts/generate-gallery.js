const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');

const DOCS_DIR = path.join(process.cwd(), 'docs');
const GALLERY_FILE = path.join(DOCS_DIR, 'gallery.md');
const IMAGES_DIR = path.join(DOCS_DIR, 'images');
const LIVE_IMAGES_DIR = path.join(IMAGES_DIR, 'live');
const SNAPSHOTS_DIR = path.join(process.cwd(), 'e2e-tests', 'snapshots');
const TEST_RESULTS_DIR = path.join(DOCS_DIR, 'test-results');

/**
 * Reduce a Playwright JSON test entry to 'passed' | 'failed' | 'skipped'.
 *
 * The reporter exposes two different status vocabularies and they do not
 * overlap except on 'skipped':
 *
 *   spec.tests[].status            -> 'expected' | 'unexpected' | 'flaky' | 'skipped'
 *   spec.tests[].results[].status  -> 'passed' | 'failed' | 'timedOut' | 'skipped'
 *
 * This module previously stored the first and compared it against the second,
 * so a failing test (status 'unexpected') matched neither the failed branch nor
 * the passed branch and fell through the whole chain. Combined with the
 * carry-forward added in #214, that silently republished a fragment's previous
 * status — so a run with 110 failures produced a gallery showing zero. See #254.
 */
function normalisePlaywrightStatus(test) {
  const result =
    test.results && test.results.length
      ? test.results[test.results.length - 1]
      : null;

  // Prefer the concrete per-attempt status when the reporter provides it.
  if (result && result.status) {
    if (result.status === 'passed') return 'passed';
    if (result.status === 'skipped') return 'skipped';
    // 'failed', 'timedOut', 'interrupted' are all failures for our purposes.
    return 'failed';
  }

  switch (test.status) {
    case 'expected':
    case 'passed':
      return 'passed';
    case 'skipped':
      return 'skipped';
    case 'unexpected':
    case 'flaky':
    case 'failed':
      return 'failed';
    default:
      return 'unknown';
  }
}

/**
 * Fragment Gallery Generator Logic
 */
function generateGallery() {
  // 1. Find all collections
  const collections = globSync('*/main/collection.json', {
    // Deprecated fragments are not maintained and are kept out of the gallery.
    ignore: ['deprecated/**'],
  });

  // Ensure live images directory exists
  if (!fs.existsSync(LIVE_IMAGES_DIR)) {
    fs.mkdirSync(LIVE_IMAGES_DIR, { recursive: true });
  }

  // Load visual verification results if available
  let visualAnalysis = null;
  try {
    const analysisPath = path.join(
      process.cwd(),
      'e2e-tests',
      'visual-analysis.json'
    );
    if (fs.existsSync(analysisPath)) {
      visualAnalysis = JSON.parse(fs.readFileSync(analysisPath, 'utf8'));
    }
  } catch (e) {
    console.warn('[WARN] Could not load visual-analysis.json:', e.message);
  }

  // Load Playwright JSON test results if available.
  // The JSON reporter (playwright.config.js) writes playwright-results.json with per-test
  // status ('passed'/'failed'/'skipped') and error messages. We build a lookup map keyed
  // by "{fragmentName}-{viewport}" so generate-gallery.js can show actual test outcomes
  // instead of the misleading file-existence check.
  const playwrightResultsMap = {};
  const playwrightResultsPaths = [
    path.join(process.cwd(), 'e2e-tests', 'playwright-results.json'),
    path.join(process.cwd(), 'docs', 'test-results', 'playwright-results.json'),
  ];
  for (const resultsPath of playwrightResultsPaths) {
    if (fs.existsSync(resultsPath)) {
      try {
        const pw = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
        // Playwright JSON structure: { suites: [{ specs: [{ title, tests: [{ projectName, status, results: [{error}] }] }] }] }
        const flattenSpecs = (suites) => {
          const specs = [];
          for (const suite of suites || []) {
            specs.push(...(suite.specs || []));
            specs.push(...flattenSpecs(suite.suites));
          }
          return specs;
        };
        const specs = flattenSpecs(pw.suites || []);
        for (const spec of specs) {
          // Title format: "Verify: {collectionFolder} > {fragmentName}"
          const titleMatch = spec.title.match(/^Verify:\s+.+\s+>\s+(.+)$/);
          if (!titleMatch) continue;
          const fragmentName = titleMatch[1].trim();
          for (const test of spec.tests || []) {
            const viewport = (test.projectName || 'desktop').toLowerCase();
            const key = `${fragmentName}-${viewport}`;
            const errorMsg =
              test.results &&
              test.results[0] &&
              test.results[0].error &&
              test.results[0].error.message
                ? test.results[0].error.message.split('\n')[0].trim()
                : null;
            playwrightResultsMap[key] = {
              status: normalisePlaywrightStatus(test),
              error: errorMsg,
            };
          }
        }
        console.log(
          `[INFO] Loaded Playwright results from: ${resultsPath} (${Object.keys(playwrightResultsMap).length} entries)`
        );
        break;
      } catch (e) {
        console.warn(
          `[WARN] Could not load playwright-results.json from ${resultsPath}:`,
          e.message
        );
      }
    }
  }
  const hasPlaywrightResults = Object.keys(playwrightResultsMap).length > 0;

  // Statuses already recorded in docs/gallery.md, keyed by live image filename
  // (which uniquely encodes collection + fragment + viewport).
  //
  // Gallery generation is repository-wide, but a test run may be scoped with
  // `-f <pattern>`. Without this, every fragment outside the filter has no
  // Playwright result and gets rewritten to "Unverified" — a filtered run over
  // 5 fragments silently downgraded all 130, and the pre-commit hook then
  // staged it. Absent results mean "not exercised this run", not "unverified",
  // so the previously recorded status is carried forward instead (Issue #214).
  const previousStatuses = (() => {
    const statuses = {};
    if (!fs.existsSync(GALLERY_FILE)) return statuses;
    let previous = '';
    try {
      previous = fs.readFileSync(GALLERY_FILE, 'utf8');
    } catch (e) {
      console.warn(
        `[WARN] Could not read existing gallery for status carry-forward: ${e.message}`
      );
      return statuses;
    }
    // Desktop: status sits on the heading line, image on the line below.
    const headingFirst = /<br>(.+?)\s*\n<img src="\.\/images\/live\/([^"]+)"/g;
    // Tablet/Mobile: status follows the image tag inline, up to the cell break.
    const imageFirst =
      /<img src="\.\/images\/live\/([^"]+)"[^>]*><br>([^|\n]+)/g;
    const cleanStatus = (raw) => {
      const trimmed = raw.trim();
      if (trimmed.includes('./images/diffs/')) {
        return '🟢 **Passed**';
      }
      return trimmed;
    };
    let match;
    while ((match = headingFirst.exec(previous)) !== null) {
      statuses[match[2]] = `<br>${cleanStatus(match[1])}`;
    }
    while ((match = imageFirst.exec(previous)) !== null) {
      statuses[match[1]] = `<br>${cleanStatus(match[2])}`;
    }
    return statuses;
  })();
  let carriedForwardCount = 0;
  let matchedResultCount = 0;

  // Determine latest tested version and status
  let testedVersion = 'Unknown';
  let testsPassed = false;

  if (fs.existsSync(TEST_RESULTS_DIR)) {
    const resultFiles = globSync(`${TEST_RESULTS_DIR}/results-*.md`);
    if (resultFiles.length > 0) {
      // Sort by modified time descending to get the latest
      resultFiles.sort(
        (a, b) =>
          fs.statSync(b).mtime.getTime() - fs.statSync(a).mtime.getTime()
      );
      const latestResult = fs.readFileSync(resultFiles[0], 'utf8');

      const versionMatch = latestResult.match(
        /- \*\*Realised Version\*\*: (.*)/
      );
      if (versionMatch) {
        testedVersion = versionMatch[1].trim();
      }

      // Safeguard: Only use snapshots if the test suite completed successfully
      const statusMatch = latestResult.match(/- \*\*Status\*\*: (.*)/);
      if (statusMatch && statusMatch[1].trim() === 'Completed') {
        testsPassed = true;
      }
    }
  }

  let markdown = `# Fragment Visual Gallery\n\nA visual reference for the high-fidelity fragments available in this Liferay DXP repository. Generated automatically.\n\n`;
  markdown += `**Last Tested Against Liferay Version:** \`${testedVersion}\`\n`;
  if (!testsPassed) {
    markdown += `*(Note: Live snapshots disabled due to pending or failed test suite)*\n`;
  }
  markdown += `\n`;

  collections.sort().forEach((collectionFile) => {
    const collectionDir = path.dirname(collectionFile);
    const collectionMetadata = JSON.parse(
      fs.readFileSync(collectionFile, 'utf8')
    );

    // Normalize path separators for globSync on Windows
    const collectionGlobDir = collectionDir.replace(/\\/g, '/');

    // Find fragments in this collection
    const fragments = globSync(`${collectionGlobDir}/*/main/fragment.json`);

    if (fragments.length === 0) return;

    // Skip Widget Modifiers as they don't have a useful visual representation
    if (collectionDir.includes('widget-modifiers')) {
      return;
    }

    const validFragments = [];
    fragments.sort().forEach((fragFile) => {
      const fragDir = path.dirname(fragFile); // main directory
      const fragRoot = path.dirname(fragDir); // fragment root folder
      const fragMetadata = JSON.parse(fs.readFileSync(fragFile, 'utf8'));
      const isDeprecated =
        fragMetadata.name &&
        (fragMetadata.name.includes('(Deprecated)') ||
          fragMetadata.name.includes('(DEPRECATED)'));
      if (isDeprecated) {
        return; // Skip deprecated fragments in visual gallery entirely
      }

      // Skip fragments that are explicitly excluded from the gallery (e.g. utility containers)
      const testDataFile = path.join(fragRoot, 'test', 'test-data.json');
      let testData = null;
      if (fs.existsSync(testDataFile)) {
        try {
          testData = JSON.parse(fs.readFileSync(testDataFile, 'utf8'));
          if (testData.excludeFromGallery === true) {
            return;
          }
        } catch (e) {}
      }
      validFragments.push({ fragFile, fragRoot, fragMetadata, testData });
    });

    if (validFragments.length === 0) return;

    markdown += `## ${collectionMetadata.name}\n\n`;

    if (collectionMetadata.description) {
      markdown += `${collectionMetadata.description}\n\n`;
    }

    validFragments.forEach(({ fragFile, fragRoot, fragMetadata, testData }) => {
      const fragSafeName = path.basename(fragRoot);

      markdown += `### ${fragMetadata.name}\n\n`;

      if (testData) {
        const getCustomFragmentRequirements = (data, ownKey) => {
          if (!data || !data.pageLayout) return [];
          const requirements = new Set();
          const traverse = (node) => {
            if (!node) return;
            // Traverse nested definitions if type Section, Row, Column, etc.
            if (node.key && node.key !== ownKey) {
              let typeName = node.type || 'Fragment';
              let displayName = node.key;
              if (
                node.key === 'BASIC_COMPONENT-html' ||
                node.key === 'rich-text'
              ) {
                displayName = 'HTML (System Component)';
              } else if (
                node.key ===
                'com.liferay.fragment.renderer.menu.display.internal.MenuDisplayFragmentRenderer'
              ) {
                displayName = 'Menu Display (System Component)';
              }
              requirements.add(`${typeName}: \`${displayName}\``);
            }
            if (node.children && Array.isArray(node.children)) {
              node.children.forEach(traverse);
            }
            if (node.pageElements && Array.isArray(node.pageElements)) {
              node.pageElements.forEach(traverse);
            }
            // Check form container definitions/layout definitions
            if (node.definition) {
              if (
                node.definition.formContainerConfig &&
                node.definition.formContainerConfig.formContainerReference
              ) {
                const className =
                  node.definition.formContainerConfig.formContainerReference
                    .className;
                requirements.add(`Form Target: \`${className}\``);
              }
              if (
                node.definition.formConfig &&
                node.definition.formConfig.formReference
              ) {
                const className =
                  node.definition.formConfig.formReference.className;
                requirements.add(`Form Target: \`${className}\``);
              }
            }
          };
          traverse(data.pageLayout);
          return Array.from(requirements).sort();
        };

        const reqs = getCustomFragmentRequirements(
          testData,
          fragMetadata.key || fragSafeName
        );
        if (reqs.length > 0) {
          markdown += `**Snapshot Prerequisites / Layout Components:**\n`;
          reqs.forEach((r) => {
            markdown += `- ${r}\n`;
          });
          markdown += `\n`;
        }
      }

      const manualImg = path.join(IMAGES_DIR, `${fragSafeName}.png`);
      const viewports = ['desktop', 'tablet', 'mobile'];
      const liveImages = {};

      const safeCollectionName = collectionMetadata.name
        .replace(/[^a-z0-9]+/gi, '-')
        .toLowerCase();
      const safeFragmentName = fragMetadata.name
        .replace(/[^a-z0-9]+/gi, '-')
        .toLowerCase();

      viewports.forEach((vp) => {
        const liveFileName = `${safeCollectionName}-${safeFragmentName}-${vp}.png`;
        const liveDest = path.join(LIVE_IMAGES_DIR, liveFileName);
        const e2eSnapshot = path.join(
          SNAPSHOTS_DIR,
          collectionMetadata.name,
          `${fragMetadata.name}-${vp}.png`
        );

        if (fs.existsSync(e2eSnapshot)) {
          fs.copyFileSync(e2eSnapshot, liveDest);
          liveImages[vp] = `./images/live/${liveFileName}`;
        } else if (fs.existsSync(liveDest)) {
          liveImages[vp] = `./images/live/${liveFileName}`;
        }

        if (liveImages[vp]) {
          const fsPath = path.resolve(
            process.cwd(),
            'docs',
            liveImages[vp].replace(/^\.\//, '')
          );
          let is404 = false;
          if (fs.existsSync(fsPath)) {
            const size = fs.statSync(fsPath).size;
            if (
              [8736, 9822, 19110, 18252, 21912, 10367, 32360].includes(size)
            ) {
              is404 = true;
            }
          }

          // Check corresponding HTML file in snapshots for 404 markers
          const e2eHtml = e2eSnapshot.replace('.png', '.html');
          if (!is404 && fs.existsSync(e2eHtml)) {
            try {
              const htmlContent = fs.readFileSync(e2eHtml, 'utf8');
              if (
                htmlContent.includes('Page Not Found') ||
                htmlContent.includes('Page not found') ||
                htmlContent.includes('404 - Page Not Found')
              ) {
                is404 = true;
              }
            } catch (err) {
              console.warn(
                `[WARN] Failed to read HTML file ${e2eHtml}:`,
                err.message
              );
            }
          }

          // Status priority (highest wins):
          // 1. 🔴 Failed (Test)   — Playwright reported status: 'failed'
          // 2. 🔴 Failed (404)    — page HTML contains 404 markers
          // 3. ⚠️ Blank/Anomaly  — verify-snapshots.js pixel analysis
          // 4. ❌ Diff %          — verify-snapshots.js baseline regression
          // 5. 🟢 Passed          — Playwright reported status: 'passed'
          // 6. ⏭️ Skipped         — Playwright reported status: 'skipped'
          // 7. ⚠️ Unverified      — no Playwright result and no PNG file
          const pwKey = `${fragMetadata.name}-${vp}`;
          const pwResult = playwrightResultsMap[pwKey];
          if (pwResult) matchedResultCount++;

          if (pwResult && pwResult.status === 'failed') {
            // Highest priority: actual Playwright test failure
            const errDetail = pwResult.error
              ? `<br><small>${pwResult.error.replace(/[`*_<>]/g, ' ').substring(0, 120)}...</small>`
              : '';
            liveImages[vp + '_status'] = `<br>🔴 **Failed (Test)**${errDetail}`;
          } else if (is404) {
            liveImages[vp + '_status'] = '<br>🔴 **Failed (404 Page)**';
          } else if (
            visualAnalysis &&
            visualAnalysis.results &&
            visualAnalysis.results[liveFileName]
          ) {
            const analysisResult = visualAnalysis.results[liveFileName];
            if (analysisResult.status === 'anomaly') {
              liveImages[vp + '_status'] = '<br>⚠️ **Blank/Solid Color**';
            } else if (analysisResult.status === 'regression') {
              const diffFileName = `${safeCollectionName}-${safeFragmentName}-${vp}-diff.png`;
              liveImages[vp + '_status'] =
                `<br>❌ **Diff: ${analysisResult.diffPercentage.toFixed(1)}%**`;
            } else if (pwResult && pwResult.status === 'passed') {
              liveImages[vp + '_status'] = '<br>🟢 **Passed**';
            } else if (pwResult && pwResult.status === 'skipped') {
              liveImages[vp + '_status'] = '<br>⏭️ **Skipped**';
            } else {
              liveImages[vp + '_status'] = '<br>🟢 **Passed**';
            }
          } else if (pwResult && pwResult.status === 'passed') {
            liveImages[vp + '_status'] = '<br>🟢 **Passed**';
          } else if (pwResult && pwResult.status === 'skipped') {
            liveImages[vp + '_status'] = '<br>⏭️ **Skipped**';
          } else if (hasPlaywrightResults && previousStatuses[liveFileName]) {
            // Results exist but not for this fragment/viewport, so it was simply
            // outside the run's filter. Keep what was last recorded rather than
            // discarding a real result (Issue #214).
            liveImages[vp + '_status'] = previousStatuses[liveFileName];
            carriedForwardCount++;
          } else if (hasPlaywrightResults) {
            // No current result and nothing previously recorded — genuinely unknown.
            console.warn(
              `[WARN] No Playwright result found for key: '${pwKey}'. Marking as Unverified.`
            );
            liveImages[vp + '_status'] = '<br>⚠️ **Unverified**';
          } else if (fs.existsSync(fsPath)) {
            // Legacy fallback: no Playwright results file at all — use file existence
            liveImages[vp + '_status'] = '<br>🟢 **Passed**';
          } else {
            liveImages[vp + '_status'] = '<br>⚠️ **Unverified**';
          }
        }
      });

      let fallbackPath = '';
      if (fs.existsSync(manualImg)) {
        fallbackPath = `./images/${fragSafeName}.png`;
      } else if (fs.existsSync(path.join(fragRoot, 'screenshot.png'))) {
        fallbackPath = path
          .relative(DOCS_DIR, path.join(fragRoot, 'screenshot.png'))
          .replace(/\\/g, '/');
      }

      if (Object.keys(liveImages).length > 0) {
        if (fallbackPath) {
          markdown += `#### Original Design\n<img src="${fallbackPath}" width="350" alt="Original Image">\n\n`;
        }
        if (liveImages.desktop) {
          const status = liveImages.desktop_status || '';
          markdown += `#### Desktop (1920px) ${status}\n<img src="${liveImages.desktop}" width="100%" alt="Desktop">\n\n`;
        }

        if (liveImages.tablet || liveImages.mobile) {
          markdown += `| Tablet (768px) | Mobile (375px) |\n| :---: | :---: |\n|`;
          if (liveImages.tablet) {
            const status = liveImages.tablet_status || '';
            markdown += ` <img src="${liveImages.tablet}" width="350" alt="Tablet">${status} |`;
          } else {
            markdown += ` N/A |`;
          }
          if (liveImages.mobile) {
            const status = liveImages.mobile_status || '';
            markdown += ` <img src="${liveImages.mobile}" width="175" alt="Mobile">${status} |\n\n`;
          } else {
            markdown += ` N/A |\n\n`;
          }
        }
      } else {
        if (fallbackPath) {
          markdown += `<img src="${fallbackPath}" width="350" alt="${fragMetadata.name}">\n\n`;
        } else {
          markdown += `*No image available*\n\n`;
        }
      }

      const collectionFolder = path.basename(path.dirname(collectionDir));
      const docFile1 = path.join(
        DOCS_DIR,
        'fragments',
        collectionFolder,
        `${fragSafeName}.md`
      );
      const docFile2 = path.join(
        DOCS_DIR,
        'fragments',
        collectionFolder,
        `${safeFragmentName}.md`
      );
      const rootDocFile1 = path.join(DOCS_DIR, `${fragSafeName}.md`);
      const rootDocFile2 = path.join(DOCS_DIR, `${safeFragmentName}.md`);

      if (fs.existsSync(docFile1)) {
        const url = `./fragments/${collectionFolder}/${fragSafeName}.md`
          .replace(/\(/g, '%28')
          .replace(/\)/g, '%29');
        markdown += `[Detailed Documentation](${url})\n\n`;
      } else if (fs.existsSync(docFile2)) {
        const url = `./fragments/${collectionFolder}/${safeFragmentName}.md`
          .replace(/\(/g, '%28')
          .replace(/\)/g, '%29');
        markdown += `[Detailed Documentation](${url})\n\n`;
      } else if (fs.existsSync(rootDocFile1)) {
        const url = `./${fragSafeName}.md`
          .replace(/\(/g, '%28')
          .replace(/\)/g, '%29');
        markdown += `[Detailed Documentation](${url})\n\n`;
      } else if (fs.existsSync(rootDocFile2)) {
        const url = `./${safeFragmentName}.md`
          .replace(/\(/g, '%28')
          .replace(/\)/g, '%29');
        markdown += `[Detailed Documentation](${url})\n\n`;
      } else {
        console.warn(
          `[WARN] No documentation file found for fragment: ${fragMetadata.name} in gallery`
        );
      }

      markdown += `--- \n\n`;
    });
  });

  // A loaded results file that matches nothing is a bug signal — most likely a
  // key-format drift between the test titles and this lookup. Never let the
  // carry-forward absorb it, or every fragment silently republishes its old
  // status (#254).
  if (hasPlaywrightResults && matchedResultCount === 0) {
    console.error(
      `[ERROR] Loaded ${Object.keys(playwrightResultsMap).length} Playwright ` +
        `results but none matched a fragment/viewport key. The gallery would ` +
        `republish stale statuses, so it has not been updated. This usually ` +
        `means the test title format changed — see #254.`
    );
    throw new Error(
      'Playwright results loaded but no fragment/viewport keys matched'
    );
  }

  if (carriedForwardCount > 0) {
    console.log(
      `Carried forward ${carriedForwardCount} previously recorded status(es) for ` +
        `fragment/viewport combinations outside this run's scope. ` +
        `Run the full suite to refresh them.`
    );
  }

  return markdown.trim() + '\n';
}

// If run directly
if (require.main === module) {
  const content = generateGallery();
  fs.writeFileSync(GALLERY_FILE, content);
  console.log(`Successfully generated gallery at: ${GALLERY_FILE}`);
}

module.exports = { generateGallery };

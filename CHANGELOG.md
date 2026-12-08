# Changelog

All notable changes to this project are documented in this file. Release notes
for each tag are also generated on the
[Releases](https://github.com/peterrichards-lr/liferay-fragments/releases)
page.

## [Unreleased]

### Changed

- The library now focuses on content and presentation fragments edited in the
  page editor, split into a curated **core** and **best-effort** fragments. The
  README has a Collections table with a Status column and a Maintenance model
  section. `core-fragments.json` is the source of truth for the core list.
- A fragment is core when the readiness audit in `todo.md` marks it YES for
  Docs, i18n and Func. Validated and it has a committed, real thumbnail,
  giving 38 core fragments. Shared placeholders, blank captures, loading
  skeletons and generated name cards do not count as thumbnails. Fragments
  already named "(DEPRECATED)" are best effort.
- Fragment thumbnails (`thumbnail.png`) are no longer gitignored. Seven real
  thumbnails that previously existed only in local checkouts are now
  committed.
- The E2E suite (`e2e.yml`) now tests core fragments only (set the `scope`
  input to `all` to test everything). It runs monthly and on demand, and no
  longer runs when a release tag is pushed.
- E2E now runs on a GitHub-hosted runner (`e2e-hosted.yml`): LDM starts
  Liferay locally in Docker, with no AWS, EC2 or SSH. It runs monthly and on
  demand, reads the DXP licence from the `DXP_LICENSE_XML` secret, never runs
  on pull requests, and reports peak memory and disk use. The EC2-based
  `e2e.yml` is now manual only and will be removed once EC2 is retired.
- CI (`ci.yml`) now runs the unit tests and the fragment build as well as lint.
- E2E runs record deploy diagnostics on every run: LDM and Liferay versions,
  extra OSGi modules, `deploy/` listings after the copy, after the settle wait
  and after the tests, and the Liferay log with its auto-deploy and
  fragment-import lines. The global setup also checks the Guest site and stops
  the run when no fragment collections are registered. `e2e-hosted.yml` gains
  a `liferay_tag` input.

### Removed

- The EC2-based E2E workflow (`e2e.yml`) and the remote-node support in
  `test-runner.sh` (`--node`, SSH copy and SSH tunnel, EC2 power wake and
  sleep). E2E runs only on GitHub-hosted runners with local LDM
  (`e2e-hosted.yml`), which passed all 114 tests on `2026.q1.12-lts` and
  `2026.q1.15-lts`.
- The node power manager (`node-power-manager.yml`, `scripts/node_power.sh`,
  `scripts/manage_target_nodes.py` and `.node-power-config.json`). It woke
  and slept the EC2 E2E nodes, which this repository no longer uses. The
  nodes themselves are unchanged.

### Fixed

- The deprecated **Content Map** fragment declared options that did nothing:
  Fit Map to Markers, Google Map ID, the info window trigger and close delay,
  navigation, open in new tab, the custom display page and debug mode. They
  now work on both OpenStreetMap and Google Maps. Custom category markers,
  web content info templates and the error-handler debug switch are removed.
  Google Maps now uses advanced markers and a URL-encoded key, Leaflet and
  Google load once per page, and each setting appears only when it has an
  effect. Titles and descriptions always render as text.

- The E2E collection seeder created the **Dynamic Collection Slider**'s
  collection as dynamic (`type: 0`) while adding hand-picked items, which
  only a manual collection (`type: 1`) accepts. No items were linked and the
  slider's content-set request returned HTTP 400. The seeder now creates a
  manual collection and logs any item it cannot add.
- The four core **Aura** fragments were missing from their E2E test pages.
  The Aura collection carries `resources`, so it deploys to the Guest site,
  and Liferay silently drops a Guest fragment placed on a page in another
  site. The E2E setup now creates test pages for Guest-scoped collections in
  the Guest site, and the teardown deletes them.
- Three core fragments threw JavaScript errors in the hosted E2E run:
  - **Meter Reading** used a nested `<form>`, which browsers drop because
    the fragment sits inside the form container's own `<form>`. It now uses
    a `<div>` and handles the submit button and Enter key itself, so a
    reading never submits the surrounding Liferay form.
  - **Banner Video** called `JSON.parse` on the video setting, which current
    Liferay passes as an object. It now accepts an object or a JSON string.
  - **Dynamic Collection Slider** had a stray closing brace (a syntax error),
    so it never loaded its collection items.
- Two core E2E tests failed because their fragment is hidden until
  configured or by design, not because the fragment was broken:
  - **Conditional Content** shows an outcome only when its outcome value
    matches. The test page now sets the value to `approved` and checks that
    the approved content renders.
  - **Hidden Relationship** renders only hidden inputs. Its test now sets
    the new `verification.expectHidden` option, which checks that the
    fragment and its inputs are on the page without expecting them to be
    visible.
- The **Tracker** E2E test placed an empty tracker, which has no size, so
  it failed as hidden. The test page now fills it with three Tracker Step
  fragments (complete, active, pending) and requires all three to render.
- The `logo` header fragment failed to render (HTTP 500 when a page used it)
  when its link was enabled, which is the default, but no link URL was set:
  `configuration.linkUrl` was null in FreeMarker. Optional text and URL
  fields now fall back to an empty string. This blocked E2E setup at the
  `upper-header-layout` page.
- Hosted E2E runs registered no fragment collections because Liferay never
  picked up the ZIPs: the runner copied them into `deploy/` as uid 1001 with
  mode 644, and Liferay (uid 1000) skips files it cannot write ("Unable to
  write …"). `test-runner.sh` now makes each staged file writable.
- The docs gave `2026.q1.11-lts` as the fix for LPD-91054. Jira records the
  fix in `2026.Q1.12` and `2026.Q3.0`. Auto-deploy is verified on
  `2026.q1.12-lts` and `2026.q1.15-lts`: hosted E2E runs on both pass.

### Deprecated

- Content Map, Data Grid Inline Editing, Interactive Floorplan, Dashboard
  Container and Dashboard Filter are deprecated and have moved to
  `deprecated/`, keeping their collection structure. They are superseded by a
  client-extension widget kit and are no longer built, deployed, linted, tested
  or shown in the gallery. See `deprecated/README.md`.

<!-- markdownlint-disable MD049 -->

---

_Last Updated: 2026-12-03_ | _Last Reviewed: 2026-12-03_

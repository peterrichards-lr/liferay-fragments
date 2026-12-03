# Deprecated Fragments

The fragments in this folder are **deprecated and no longer maintained**.

This library is focused on content and presentation fragments that people edit
in the page editor. Data and app widgets such as maps, editable grids, floor
plans and dashboards are being superseded by a client-extension widget kit,
which is a better fit for that kind of component.

The fragments are kept here, with their original collection structure, so that
existing sites can still find the source. They are:

| Fragment                 | Former path                                                |
| :----------------------- | :--------------------------------------------------------- |
| Content Map              | `content/main/content-map`                                 |
| Data Grid Inline Editing | `advanced-object-data/main/data-grid-inline-editing`       |
| Interactive Floorplan    | `advanced-object-data/main/interactive-floorplan`          |
| Dashboard Container      | `dashboard-components/main/dashboard-container`            |
| Dashboard Filter         | `dashboard-components/main/dashboard-filter`               |

## What deprecated means here

- They are **not built**: `create-fragment-zips.sh` skips this folder, so no
  ZIPs or language client extensions are produced for them, and
  `deploy-fragment-zips.sh` will not deploy them.
- They are **not linted, tested or included in the gallery**: the linter, the
  E2E suite, the gallery generator and CI all ignore this folder.
- They receive **no fixes or updates**, including for new Liferay versions.

Their documentation has moved with them to [`docs/`](./docs/).

If you still rely on one of them, you can import it manually from this folder,
or copy it into your own project and maintain it there.

<!-- markdownlint-disable MD049 -->

---

_Last Updated: 2026-12-03_ | _Last Reviewed: 2026-12-03_

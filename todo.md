# TODO: Identified Issues and Improvements

This list contains bugs, potential issues, and suggested improvements identified
during the initial repository review.

## Fragment Readiness Audit

This table summarizes the status of documentation, language properties, visual
thumbnails, gallery inclusion, and functional validation for each fragment.

| Collection / Fragment                 | Status      | Docs | i18n | Thumb | Visual | Gallery | Func. Validated |
| :------------------------------------ | :---------- | :--- | :--- | :---- | :----- | :------ | :-------------- |
| **Aura Design System**                | Best effort | YES  | YES  | PART  | YES    | PART    | YES             |
| - aura-final-cta                      | Core        | YES  | YES  | YES   | YES    | PART    | YES             |
| - aura-lookbook                       | Core        | YES  | YES  | YES   | YES    | PART    | YES             |
| - aura-product-gallery                | Core        | YES  | YES  | YES   | YES    | PART    | YES             |
| - aura-scoped-container               | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - aura-usp-grid                       | Core        | YES  | YES  | YES   | YES    | PART    | YES             |
| **Commerce**                          | Best effort | YES  | YES  | PART  | YES    | YES     | YES             |
| - dynamic-badge-overlay               | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - purchased-products                  | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| **Conditional Content**               | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| **Content**                           | Best effort | YES  | YES  | PART  | PART   | PART    | YES             |
| - service-card                        | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - service-icon                        | Core        | YES  | YES  | YES   | NO     | NO      | YES             |
| - service-link-button                 | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| **Date Display**                      | Best effort | YES  | YES  | YES   | YES    | YES     | YES             |
| - date-display-collection-display     | Best effort | YES  | YES  | YES   | YES    | YES     | YES             |
| - date-display-static                 | Best effort | YES  | YES  | YES   | YES    | YES     | YES             |
| **Finance**                           | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - loan-application-calculator         | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - loan-calculator                     | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| **Form Fragments**                    | Best effort | YES  | YES  | PART  | PART   | NO      | YES             |
| - address-autocomplete                | Best effort | ?    | ?    | NO    | ?      | NO      | ?               |
| - autocomplete-(object)               | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - autocomplete-(picklist)             | Core        | YES  | YES  | YES   | YES    | NO      | YES             |
| - color-swatches                      | Best effort | ?    | ?    | NO    | ?      | NO      | ?               |
| - confirmation-field                  | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - currency-input                      | Best effort | ?    | ?    | NO    | ?      | NO      | ?               |
| - file-drop-zone                      | Best effort | ?    | ?    | YES   | ?      | NO      | ?               |
| - hidden-relationship                 | Core        | YES  | YES  | YES   | YES    | NO      | YES             |
| - image-choice                        | Best effort | ?    | ?    | NO    | ?      | NO      | ?               |
| - listbox-multiselect                 | Core        | YES  | YES  | YES   | YES    | NO      | YES             |
| - otp-input                           | Best effort | ?    | ?    | NO    | ?      | NO      | ?               |
| - password-strength                   | Best effort | ?    | ?    | NO    | ?      | NO      | ?               |
| - range                               | Core        | YES  | YES  | YES   | YES    | NO      | YES             |
| - segmented-numeric                   | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - signature-pad                       | Best effort | ?    | ?    | NO    | ?      | NO      | ?               |
| - star-rating                         | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - submit-button                       | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - toggle-switch                       | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - url-populated-hidden-relationship   | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - user-field                          | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| **Forms**                             | Best effort | YES  | YES  | PART  | PART   | PART    | YES             |
| - form-populator                      | Best effort | YES  | YES  | YES   | YES    | YES     | YES             |
| - form-session-id                     | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - generate-form-session-id            | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - masthead-call-to-action-form-header | Core        | YES  | YES  | YES   | -      | NO      | YES             |
| - redirect-page                       | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - refresh-page                        | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| **Gemini Generated**                  | Best effort | YES  | YES  | PART  | PART   | PART    | YES             |
| - activity-heatmap                    | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - ai-chat-ui                          | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - animated-metric-counter             | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - dynamic-collection-slider           | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - dynamic-object-gallery              | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - interactive-event-timeline          | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - interactive-wizard                  | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - meta-object-form                    | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - meta-object-record-view             | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - meta-object-table                   | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - modern-parallax-hero                | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - pricing-comparison-grid             | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - radial-kpi-gauge                    | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - search-overlay                      | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - object-linked-chart                 | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| **Header Components**                 | Best effort | YES  | YES  | PART  | PART   | YES     | YES             |
| - customer-registration               | Best effort | YES  | YES  | DEPR  | DEPR   | NO      | YES             |
| - linear-gradient-container           | Best effort | YES  | YES  | DEPR  | DEPR   | NO      | YES             |
| - linear-gradient-container-(custom)  | Core        | YES  | YES  | YES   | YES    | NO      | YES             |
| - login-and-user-menu                 | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - login-card                          | Best effort | YES  | YES  | DEPR  | DEPR   | NO      | YES             |
| - logo                                | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - lower-header-layout                 | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - navigation                          | Best effort | YES  | YES  | DEPR  | DEPR   | YES     | YES             |
| - search-bar                          | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - search-button                       | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - site-name                           | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - upper-header-layout                 | Core        | YES  | YES  | YES   | YES    | NO      | YES             |
| - user-bar                            | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| **Hero Assets**                       | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - hero-video                          | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - overlay-background                  | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| **Interactive Media**                 | Best effort | YES  | YES  | PART  | NO     | NO      | YES             |
| - scratch-off-promo-card              | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - video-hotspots                      | Core        | YES  | YES  | YES   | NO     | NO      | YES             |
| **Layout Components**                 | Core        | YES  | YES  | YES   | PART   | YES     | YES             |
| - card-content                        | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - primary-card                        | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - secondary-card                      | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| **Master Page Bg Colour**             | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| **Meter Reading**                     | Core        | YES  | YES  | YES   | YES    | NO      | YES             |
| **Miscellaneous**                     | Best effort | YES  | YES  | PART  | PART   | NO      | YES             |
| - back-button                         | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - custom-tabs                         | Core        | YES  | YES  | YES   | NO     | NO      | YES             |
| - customer-registration               | Best effort | YES  | YES  | DEPR  | DEPR   | NO      | YES             |
| - dynamic-copyright                   | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - hide-control-menu                   | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - icon-button                         | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - launch-analytics-cloud              | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - modify-my-profile-link              | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - my-dashboard-link                   | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - trigger-ray                         | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| **Objects**                           | Best effort | YES  | YES  | NO    | PART   | NO      | YES             |
| - audit-button                        | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - comment                             | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| - public-comments                     | Best effort | YES  | YES  | NO    | YES    | NO      | YES             |
| **Populated Form Fields**             | Best effort | YES  | YES  | PART  | YES    | YES     | YES             |
| - populate-select                     | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - populated-range                     | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - store-default-value                 | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - store-form-field-values             | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - text-derived-value                  | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| **Profile**                           | Best effort | YES  | YES  | PART  | YES    | YES     | YES             |
| - customer-profile                    | Best effort | YES  | YES  | YES   | YES    | YES     | YES             |
| - pdf-export                          | Best effort | YES  | YES  | DEPR  | DEPR   | YES     | YES             |
| - pdf-export-(dashboard)              | Best effort | YES  | YES  | DEPR  | DEPR   | YES     | YES             |
| - profile-detail                      | Best effort | YES  | YES  | DEPR  | DEPR   | YES     | YES             |
| - profile-detail-(dashboard)          | Best effort | YES  | YES  | DEPR  | DEPR   | YES     | YES             |
| - profile-summary                     | Best effort | YES  | YES  | DEPR  | DEPR   | YES     | YES             |
| - profile-summary-(dashboard)         | Best effort | YES  | YES  | DEPR  | DEPR   | YES     | YES             |
| **Pulse**                             | Best effort | YES  | YES  | PART  | PART   | NO      | YES             |
| - campaign-initialiser                | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - cookie-sniffer                      | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - custom-event-listener               | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - pulse-button                        | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| **Remote App Utilities**              | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| - liferay-iframer                     | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| **Responsive Menus**                  | Best effort | YES  | YES  | PART  | PART   | YES     | YES             |
| - logo-zone                           | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| - responsive-menu                     | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - responsive-side-menu                | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - zone-layout                         | Best effort | YES  | YES  | -     | -      | NO      | YES             |
| **Tracker**                           | Best effort | YES  | YES  | PART  | YES    | YES     | YES             |
| - tracker                             | Core        | YES  | YES  | YES   | YES    | YES     | YES             |
| - tracker-step                        | Best effort | YES  | YES  | NO    | YES    | YES     | YES             |
| **User Account**                      | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - my-rights                           | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - ping                                | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - who-am-i                            | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| **Widget Modifiers**                  | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - alerts-modifier                     | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| **Modern Intranet**                   | Best effort | YES  | YES  | PART  | PART   | NO      | YES             |
| - welcome-banner                      | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - app-launcher                        | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - stat-card                           | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - news-hero                           | Core        | YES  | YES  | YES   | NO     | NO      | YES             |
| - intranet-feed                       | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |
| - file-repository-list                | Core        | YES  | YES  | YES   | NO     | NO      | YES             |
| - course-progress-card                | Best effort | YES  | YES  | NO    | NO     | NO      | YES             |

**Status** follows the maintenance model in [README.md](./README.md#maintenance-model).
A fragment is **Core** when it is YES for Docs, i18n, Thumb and Func.
Validated; everything else is **Best effort**. A collection is Core only when
all of its fragments are. The list of core fragments is kept in
[`core-fragments.json`](./core-fragments.json), which drives the E2E scope and
is checked by `scripts/tests/core-fragments.test.js`.

- **Thumb is YES only for a committed, real thumbnail**: a screenshot of the
  fragment. Shared placeholder images, blank or empty captures, loading
  skeletons and generated "name cards" (collection, name and "Type:
  Component" on a dark card) count as NO. Thumbnails were reviewed visually on
  2026-12-03; the MD5 hashes of placeholders and of rejected thumbnails on
  formerly core fragments are listed in `core-fragments.json` and checked by
  the unit test. Replacing these with real screenshots is the main step for
  promoting a best-effort fragment to core.
- **Already-deprecated fragments** (named "(DEPRECATED)" in `fragment.json`)
  are Best effort regardless of their other columns.
- **`?` means not yet audited.** The eight newer form-fragments have not been
  through this audit.
- **Moved to [`deprecated/`](./deprecated/README.md)** and removed from this
  table: content-map, data-grid-inline-editing, interactive-floorplan,
  dashboard-container and dashboard-filter. `layout-components/grid-column` was
  removed because it no longer exists.

## Active Work & Issue Tracking

All historical migration, schema normalization and singleton enforcement tasks have been completed. Thumbnail generation is incomplete: see the placeholder note above. Active issues, features, and technical debt items are tracked live via GitHub Issues:

- **Active GitHub Issues**: Run `gh issue list` or see [Issues](https://github.com/peterrichards-lr/liferay-fragments/issues).
- **Session Scratchpad**: Active in-flight objectives are recorded in `.agent-state.md`.

<!-- markdownlint-disable MD049 -->

---

_Last Updated: 2026-12-03_ | _Last Reviewed: 2026-12-03_

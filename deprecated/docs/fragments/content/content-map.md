# Content Map

> [!WARNING]
> This fragment is deprecated and is not built, linted or tested by CI. See
> [`deprecated/README.md`](../../../README.md).

## Overview

The **Content Map** fragment places the items of a Liferay collection on a
map. It reads the collection through the headless delivery API and shows one
marker per item that has coordinates. It works with OpenStreetMap (Leaflet,
no account needed) or Google Maps (API key needed), and every option behaves
the same on both providers unless it is Google-only.

![Content Map](../../../../docs/images/content-map.png)

## Configuration

### Collection

- **Collection**: the collection to map. Enter its numeric ID, its key, its
  UUID or its name. A name is converted to a key by lower-casing it and
  replacing spaces with hyphens (`My Places` becomes `my-places`). Keys, UUIDs
  and names are looked up in the current site.

Each item needs coordinates, from either:

- a **Geolocation** field, at the top level or inside a field set, or
- two fields named `latitude` and `longitude` (their field references).

Items without valid coordinates are skipped. In the page editor, a notice says
how many were skipped; with **Debug Mode** on, it also says which.

The marker title is the item's `title` field if it has one, otherwise the web
content title. The info window description is the item's `description` field
if it has one, otherwise the web content description. Both are shown as plain
text: any markup in them is displayed as text, never run.

### Map

- **Fit Map to Markers** (default on): centres and zooms the map so that every
  marker is visible. A single marker is shown at zoom 15. With no markers, the
  map shows the whole world.
- **Centre Latitude**, **Centre Longitude** and **Zoom**: shown only when
  **Fit Map to Markers** is off, and used only then. Latitude must be between
  -90 and 90, longitude between -180 and 180, and zoom between 0 and 19;
  out-of-range values fall back to latitude 20, longitude 0 and zoom 2.

### Map Provider

- **Map Provider**: OpenStreetMap or Google Maps.
- **Google Maps API Key** (Google only): your Maps JavaScript API key. If it
  is empty, the map uses OpenStreetMap, and the page editor shows a notice.
  If Google rejects the key, the fragment shows a notice on the page.
- **Google Map ID** (Google only, default `DEMO_MAP_ID`): the Map ID of a map
  style from the Google Cloud console. Google's advanced markers need a Map
  ID, and `DEMO_MAP_ID` is enough for testing.

When two Content Maps on one page use Google Maps, the API is loaded once,
with the first map's key. Leaflet is also loaded only once per page.

### Info Window

- **Show Info Window On**: how a visitor opens a marker's info window.
  - **Hover**: pointing at or tabbing to the marker opens it. On touch
    screens, a tap opens it.
  - **Click** (default): clicking the marker, or pressing Enter on it, opens
    it.
  - **Never**: markers have no info window.
- **Close Delay (ms)** (Hover only, default 200): how long the info window
  stays open after the pointer leaves the marker. Moving the pointer into the
  info window keeps it open.

### Navigation

- **Open Display Page on Click**: clicking a marker opens the item's display
  page. If **Show Info Window On** is **Click**, the click opens the info
  window instead, and the title in it links to the display page.
- **Open in New Tab**: opens the display page in a new tab.
- **Use a Custom Display Page URL**: opens your own URL instead of the item's
  default display page, which is `<site URL>/w/<friendly URL>`. The default
  link only works when the item's structure has a default display page
  template; without one, Liferay returns a 404.
- **Display Page URL**: the URL to open. `{id}` is replaced with the web
  content ID, for example `/web/guest/location?id={id}`. Only `http`, `https`
  and relative URLs are used.

These options are shown only when **Open Display Page on Click** is on. In the
page editor, clicking a marker never leaves the page: the marker flashes
instead.

### Troubleshooting

- **Debug Mode**: logs the configuration, each request, the loaded items and
  any skipped items to the browser console, and adds technical details to
  the error messages shown on the page.

## Usage

1. Create a web content structure with a Geolocation field, or with
   `latitude` and `longitude` fields.
2. Create web content items with that structure.
3. Create a collection of those items. It can be manual or dynamic.
4. Add the **Content Map** fragment to a page and enter the collection in its
   configuration.

### Guest access

Guests can only see the markers if they can read the collection through the
headless API. Create a Service Access Policy with the signature that matches
how the collection is identified:

- ID:
  `com.liferay.headless.delivery.internal.resource.v1_0.ContentSetElementResourceImpl#getContentSetContentSetElementsPage`
- Key or name:
  `com.liferay.headless.delivery.internal.resource.v1_0.ContentSetElementResourceImpl#getSiteContentSetByKeyContentSetElementsPage`
- UUID:
  `com.liferay.headless.delivery.internal.resource.v1_0.ContentSetElementResourceImpl#getSiteContentSetByUuidContentSetElementsPage`

Without the policy, guests see the map without markers and the message "The
map's locations couldn't be loaded."

![Service Access Policy](../../../../docs/images/content-map-service-access-policy.png)

### Removed options

Earlier versions had options for custom category markers, web content
templates in the info window, and a separate error-handler debug switch. They
have been removed. Pages that still store those settings keep working; the
settings are ignored.

<!-- markdownlint-disable MD049 -->

---

_Last Updated: 2026-12-08_ | _Last Reviewed: 2026-12-08_

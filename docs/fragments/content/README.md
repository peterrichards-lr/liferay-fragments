# Content Fragments

This collection includes fragments for displaying content from Liferay
structures, with a focus on Service-oriented displays.

> [!NOTE]
> The Content Map fragment has moved to `deprecated/` and is no longer
> maintained. See [`deprecated/README.md`](../../../deprecated/README.md).

## Service Card

A visually appealing card designed to display information from a Service content
structure. It supports dynamic background colors, customizable icons, and
optional debug logging.

## Service Icon

Similar to the Service Card, but focuses on an icon-centric display. It can pull
icon information directly from the mapped content structure or use a default
symbol defined in the configuration.

## Service Link Button

A dynamic button that changes its label and behavior based on the user's
authentication status.

- **Signed In**: Displays "Go to Service" and links to the service URL.
- **Guest**: Displays "Login for Service" and redirects the user to the login
  page.

<!-- markdownlint-disable MD049 -->

---

_Last Updated: 2026-12-03_ | _Last Reviewed: 2026-12-03_

const initContentMap = () => {
  const rootElement = fragmentElement.querySelector('.content-map');
  const mapElement = fragmentElement.querySelector('.lfr-map');
  const loadingElement = fragmentElement.querySelector('.content-map-loading');
  const noticeElement = fragmentElement.querySelector('.content-map-notice');

  if (!rootElement || !mapElement) return;

  // ─── Constants ────────────────────────────────────────────────────────────

  const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  const GOOGLE_JS = 'https://maps.googleapis.com/maps/api/js';
  const GOOGLE_CALLBACK = '__lfrContentMapGoogleReady';

  // Used when auto-fit is on but there is nothing to fit to.
  const WORLD_CENTER = { lat: 20, lng: 0 };
  const WORLD_ZOOM = 2;

  // Fitting to a single marker would zoom all the way in.
  const MAX_FIT_ZOOM = 15;
  const MAX_ZOOM = 19;

  const PAGE_SIZE = 100;
  const MAX_PAGES = 20;

  const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const isEditMode = layoutMode === 'edit';
  const isViewMode = layoutMode === 'view';

  // ─── Configuration ────────────────────────────────────────────────────────

  const toBoolean = (value, fallback) => {
    if (value === true || value === 'true') return true;
    if (value === false || value === 'false') return false;
    return fallback;
  };

  const toNumber = (value, fallback, min, max) => {
    const number = parseFloat(value);
    if (!Number.isFinite(number) || number < min || number > max) {
      return fallback;
    }
    return number;
  };

  const toText = (value) => (value === undefined || value === null ? '' : String(value).trim());

  const navigateOnClick = toBoolean(configuration.navigateOnClick, false);
  const trigger = ['hover', 'click', 'none'].includes(
    configuration.infoWindowTrigger
  )
    ? configuration.infoWindowTrigger
    : 'click';

  const config = {
    autoFitBounds: toBoolean(configuration.autoFitBounds, true),
    center: {
      lat: toNumber(configuration.mapCenterLat, WORLD_CENTER.lat, -90, 90),
      lng: toNumber(configuration.mapCenterLong, WORLD_CENTER.lng, -180, 180),
    },
    closeDelay: Math.round(
      toNumber(configuration.infoWindowCloseDelay, 200, 0, 10000)
    ),
    // The field is misspelled, but existing pages store it under this name.
    collection: toText(configuration.collectionIdentier),
    customDisplayPageUrl:
      navigateOnClick && toBoolean(configuration.useCustomDisplayPage, false)
        ? toText(configuration.displayPageTemplateUrl)
        : '',
    debug: toBoolean(configuration.enableDebug, false),
    googleApiKey: toText(configuration.googleApiKey),
    googleMapId: toText(configuration.googleMapId) || 'DEMO_MAP_ID',
    navigateOnClick,
    openInNewTab:
      navigateOnClick && toBoolean(configuration.openInNewTab, false),
    provider: configuration.mapProvider === 'google' ? 'google' : 'osm',
    trigger,
    zoom: Math.round(toNumber(configuration.mapZoom, WORLD_ZOOM, 0, MAX_ZOOM)),
  };

  const debug = (...args) => {
    if (config.debug) {
      console.debug('[Content Map]', ...args);
    }
  };

  debug('configuration', { ...config, googleApiKey: config.googleApiKey ? '(set)' : '' });

  // ─── Page feedback ────────────────────────────────────────────────────────

  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  // Notices are built with escapeHtml because their details can contain
  // server responses. Content values are never passed through innerHTML.
  // Each notice is its own alert, so a later one never hides an earlier one.
  const showNotice = (message, { detail = '', level = 'info' } = {}) => {
    if (!noticeElement) return;
    let html = escapeHtml(message);
    if (config.debug && detail) {
      html += `<small>${escapeHtml(detail)}</small>`;
    }
    const alert = document.createElement('div');
    alert.className = `alert alert-${level}`;
    alert.innerHTML = html;
    noticeElement.appendChild(alert);
    noticeElement.hidden = false;
  };

  const revealMap = () => {
    if (loadingElement) loadingElement.style.display = 'none';
    mapElement.style.visibility = 'visible';
  };

  const flash = (element) => {
    if (!element) return;
    element.classList.add('content-map-flash');
    setTimeout(() => element.classList.remove('content-map-flash'), 300);
  };

  // ─── Script loading (shared by every Content Map on the page) ────────────

  const loadScriptOnce = (src) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === 'true') return Promise.resolve();
      return new Promise((resolve, reject) => {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () =>
          reject(new Error(`Failed to load ${src}`))
        );
      });
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.addEventListener('load', () => {
        script.dataset.loaded = 'true';
        resolve();
      });
      script.addEventListener('error', () => {
        script.remove();
        reject(new Error(`Failed to load ${src}`));
      });
      document.head.appendChild(script);
    });
  };

  const loadLeaflet = () => {
    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS;
      document.head.appendChild(link);
    }
    if (window.L && window.L.map) return Promise.resolve();
    if (!window.__lfrContentMapLeaflet) {
      window.__lfrContentMapLeaflet = loadScriptOnce(LEAFLET_JS).catch(
        (error) => {
          window.__lfrContentMapLeaflet = null;
          throw error;
        }
      );
    }
    return window.__lfrContentMapLeaflet;
  };

  const loadGoogleMaps = (apiKey) => {
    if (window.google && window.google.maps && window.google.maps.importLibrary) {
      return Promise.resolve();
    }
    if (!window.__lfrContentMapGoogle) {
      window.__lfrContentMapGoogle = new Promise((resolve, reject) => {
        window[GOOGLE_CALLBACK] = () => resolve();
        const params = new URLSearchParams({
          callback: GOOGLE_CALLBACK,
          key: apiKey,
          libraries: 'marker',
          loading: 'async',
        });
        const script = document.createElement('script');
        script.src = `${GOOGLE_JS}?${params.toString()}`;
        script.async = true;
        script.addEventListener('error', () => {
          script.remove();
          window.__lfrContentMapGoogle = null;
          reject(new Error('Failed to load the Google Maps script'));
        });
        document.head.appendChild(script);
      });
    } else {
      debug('Google Maps is already loading; reusing it (first API key wins)');
    }
    return window.__lfrContentMapGoogle;
  };

  // Google calls this global when it rejects the API key. Keep any handler
  // that another script or Content Map already installed.
  const watchGoogleAuthFailure = () => {
    const previous = window.gm_authFailure;
    window.gm_authFailure = () => {
      if (typeof previous === 'function') previous();
      showNotice('Google Maps rejected the API key. Check the key and its allowed referrers.', {
        level: 'warning',
      });
    };
  };

  // ─── Data layer ───────────────────────────────────────────────────────────

  const getSiteId = () =>
    window.Liferay && Liferay.ThemeDisplay
      ? Liferay.ThemeDisplay.getSiteGroupId()
      : null;

  const buildCollectionUrl = (identifier) => {
    const base = '/o/headless-delivery/v1.0';
    if (/^\d+$/.test(identifier)) {
      return `${base}/content-sets/${identifier}/content-set-elements`;
    }
    const siteId = getSiteId();
    if (!siteId) {
      throw new Error('The site ID is not available on this page');
    }
    if (UUID_PATTERN.test(identifier)) {
      return `${base}/sites/${siteId}/content-sets/by-uuid/${encodeURIComponent(identifier)}/content-set-elements`;
    }
    // A key, or a name that converts to one ("My Places" -> "my-places").
    const key = identifier.toLowerCase().replace(/\s+/g, '-');
    return `${base}/sites/${siteId}/content-sets/by-key/${encodeURIComponent(key)}/content-set-elements`;
  };

  const fetchJson = async (url) => {
    const fetchFn =
      window.Liferay && Liferay.Util && Liferay.Util.fetch
        ? Liferay.Util.fetch
        : window.fetch.bind(window);
    debug('GET', url);
    const response = await fetchFn(url, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      const error = new Error(`HTTP ${response.status} from ${url}`);
      error.status = response.status;
      error.detail = `${error.message} ${body.substring(0, 300)}`.trim();
      throw error;
    }
    return response.json();
  };

  const fetchCollectionElements = async (identifier) => {
    const url = buildCollectionUrl(identifier);
    const elements = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const separator = url.includes('?') ? '&' : '?';
      const data = await fetchJson(
        `${url}${separator}page=${page}&pageSize=${PAGE_SIZE}`
      );
      const items = Array.isArray(data.items) ? data.items : [];
      elements.push(...items);
      const lastPage = Number(data.lastPage) || page;
      if (!items.length || page >= lastPage) break;
    }
    return elements;
  };

  // Content values stay plain strings. They are only ever written with
  // textContent, so any markup in them is displayed as text, never run.
  const toPlainText = (value) =>
    value === undefined || value === null ? '' : String(value).trim();

  const flattenFields = (fields, out = []) => {
    (fields || []).forEach((field) => {
      out.push(field);
      if (Array.isArray(field.nestedContentFields)) {
        flattenFields(field.nestedContentFields, out);
      }
    });
    return out;
  };

  const fieldValue = (field) =>
    field && field.contentFieldValue ? field.contentFieldValue.data : undefined;

  const findField = (fields, name) =>
    fields.find(
      (field) => String(field.name || '').toLowerCase() === name
    );

  const isLatitude = (value) => Number.isFinite(value) && value >= -90 && value <= 90;
  const isLongitude = (value) =>
    Number.isFinite(value) && value >= -180 && value <= 180;

  const isSafeUrl = (url) => {
    try {
      const parsed = new URL(url, window.location.href);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (error) {
      return false;
    }
  };

  const buildItemUrl = (content) => {
    if (config.customDisplayPageUrl) {
      const url = config.customDisplayPageUrl.replace(
        /\{id\}/g,
        encodeURIComponent(content.id === undefined ? '' : content.id)
      );
      return isSafeUrl(url) ? url : '';
    }
    if (!content.friendlyUrlPath) return '';
    const siteUrl = rootElement.dataset.siteUrl || '';
    return `${siteUrl}/w/${encodeURIComponent(content.friendlyUrlPath)}`;
  };

  // Turns one content-set element into a map item, or returns the reason it
  // can't be placed.
  const toMapItem = (element) => {
    const content = element.content || element;
    const fields = flattenFields(content.contentFields);

    let lat = NaN;
    let lng = NaN;
    const geoField = fields.find(
      (field) => field.contentFieldValue && field.contentFieldValue.geo
    );
    if (geoField) {
      lat = parseFloat(geoField.contentFieldValue.geo.latitude);
      lng = parseFloat(geoField.contentFieldValue.geo.longitude);
    } else {
      lat = parseFloat(fieldValue(findField(fields, 'latitude')));
      lng = parseFloat(fieldValue(findField(fields, 'longitude')));
    }

    const title =
      toPlainText(fieldValue(findField(fields, 'title'))) ||
      toPlainText(content.title) ||
      toPlainText(element.title);

    if (!isLatitude(lat) || !isLongitude(lng)) {
      return { skipped: `"${title || content.id}" has no valid coordinates` };
    }

    return {
      description:
        toPlainText(fieldValue(findField(fields, 'description'))) ||
        toPlainText(content.description),
      id: content.id,
      lat,
      lng,
      title,
      url: config.navigateOnClick ? buildItemUrl(content) : '',
    };
  };

  const loadMapItems = async (identifier) => {
    const elements = await fetchCollectionElements(identifier);
    debug('collection elements', elements);
    const items = [];
    const skipped = [];
    elements.forEach((element) => {
      const item = toMapItem(element);
      if (item.skipped) skipped.push(item.skipped);
      else items.push(item);
    });
    debug('map items', items);
    if (skipped.length) debug('skipped items', skipped);
    return { items, skipped };
  };

  // Info window content is built as DOM nodes and filled with textContent, so
  // titles and descriptions always render as text.
  const buildInfoContent = (item) => {
    const container = document.createElement('div');
    container.className = 'content-map-info';

    let heading;
    if (item.url) {
      heading = document.createElement('a');
      heading.href = item.url;
      if (config.openInNewTab) {
        heading.target = '_blank';
        heading.rel = 'noopener noreferrer';
      }
      heading.addEventListener('click', (event) => {
        if (isEditMode) event.preventDefault();
      });
    } else {
      heading = document.createElement('div');
    }
    const strong = document.createElement('strong');
    strong.textContent = item.title;
    heading.appendChild(strong);
    container.appendChild(heading);

    if (item.description) {
      const description = document.createElement('p');
      description.textContent = item.description;
      container.appendChild(description);
    }
    return container;
  };

  // ─── Provider adapters ────────────────────────────────────────────────────
  //
  // Each adapter exposes the same small interface:
  //   setView(center, zoom), fitTo(points), addMarker(item),
  //   openInfo(marker, node), closeInfo(), infoElement(), refresh()
  // A marker is { element(), onClick(handler) }.

  const createLeafletAdapter = async () => {
    await loadLeaflet();
    const L = window.L;
    const map = L.map(mapElement, { maxZoom: MAX_ZOOM });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: MAX_ZOOM,
    }).addTo(map);
    const popup = L.popup({ autoPan: true });

    return {
      addMarker(item) {
        const marker = L.marker([item.lat, item.lng], {
          alt: item.title,
          keyboard: true,
          title: item.title,
        }).addTo(map);
        const icon = marker.options.icon.options;
        return {
          element: () => marker.getElement(),
          latLng: marker.getLatLng(),
          onClick: (handler) => marker.on('click', () => handler()),
          // Open the popup above the icon, not over it, as bindPopup does.
          popupOffset: L.point(icon.popupAnchor || [0, 0]),
        };
      },
      closeInfo() {
        map.closePopup(popup);
      },
      fitTo(points) {
        if (points.length === 1) {
          map.setView([points[0].lat, points[0].lng], MAX_FIT_ZOOM);
          return;
        }
        map.fitBounds(
          L.latLngBounds(points.map((point) => [point.lat, point.lng])),
          { maxZoom: MAX_FIT_ZOOM, padding: [30, 30] }
        );
      },
      infoElement: () => popup.getElement(),
      name: 'osm',
      openInfo(marker, node) {
        popup.options.offset = marker.popupOffset;
        popup.setLatLng(marker.latLng).setContent(node).openOn(map);
      },
      refresh() {
        map.invalidateSize();
      },
      setView(center, zoom) {
        map.setView([center.lat, center.lng], zoom);
      },
    };
  };

  const createGoogleAdapter = async () => {
    await loadGoogleMaps(config.googleApiKey);
    const { InfoWindow, Map } = await google.maps.importLibrary('maps');
    const { AdvancedMarkerElement } = await google.maps.importLibrary('marker');
    const { LatLngBounds } = await google.maps.importLibrary('core');

    const map = new Map(mapElement, {
      center: config.center,
      mapId: config.googleMapId,
      maxZoom: MAX_ZOOM,
      zoom: config.zoom,
    });
    const infoWindow = new InfoWindow();

    return {
      addMarker(item) {
        const marker = new AdvancedMarkerElement({
          gmpClickable: true,
          map,
          position: { lat: item.lat, lng: item.lng },
          title: item.title,
        });
        return {
          element: () => marker.element || marker,
          onClick: (handler) => marker.addListener('click', () => handler()),
          raw: marker,
        };
      },
      closeInfo() {
        infoWindow.close();
      },
      fitTo(points) {
        if (points.length === 1) {
          map.setCenter(points[0]);
          map.setZoom(MAX_FIT_ZOOM);
          return;
        }
        const bounds = new LatLngBounds();
        points.forEach((point) => bounds.extend(point));
        map.fitBounds(bounds, 30);
      },
      infoElement: () => mapElement.querySelector('.gm-style-iw-c'),
      name: 'google',
      openInfo(marker, node) {
        infoWindow.setContent(node);
        infoWindow.open({ anchor: marker.raw, map, shouldFocus: false });
      },
      refresh() {},
      setView(center, zoom) {
        map.setCenter(center);
        map.setZoom(zoom);
      },
    };
  };

  // ─── Marker behaviour (shared by both providers) ─────────────────────────

  const openUrl = (url, element) => {
    if (!url) return;
    if (isEditMode) {
      // Never leave the page editor; show that the marker is a link instead.
      flash(element);
      return;
    }
    if (config.openInNewTab) {
      window.open(url, '_blank', 'noopener');
    } else {
      window.location.href = url;
    }
  };

  const bindMarker = (adapter, marker, item) => {
    let closeTimer = null;
    const cancelClose = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    };
    const scheduleClose = () => {
      cancelClose();
      closeTimer = setTimeout(() => adapter.closeInfo(), config.closeDelay);
    };
    const openInfo = () => {
      cancelClose();
      adapter.openInfo(marker, buildInfoContent(item));
      if (config.trigger === 'hover') {
        // Moving the pointer into the info window keeps it open. The window
        // may render a frame later, so wait for it.
        requestAnimationFrame(() => {
          const infoElement = adapter.infoElement();
          if (infoElement && !infoElement.dataset.contentMapHover) {
            infoElement.dataset.contentMapHover = 'true';
            infoElement.addEventListener('mouseenter', cancelClose);
            infoElement.addEventListener('mouseleave', scheduleClose);
          }
        });
      }
    };

    const element = marker.element();
    if (config.trigger === 'hover' && element) {
      element.addEventListener('mouseenter', openInfo);
      element.addEventListener('mouseleave', scheduleClose);
      element.addEventListener('focus', openInfo);
      element.addEventListener('blur', scheduleClose);
    }

    marker.onClick(() => {
      if (config.trigger === 'click') {
        openInfo();
      } else if (config.navigateOnClick && item.url) {
        openUrl(item.url, marker.element());
      } else if (config.trigger === 'hover') {
        // Touch screens have no hover, so a tap opens the info window.
        openInfo();
      }
    });
  };

  // ─── Main flow ────────────────────────────────────────────────────────────

  const createAdapter = async () => {
    if (config.provider === 'google') {
      if (!config.googleApiKey) {
        if (!isViewMode) {
          showNotice('Google Maps needs an API key. OpenStreetMap is shown until one is set.');
        }
        return createLeafletAdapter();
      }
      try {
        watchGoogleAuthFailure();
        return await createGoogleAdapter();
      } catch (error) {
        console.error('[Content Map] Google Maps failed to load; using OpenStreetMap.', error);
        if (!isViewMode) {
          showNotice('Google Maps could not be loaded, so OpenStreetMap is shown instead.', {
            detail: error.message,
            level: 'warning',
          });
        }
      }
    }
    return createLeafletAdapter();
  };

  const run = async () => {
    const adapter = await createAdapter();
    debug('provider', adapter.name);

    adapter.setView(
      config.autoFitBounds ? WORLD_CENTER : config.center,
      config.autoFitBounds ? WORLD_ZOOM : config.zoom
    );
    revealMap();
    adapter.refresh();

    // The container can change width after the map is drawn: the page editor
    // lays out its panels after fragments run, and responsive layouts resize.
    // Refresh the map, and fit to the markers again once they are loaded.
    let refit = () => {};
    if (window.ResizeObserver) {
      let lastWidth = mapElement.clientWidth;
      let resizeTimer = null;
      new ResizeObserver(() => {
        const width = mapElement.clientWidth;
        if (!width || width === lastWidth) return;
        lastWidth = width;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          adapter.refresh();
          refit();
        }, 150);
      }).observe(mapElement);
    }

    if (!config.collection) {
      if (!isViewMode) {
        showNotice('Choose a collection in the fragment configuration to show markers.');
      }
      return;
    }

    let result;
    try {
      result = await loadMapItems(config.collection);
    } catch (error) {
      console.error('[Content Map] Could not load the collection.', error);
      const notFound = error.status === 404;
      showNotice(
        notFound
          ? 'The collection was not found. Check the collection setting.'
          : "The map's locations couldn't be loaded.",
        { detail: error.detail || error.message, level: 'warning' }
      );
      return;
    }

    result.items.forEach((item) => {
      bindMarker(adapter, adapter.addMarker(item), item);
    });

    refit = () => {
      if (config.autoFitBounds && result.items.length) {
        adapter.fitTo(result.items);
      }
    };
    refit();

    if (result.skipped.length && !isViewMode) {
      showNotice(
        `${result.skipped.length} item(s) have no valid coordinates and are not shown.`,
        { detail: result.skipped.join('; ') }
      );
    }
  };

  run().catch((error) => {
    console.error('[Content Map] The map could not be displayed.', error);
    revealMap();
    showNotice('The map could not be displayed.', {
      detail: error.message,
      level: 'danger',
    });
  });
};

try {
  initContentMap();
} catch (error) {
  console.error('[Content Map] Initialization failed.', error);
}

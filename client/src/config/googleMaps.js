/**
 * Google Maps Platform configuration and script loader.
 *
 * RideCompare uses the Google Maps JavaScript API (Maps, Places, Geocoding)
 * for live map display, place autocomplete, and reverse geocoding.
 *
 * All fares remain simulated unless a live provider adapter is configured.
 * Google Maps data is used only for location/place/distance context —
 * never for scraping private provider APIs.
 */

export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

export const GOOGLE_MAPS_CONFIG = {
  apiKey: GOOGLE_MAPS_API_KEY,
  libraries: ['places', 'geometry'],
  isConfigured: Boolean(GOOGLE_MAPS_API_KEY && GOOGLE_MAPS_API_KEY.trim() !== ''),
};

let scriptLoadPromise = null;

/**
 * Load the Google Maps JavaScript API script dynamically.
 * Resolves with the global `window.google` object when ready.
 * @returns {Promise<google>}
 */
export const loadGoogleMaps = () => {
  if (window.google && window.google.maps) {
    return Promise.resolve(window.google);
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  if (!GOOGLE_MAPS_CONFIG.isConfigured) {
    return Promise.reject(
      new Error('Google Maps API key not configured. Set VITE_GOOGLE_MAPS_API_KEY in .env')
    );
  }

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('google-maps-script');
    if (existing) {
      existing.onload = () => resolve(window.google);
      existing.onerror = () => reject(new Error('Failed to load Google Maps script'));
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error('Failed to load Google Maps script'));
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
};

/**
 * Check if the Google Maps API is already loaded and ready.
 * @returns {boolean}
 */
export const isGoogleMapsReady = () => Boolean(window.google && window.google.maps);

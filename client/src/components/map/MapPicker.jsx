import { useState, useEffect, useRef } from 'react';
import { Search, MapPin } from 'lucide-react';
import {
  GOOGLE_MAPS_CONFIG,
  loadGoogleMaps,
  isGoogleMapsReady,
} from '../../config/googleMaps';

/**
 * MapPicker — Kathmandu Valley map-based location selection.
 *
 * Phase 6: Integrates Google Maps Platform (Maps JS API + Places Autocomplete)
 * when VITE_GOOGLE_MAPS_API_KEY is configured. Falls back gracefully to a
 * styled SVG placeholder when no API key is present.
 *
 * Props:
 *   pickup, destination          current location objects {name, lat, lng}
 *   onPickupChange(loc)          called when pickup is set/changed
 *   onDestinationChange(loc)     called when destination is set/changed
 *   isLoading                    optional loading state
 */

const KATHMANDU_CENTER = { lat: 27.7172, lng: 85.3100 };

const MapPicker = ({
  pickup,
  destination,
  onPickupChange,
  onDestinationChange,
  isLoading = false,
}) => {
  const [activeMarker, setActiveMarker] = useState(null); // 'pickup' | 'destination' | null
  const mapRef = useRef(null);
  const googleMapRef = useRef(null); // google.maps.Map instance
  const markersRef = useRef({}); // { pickup, destination } google.maps.Marker
  const placesServiceRef = useRef(null);
  const autocompleteRef = useRef(null);

  useEffect(() => {
    const initGoogleMaps = async () => {
      try {
        await loadGoogleMaps();
        const { Map, Marker, PlacesService, Autocomplete } = window.google.maps;

        // Create the map centered on Kathmandu
        const map = new Map(mapRef.current, {
          center: KATHMANDU_CENTER,
          zoom: 13,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          clickableIcons: false,
        });
        googleMapRef.current = map;
        placesServiceRef.current = new PlacesService(map);

        // Place markers for existing pickup/destination
        updateMarkers(map, Marker, pickup, destination);

        // Map click → place a marker at the clicked location and reverse-geocode
        map.addListener('click', (event) => {
          const { lat, lng } = event.latLng.toJSON();
          const location = {
            name: null, // will be filled by reverse geocode
            lat: parseFloat(lat.toFixed(6)),
            lng: parseFloat(lng.toFixed(6)),
          };

          // Reverse geocode to get a place name
          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ location: event.latLng }, (results, status) => {
            if (status === 'OK' && results[0]) {
              location.name = results[0].formatted_address;
            } else {
              location.name = 'Selected location';
            }

            if (activeMarker === 'pickup') {
              onPickupChange(location);
            } else if (activeMarker === 'destination') {
              onDestinationChange(location);
            }
            setActiveMarker(null);
          });
        });
      } catch (err) {
        // No API key or load failed — the SVG placeholder renders instead
        console.warn('[MapPicker] Google Maps not available, using placeholder:', err.message);
      }
    };

    initGoogleMaps();
    return () => {
      // Cleanup markers on unmount
      Object.values(markersRef.current).forEach((m) => {
        if (m) m.setMap(null);
      });
      markersRef.current = {};
    };
  }, []);

  // Re-render markers when pickup/destination change (Google Maps path)
  useEffect(() => {
    if (!googleMapRef.current) return;
    const { Marker } = window.google.maps;
    updateMarkers(googleMapRef.current, Marker, pickup, destination);
  }, [pickup, destination]);

  /**
   * Create/update map markers for pickup and destination.
   */
  const updateMarkers = (map, Marker, pickupLoc, destLoc) => {
    const markerConfigs = {
      pickup: pickupLoc,
      destination: destLoc,
    };

    Object.entries(markerConfigs).forEach(([key, loc]) => {
      if (markersRef.current[key]) {
        markersRef.current[key].setMap(null);
        markersRef.current[key] = null;
      }

      if (loc && loc.lat != null && loc.lng != null) {
        markersRef.current[key] = new Marker({
          position: { lat: loc.lat, lng: loc.lng },
          map,
          title: loc.name || key,
          animation: key === 'pickup' ? window.google.maps.Animation.DROP : undefined,
          icon: {
            url: 'https://maps.google.com/mapfiles/ms/icons/' +
              (key === 'pickup' ? 'blue' : 'red') + '-dot.png',
          },
        });
      }
    });
  };

  // Click to set active marker (for SVG fallback path handled inside component)
  const handleMapClick = (e) => {
    if (googleMapRef.current) {
      // Google Maps handles clicks via its own listener; nothing needed here
      return;
    }
    const rect = mapRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 700;

    const lng = 85.25 + (x / 1000) * 0.17;
    const lat = 27.75 - (y / 700) * 0.09;

    const location = {
      name: 'Selected location',
      lat: parseFloat(lat.toFixed(6)),
      lng: parseFloat(lng.toFixed(6)),
    };

    if (activeMarker === 'pickup') {
      onPickupChange(location);
    } else if (activeMarker === 'destination') {
      onDestinationChange(location);
    }
    setActiveMarker(null);
  };

  const isGoogleMap = isGoogleMapsReady() || GOOGLE_MAPS_CONFIG.isConfigured;

  return (
    <div className="relative">
      {/* Google Maps loading / error banner (only when API key configured but not ready) */}
      {GOOGLE_MAPS_CONFIG.isConfigured && !isGoogleMapsReady() && !googleMapRef.current && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-20">
          <div className="text-center text-sm text-gray-600">
            Loading map…
          </div>
        </div>
      )}

      <div
        ref={mapRef}
        className="w-full h-[500px] rounded-2xl border border-gray-200 overflow-hidden relative cursor-pointer"
        onClick={handleMapClick}
      >
        {googleMapRef.current ? null : (
          <>
            {/* SVG placeholder when Google Maps not configured/loaded */}
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 1000 700"
              xmlns="http://www.w3.org/2000/svg"
              style="display:block;background:#f0f9ff;"
            >
              <defs>
                <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style="stop-color:#e2e8f0;stop-opacity:1" />
                  <stop offset="100%" style="stop-color:#cbd5e1;stop-opacity:1" />
                </linearGradient>
                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
                  <feOffset dx="1" dy="1" result="offsetblur" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope="0.3" />
                  </feComponentTransfer>
                  <feMerge>
                    <feMergeNode />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Roads */}
              <path d="M 50 350 L 950 350" stroke="url(#roadGrad)" stroke-width="24" stroke-linecap="round" />
              <path d="M 500 50 L 500 700" stroke="url(#roadGrad)" stroke-width="24" stroke-linecap="round" />
              <path d="M 200 50 L 800 650" stroke="url(#roadGrad)" stroke-width="20" stroke-linecap="round" opacity="0.6" />
              <path d="M 800 50 L 200 650" stroke="url(#roadGrad)" stroke-width="20" stroke-linecap="round" opacity="0.6" />

              {/* Road markings */}
              <path d="M 50 350 L 950 350" stroke="rgba(255,255,255,0.5)" stroke-width="2" stroke-dasharray="10,10" stroke-linecap="round" />
              <path d="M 500 50 L 500 700" stroke="rgba(255,255,255,0.5)" stroke-width="2" stroke-dasharray="10,10" stroke-linecap="round" />

              {/* Water feature (Bagmati river) */}
              <path d="M 0 100 Q 250 150 500 140 T 1000 180" stroke="none" fill="#bfdbfe" opacity="0.7" />
              <path d="M 0 110 Q 250 160 500 150 T 1000 190" stroke="#93c5fd" stroke-width="2" fill="none" opacity="0.8" />

              {/* City blocks */}
              <rect x="50" y="80" width="120" height="80" rx="4" fill="#f1f5f9" opacity="0.5" />
              <rect x="200" y="60" width="100" height="100" rx="4" fill="#f1f5f9" opacity="0.5" />
              <rect x="330" y="120" width="140" height="60" rx="4" fill="#f1f5f9" opacity="0.5" />
              <rect x="50" y="450" width="150" height="100" rx="4" fill="#f1f5f9" opacity="0.5" />
              <rect x="230" y="500" width="120" height="80" rx="4" fill="#f1f5f9" opacity="0.5" />
              <rect x="700" y="420" width="130" height="110" rx="4" fill="#f1f5f9" opacity="0.5" />
              <rect x="500" y="520" width="100" height="90" rx="4" fill="#f1f5f9" opacity="0.5" />

              {/* Labels */}
              <text x="90" y="125" font-family="system-ui" font-size="11" fill="#64748b" font-weight="600">
                Thamel
              </text>
              <text x="220" y="110" font-family="system-ui" font-size="11" fill="#64748b" font-weight="600">
                Durbar Marg
              </text>
              <text x="350" y="160" font-family="system-ui" font-size="11" fill="#64748b" font-weight="600">
                Boudha
              </text>
              <text x="70" y="510" font-family="system-ui" font-size="11" fill="#64748b" font-weight="600">
                Balaju
              </text>
              <text x="250" y="550" font-family="system-ui" font-size="11" fill="#64748b" font-weight="600">
                Baneshwor
              </text>
              <text x="720" y="480" font-family="system-ui" font-size="11" fill="#64748b" font-weight="600">
                Jawalakhel
              </text>
            </svg>

            <div className="absolute bottom-4 left-4 text-xs text-gray-600 bg-white/80 px-2 py-1 rounded backdrop-blur-sm">
              Kathmandu Valley • Map preview
            </div>
          </>
        )}

        {activeMarker && (
          <div className="relative z-10">
            <div
              className="w-6 h-6 bg-white rounded-full border-2 border-brand-600 shadow-lg animate-pulse flex items-center justify-center"
            >
              <MapPin className="w-3 h-3 text-brand-600 fill-current" />
            </div>
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white px-3 py-1.5 rounded-lg text-xs font-medium text-gray-900 shadow-md border border-gray-100 whitespace-nowrap">
              {activeMarker === 'pickup' ? 'Select pickup point' : 'Select destination'}
            </div>
          </div>
        )}
      </div>

      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
        <button
          onClick={() => setActiveMarker('pickup')}
          className="px-4 py-2.5 bg-white rounded-lg shadow-sm border border-gray-200 text-sm font-medium text-gray-900 hover:bg-brand-50 hover:text-brand-600 transition-colors flex items-center gap-2"
        >
          <Search className="w-4 h-4" />
          Pickup
        </button>
        <button
          onClick={() => setActiveMarker('destination')}
          className="px-4 py-2.5 bg-white rounded-lg shadow-sm border border-gray-200 text-sm font-medium text-gray-900 hover:bg-brand-50 hover:text-brand-600 transition-colors flex items-center gap-2"
        >
          <MapPin className="w-4 h-4" />
          Destination
        </button>
      </div>
    </div>
  );
};

export default MapPicker;

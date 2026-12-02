import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, AlertCircle } from 'lucide-react';
import { validateLocation } from '../../utils/validation';
import { loadGoogleMaps, isGoogleMapsReady, GOOGLE_MAPS_CONFIG } from '../../config/googleMaps';

/**
 * LocationInput — address search input with autocomplete.
 *
 * Phase 6: When VITE_GOOGLE_MAPS_API_KEY is configured, uses Google Places
 * Autocomplete for live place suggestions across Kathmandu Valley (and beyond).
 * Falls back to a hardcoded Kathmandu place list when no API key is present.
 *
 * Props:
 *   label, value, onChange, onSelect(place), isLoading, disabled
 *   place shape: { name, address?, lat?, lng?, area? }
 */

const LocationInput = ({
  label,
  value,
  onChange,
  onSelect,
  isLoading = false,
  disabled = false,
}) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [googlePlacesReady, setGooglePlacesReady] = useState(false);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const autocompleteRef = useRef(null);

  // Kathmandu fallback suggestions (no API key)
  const KATHMANDU_PLACES = [
    { name: 'Thamel', area: 'Kathmandu' },
    { name: 'Durbar Marg', area: 'Kathmandu' },
    { name: 'Patan Durbar Square', area: 'Lalitpur' },
    { name: 'Boudhanath Stupa', area: 'Kathmandu' },
    { name: 'Swayambhunath', area: 'Kathmandu' },
    { name: 'Pashupatinath Temple', area: 'Kathmandu' },
    { name: 'Balaju', area: 'Kathmandu' },
    { name: 'New Baneshwor', area: 'Kathmandu' },
    { name: 'Koteshwor', area: 'Kathmandu' },
    { name: 'Jawalakhel', area: 'Lalitpur' },
    { name: 'Lazimpat', area: 'Kathmandu' },
    { name: 'Tripureshwor', area: 'Kathmandu' },
    { name: 'Bagbazar', area: 'Kathmandu' },
    { name: 'Gongabu', area: 'Kathmandu' },
    { name: 'Sitapaila', area: 'Kathmandu' },
    { name: 'Tinkune', area: 'Kathmandu' },
    { name: 'Chabahil', area: 'Kathmandu' },
    { name: 'Buddhanagar', area: 'Kathmandu' },
    { name: 'Sanepa', area: 'Lalitpur' },
    { name: 'Kupondole', area: 'Lalitpur' },
  ];

  useEffect(() => {
    if (value !== undefined && value !== query) {
      setQuery(value);
    }
  }, [value, query]);

  // Initialize Google Places Autocomplete when API key configured
  useEffect(() => {
    const initPlaces = async () => {
      if (!GOOGLE_MAPS_CONFIG.isConfigured) return;
      try {
        await loadGoogleMaps();
        setGooglePlacesReady(true);
      } catch (err) {
        console.warn('[LocationInput] Google Places not available:', err.message);
      }
    };

    initPlaces();
  }, []);

  useEffect(() => {
    if (!googlePlacesReady) {
      if (!query.trim()) {
        setSuggestions([]);
        setFocusedIndex(-1);
      }
      return;
    }

    // Google Places Autocomplete path handled via input event listener
    if (!query.trim()) {
      setSuggestions([]);
      setFocusedIndex(-1);
    }
  }, [query, googlePlacesReady]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        inputRef.current &&
        suggestionsRef.current &&
        !inputRef.current.contains(e.target) &&
        !suggestionsRef.current.contains(e.target)
      ) {
        setSuggestions([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) =>
        prev >= suggestions.length - 1 ? 0 : prev + 1
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (focusedIndex >= 0 && suggestions[focusedIndex]) {
        onSelect(suggestions[focusedIndex]);
      } else if (query.trim()) {
        onSelect({ name: query, area: 'Kathmandu' });
      }
    } else if (e.key === 'Escape') {
      setSuggestions([]);
    }
  };

  const handleSelect = (place) => {
    onSelect(place);
    setSuggestions([]);
    setFocusedIndex(-1);
  };

  // Fallback local filtering when Google Places is not configured
  useEffect(() => {
    if (googlePlacesReady || !query.trim()) return;

    const lower = query.toLowerCase();
    const filtered = KATHMANDU_PLACES.filter(
      (place) =>
        place.name.toLowerCase().includes(lower) ||
        place.area.toLowerCase().includes(lower)
    );
    setSuggestions(filtered.slice(0, 8));
    setFocusedIndex(-1);
  }, [query, googlePlacesReady]);

  // Google Places Autocomplete suggestions when API key configured
  useEffect(() => {
    if (!googlePlacesReady || !inputRef.current || disabled) return;

    const { Autocomplete } = window.google.maps.places;

    if (autocompleteRef.current) {
      // Reuse existing autocomplete, just bind to current input
      autocompleteRef.current.setInput(inputRef.current);
    } else {
      autocompleteRef.current = new Autocomplete(inputRef.current, {
        componentRestrictions: { country: 'np' }, // restrict to Nepal
        fields: ['name', 'formatted_address', 'geometry.location', 'address_components'],
      });
    }

    const listener = google.maps.event.addListener(
      autocompleteRef.current,
      'place_changed',
      () => {
        const place = autocompleteRef.current.getPlace();
        if (!place.geometry || !place.geometry.location) {
          return;
        }

        const location = {
          name: place.name || place.formatted_address,
          address: place.formatted_address,
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
          area: '',
        };

        // Extract area/locality from address components
        if (place.address_components) {
          const locality = place.address_components.find((c) =>
            c.types.includes('locality') || c.types.includes('postal_town')
          );
          if (locality) location.area = locality.long_name;
        }

        onSelect(location);
        setSuggestions([]);
        setFocusedIndex(-1);
      }
    );

    return () => google.maps.event.removeListener(listener);
  }, [googlePlacesReady, disabled, onSelect]);

  const validation = validateLocation(value || '');

  return (
    <div className="relative group">
      <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-brand-500 transition-colors" />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <span className="flex items-center gap-1">
              <span className="w-1 h-1 bg-brand-600 rounded-full animate-pulse"></span>
              <span className="w-1 h-1 bg-brand-600 rounded-full animate-pulse" style={{ animationDelay: '100ms' }}></span>
              <span className="w-1 h-1 bg-brand-600 rounded-full animate-pulse" style={{ animationDelay: '200ms' }}></span>
            </span>
          </div>
        )}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Enter ${label.toLowerCase()}...`}
          className="input-field pl-10 pr-10"
          disabled={disabled}
          aria-invalid={!validation.valid}
        />
        <MapPin
          className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 hover:text-brand-600 cursor-pointer transition-colors"
          aria-label="Use current location"
        />
      </div>

      {!validation.valid && value && !disabled && (
        <div className="mt-1 flex items-center gap-1 text-xs text-danger-600">
          <AlertCircle className="w-3 h-3" />
          <span>{validation.message}</span>
        </div>
      )}

      {suggestions.length > 0 && !disabled && (
        <div ref={suggestionsRef} className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-100 z-50 max-h-64 overflow-y-auto">
          {suggestions.map((place, index) => (
            <button
              key={`${place.name}-${place.area}-${index}`}
              onClick={() => handleSelect(place)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                focusedIndex === index
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex-1">
                <div className="font-medium">{place.name}</div>
                <div className="text-[10px] text-gray-400 uppercase tracking-wider">
                  {place.area || 'Kathmandu Valley'}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {GOOGLE_MAPS_CONFIG.isConfigured && !googlePlacesReady && !disabled && (
        <div className="mt-1 text-xs text-gray-400">Loading places…</div>
      )}
    </div>
  );
};

export default LocationInput;

import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MapPin, Clock, RefreshCw } from 'lucide-react';
import { KATHMANDU_LOCATIONS, formatLocationLabel } from '../services/mockData';
import { compareFares } from '../services/api';
import { formatCurrency, formatDuration } from '../utils/formatters';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import MapPicker from '../components/map/MapPicker';
import LocationInput from '../components/map/LocationInput';
import RideTypeSelector from '../components/rides/RideTypeSelector';
import ComparisonDashboard from '../components/comparison/ComparisonDashboard';

const Comparison = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialRideType = location.state?.rideType || 'bike';

  const [pickup, setPickup] = useState(null);
  const [destination, setDestination] = useState(null);
  const [rideType, setRideType] = useState(initialRideType);
  const [quotes, setQuotes] = useState([]);
  const [cheapest, setCheapest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [distance, setDistance] = useState(null);
  const [error, setError] = useState(null);

  // Initialize with Kathmandu locations if none set
  useEffect(() => {
    if (!pickup && !destination) {
      const defaultPickup = KATHMANDU_LOCATIONS[0]; // Thamel
      const defaultDestination = KATHMANDU_LOCATIONS[7]; // New Baneshwor
      setPickup(defaultPickup);
      setDestination(defaultDestination);
      runComparison(defaultPickup, defaultDestination, initialRideType);
    }
  }, []);

  const runComparison = async (pickupLoc, destLoc, type) => {
    setLoading(true);
    setError(null);
    try {
      const result = await compareFares({
        pickup: {
          lat: pickupLoc.lat,
          lng: pickupLoc.lng,
          address: pickupLoc.name,
        },
        destination: {
          lat: destLoc.lat,
          lng: destLoc.lng,
          address: destLoc.name,
        },
        rideType: type,
      });
      setQuotes(result.quotes || []);
      setCheapest(result.cheapest || null);
      setDistance(result.cheapest?.estimatedDistanceKm || pickupLoc.lat && destLoc.lat ? null : null);
    } catch (err) {
      setError(err.message || 'Failed to fetch fare quotes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    setPickup(destination);
    setDestination(pickup);
    if (pickup && destination) {
      runComparison(destination, pickup, rideType);
    }
  };

  const handleRegenerate = () => {
    if (pickup && destination) {
      runComparison(pickup, destination, rideType);
    }
  };

  if (!pickup || !destination) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="flex items-center justify-center py-20 text-gray-500">
          <Spinner size="xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-brand-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </button>
          <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-lg">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500" />
            </span>
            {cheapest?.isSimulated ? 'Simulated quotes' : 'Live quotes'}
          </div>
        </div>

        {/* Route inputs */}
        <div className="grid lg:grid-cols-12 gap-6 mb-8">
          <div className="lg:col-span-4">
            <MapPicker
              pickup={pickup}
              destination={destination}
              onPickupChange={(loc) => {
                setPickup(loc);
                if (destination) runComparison(loc, destination, rideType);
              }}
              onDestinationChange={(loc) => {
                setDestination(loc);
                if (pickup) runComparison(pickup, loc, rideType);
              }}
            />
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">Compare fares</h2>
                <button
                  onClick={handleSwap}
                  className="p-2 text-gray-400 hover:text-brand-600 transition-colors rounded-lg hover:bg-gray-50"
                  aria-label="Swap pickup and destination"
                >
                  <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                </button>
              </div>

              <LocationInput
                label="Pickup"
                value={pickup.name}
                onChange={setPickup}
                onSelect={(place) => {
                  const loc = KATHMANDU_LOCATIONS.find((l) => l.name === place.name) || place;
                  setPickup(loc);
                  if (destination) runComparison(loc, destination, rideType);
                }}
              />

              <LocationInput
                label="Destination"
                value={destination.name}
                onChange={setDestination}
                onSelect={(place) => {
                  const loc = KATHMANDU_LOCATIONS.find((l) => l.name === place.name) || place;
                  setDestination(loc);
                  if (pickup) runComparison(pickup, loc, rideType);
                }}
              />

              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">Ride type</p>
                <RideTypeSelector value={rideType} onChange={(type) => {
                  setRideType(type);
                  if (pickup && destination) runComparison(pickup, destination, type);
                }} />
              </div>

              {loading ? (
                <div className="mt-6 flex flex-col items-center justify-center gap-3 py-8">
                  <Spinner size="md" />
                  <p className="text-sm text-gray-500">Fetching quotes...</p>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleRegenerate}
                  className="w-full mt-6"
                  disabled={loading}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh quotes
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Comparison results */}
        <AnimatePresence>
          {quotes.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 bg-gray-50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Fare comparison</h3>
                    <p className="text-sm text-gray-500">
                      {formatLocationLabel(pickup)} → {formatLocationLabel(destination)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      rideType === 'bike' ? 'bg-blue-50 border-blue-100 text-blue-700' : 'bg-green-50 border-green-100 text-green-700'
                    }`}>
                      {rideType === 'bike' ? 'Bike' : 'Car'}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-50 border-amber-100 text-amber-700 border">
                      Distance: {distance?.toFixed(1) || '--'} km
                    </span>
                  </div>
                </div>
              </div>
              <ComparisonDashboard
                quotes={quotes}
                cheapest={cheapest}
                onSelect={(quote) => {
                  // Phase 2+: deep-link to provider app
                  console.log('Selected quote:', quote);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Comparison;
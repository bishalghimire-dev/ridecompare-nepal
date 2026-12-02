import { useState, useEffect } from 'react';
import { Clock, Loader2, Search, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, formatTimeAgo } from '../utils/formatters';
import { getHistory } from '../services/api';

const History = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const data = await getHistory();
        setHistoryItems(data.history || []);
      } catch (err) {
        setError(err.message || 'Failed to load history');
        console.error('[History] Error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const filtered = historyItems.filter((item) =>
    `${item.pickup_address} ${item.destination_address}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  // Backend stores fare_quotes separately; build a flat list for display
  const historyWithQuotes = filtered.map((item) => {
    const quotes = item.quotes || [];
    const cheapestQuote = quotes.reduce((min, q) =>
      q.fare_amount < min.fare_amount ? q : min, quotes[0] || { fare_amount: 0, provider: '—' }
    );
    return {
      id: item.id,
      pickup: item.pickup_address,
      destination: item.destination_address,
      rideType: item.ride_type,
      cheapestProvider: cheapestQuote.provider,
      cheapestFare: cheapestQuote.fare_amount,
      distance: item.estimated_distance_km,
      date: item.created_at,
      quotes: quotes.map((q) => ({
        provider: q.provider,
        fare: q.fare_amount,
        isSimulated: q.is_simulated,
      })),
    };
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-brand-600 animate-spin" />
          <p className="text-sm text-gray-500">Loading history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-20">
        <div className="text-center">
          <p className="text-sm text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-brand-600 font-medium hover:underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Comparison history</h1>
          <p className="text-gray-600 mt-1">
            Your past fare comparisons. Stored in PostgreSQL via Firebase Auth.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by pickup or destination..."
                className="input-field pl-10 w-full max-w-md"
              />
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {historyWithQuotes.length === 0 ? (
              <div className="p-12 text-center">
                <Loader2 className="mx-auto h-8 w-8 text-gray-400 mb-4" />
                <p className="text-gray-500">No comparisons found</p>
                <p className="text-xs text-gray-400 mt-2">
                  Start comparing fares to build your history.
                </p>
              </div>
            ) : (
              historyWithQuotes.map((item) => (
                <div
                  key={item.id}
                  className="p-6 flex flex-col md:flex-row md:items-center gap-4 last:border-0 border-b border-gray-50"
                >
                  {/* Route info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        item.rideType === 'bike' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {item.rideType === 'bike' ? 'Bike' : 'Car'}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">• {item.distance.toFixed(1)} km</span>
                    </div>
                    <p className="font-medium text-gray-900 truncate">{item.pickup}</p>
                    <p className="text-sm text-gray-500 truncate">{item.destination}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatTimeAgo(item.date)}</p>
                  </div>

                  {/* Fare results */}
                  <div className="w-full md:w-auto flex flex-col md:flex-row md:items-center gap-4 mt-4 md:mt-0">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-gray-900">
                        {formatCurrency(item.cheapestFare)}
                      </span>
                      <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100">
                        Cheapest
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">{item.cheapestProvider}</span>
                  </div>

                  <div className="mt-4 md:mt-0 ml-auto md:ml-0">
                    <button className="text-sm font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1">
                      View details <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-8 p-6 bg-amber-50 border border-amber-100 rounded-xl">
          <h3 className="text-sm font-bold text-amber-800 mb-2">Prototype notice</h3>
          <p className="text-sm text-amber-700">
            Quotes shown are simulated. Live provider quotes will be clearly distinguished
            from simulated estimates once official provider APIs are integrated.
          </p>
        </div>
      </div>
    </div>
  );
};

export default History;

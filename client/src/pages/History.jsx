import { useState } from 'react';
import { Clock, Loader2, Search, ChevronRight } from 'lucide-react';
import { formatCurrency, formatDate, formatTimeAgo } from '../utils/formatters';

const History = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // Phase 1: mock history data — Phase 2 connects to backend
  const historyItems = [
    {
      id: '1',
      pickup: 'Thamel, Kathmandu',
      destination: 'Boudhanath Stupa, Kathmandu',
      rideType: 'bike',
      cheapestProvider: 'indrive',
      cheapestFare: 185,
      distance: 4.2,
      date: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      quotes: [
        { provider: 'indrive', fare: 185, isSimulated: true },
        { provider: 'pathao', fare: 210, isSimulated: true },
        { provider: 'yango', fare: 225, isSimulated: true },
        { provider: 'uber', fare: 260, isSimulated: true },
      ],
    },
    {
      id: '2',
      pickup: 'Durbar Marg, Kathmandu',
      destination: 'Patan Durbar Square, Lalitpur',
      rideType: 'car',
      cheapestProvider: 'pathao',
      cheapestFare: 420,
      distance: 6.8,
      date: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      quotes: [
        { provider: 'pathao', fare: 420, isSimulated: true },
        { provider: 'yango', fare: 445, isSimulated: true },
        { provider: 'indrive', fare: 460, isSimulated: true },
        { provider: 'uber', fare: 510, isSimulated: true },
      ],
    },
    {
      id: '3',
      pickup: 'New Baneshwor, Kathmandu',
      destination: 'Swayambhunath, Kathmandu',
      rideType: 'bike',
      cheapestProvider: 'pathao',
      cheapestFare: 155,
      distance: 3.1,
      date: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      quotes: [
        { provider: 'pathao', fare: 155, isSimulated: true },
        { provider: 'indrive', fare: 165, isSimulated: true },
        { provider: 'yango', fare: 170, isSimulated: true },
        { provider: 'uber', fare: 195, isSimulated: true },
      ],
    },
  ];

  const filtered = historyItems.filter((item) =>
    `${item.pickup} ${item.destination}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Comparison history</h1>
          <p className="text-gray-600 mt-1">
            Your past fare comparisons. All data shown is simulated.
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
            {filtered.length === 0 ? (
              <div className="p-12 text-center">
                <Loader2 className="mx-auto h-8 w-8 text-gray-400 mb-4 animate-spin" />
                <p className="text-gray-500">No comparisons found</p>
              </div>
            ) : (
              filtered.map((item) => (
                <div key={item.id} className="p-6 flex flex-col md:flex-row md:items-center gap-4 last:border-0">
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
                      <span className="text-2xl font-bold text-gray-900">{formatCurrency(item.cheapestFare)}</span>
                      <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded bg-green-50 border border-green-100">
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
            This history is simulated for demonstration. In production, your
            comparison history will be stored in PostgreSQL and synced across
            devices via Firebase Authentication.
          </p>
        </div>
      </div>
    </div>
  );
};

export default History;
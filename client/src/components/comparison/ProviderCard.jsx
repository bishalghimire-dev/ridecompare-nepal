import { ChevronRight, Clock, MapPin } from 'lucide-react';
import { PROVIDER_COLORS } from '../../utils/constants';
import { formatCurrency, formatDuration } from '../../utils/formatters';

const ProviderCard = ({
  quote,
  isCheapest = false,
  onSelect,
  highlighted = false,
}) => {
  const colors = PROVIDER_COLORS[quote.provider] || PROVIDER_COLORS.simulated;

  return (
    <button
      onClick={() => onSelect(quote)}
      className={`provider-card group relative overflow-hidden ${
        isCheapest
          ? 'border-brand-600 bg-gradient-to-b from-brand-50 to-white shadow-md shadow-brand-200/40'
          : ''
      } ${highlighted ? 'ring-2 ring-brand-500' : ''}`}
    >
      {/* Cheapest badge ribbon */}
      {isCheapest && (
        <div className="absolute -top-2 -right-6 bg-brand-600 text-white text-xs font-bold px-4 py-1 transform rotate-45 shadow-md shadow-brand-500/30">
          CHEAPEST
        </div>
      )}

      {/* Provider header */}
      <div className="flex items-start justify-between gap-3 pb-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${colors.bg} ${colors.dot}`}
          >
            <span className="text-white font-bold text-sm">
              {quote.provider.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex flex-col">
            <span className={`font-bold text-gray-900 ${colors.text}`}>
              {quote.provider.charAt(0).toUpperCase() + quote.provider.slice(1)}
            </span>
            <span className="text-xs text-gray-500">{quote.providerRideType}</span>
          </div>
        </div>

        {quote.isSimulated ? (
          <span className="badge-simulated">SIMULATED</span>
        ) : (
          <span className="badge-live">LIVE</span>
        )}
      </div>

      <div className="pt-1">
        {/* Fare — prominent */}
        <div className="flex items-baseline gap-1 mb-1">
          <span className={`text-3xl font-extrabold text-gray-900 ${isCheapest ? 'text-brand-600' : ''}`}>
            {formatCurrency(quote.fareAmount)}
          </span>
        </div>

        {/* Details row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="flex items-center gap-1.5 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{quote.estimatedDistance.toFixed(1)} km</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{formatDuration(quote.estimatedDuration)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
            <span className="text-gray-400 shrink-0">Pickup</span>
            <span>{quote.estimatedPickupTime} min</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          Book via {quote.provider.charAt(0).toUpperCase() + quote.provider.slice(1)}
        </span>
        <ChevronRight className={`w-4 h-4 ${isCheapest ? 'text-brand-600' : 'text-gray-400'} group-hover:text-brand-600 transition-colors`} />
      </div>
    </button>
  );
};

export default ProviderCard;
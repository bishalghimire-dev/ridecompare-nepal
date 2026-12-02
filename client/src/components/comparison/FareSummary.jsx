import { formatCurrency, formatDuration } from '../../utils/formatters';

const FareSummary = ({ cheapest }) => {
  if (!cheapest) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-gray-900">Best deal</h3>
        <span className="bg-success-500/10 text-success-600 px-3 py-1 rounded-full text-xs font-semibold border border-success-500/20">
          Cheapest option
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Provider</p>
          <p className="font-bold text-gray-900 capitalize">
            {cheapest.provider.charAt(0).toUpperCase() + cheapest.provider.slice(1)}
          </p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Fare</p>
          <p className="font-bold text-gray-900 text-lg">{formatCurrency(cheapest.fareAmount)}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-6">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Pickup in</p>
          <p className="font-bold text-gray-900">{cheapest.estimatedPickupTime} min</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Duration</p>
          <p className="font-bold text-gray-900">{formatDuration(cheapest.estimatedDuration)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Distance</p>
          <p className="font-bold text-gray-900">{cheapest.estimatedDistance.toFixed(1)} km</p>
        </div>
      </div>
    </div>
  );
};

export default FareSummary;
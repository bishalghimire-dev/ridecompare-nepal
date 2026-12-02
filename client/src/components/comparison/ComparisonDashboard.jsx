import { ChevronRight } from 'lucide-react';
import { formatCurrency, formatDuration } from '../../utils/formatters';
import ProviderCard from './ProviderCard';
import FareSummary from './FareSummary';

const ComparisonDashboard = ({ quotes, cheapest, onSelect }) => {
  if (!quotes || quotes.length === 0) return null;

  return (
    <div className="space-y-6">
      {/* Fare summary */}
      <FareSummary cheapest={cheapest} totalQuotes={quotes.length} />

      {/* Provider comparison list */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
          All options ({quotes.length})
        </h3>
        <div className="space-y-2">
          {quotes.map((quote) => (
            <ProviderCard
              key={`${quote.provider}-${quote.fareAmount}`}
              quote={quote}
              isCheapest={quote.provider === cheapest.provider}
              onSelect={onSelect}
              highlighted={quote.provider === cheapest.provider}
            />
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
        <div className="flex items-start gap-2">
          <span className="text-amber-600 shrink-0">⚠</span>
          <div className="text-sm text-amber-700">
            <p className="font-medium">All fares are simulated for development.</p>
            <p className="text-xs mt-1 opacity-80">
              Live provider quotes will be clearly distinguished from simulated estimates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonDashboard;
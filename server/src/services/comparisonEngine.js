const SimulatedAdapter = require('./adapters/simulatedAdapter');
const config = require('../config/env');

// Provider list supported by RideCompare
const PROVIDERS = ['pathao', 'yango', 'uber', 'indrive'];

class ComparisonEngine {
  /**
   * Compare fares across all supported providers.
   * @param {Object} request
   *   { pickup: {lat, lng, address}, destination: {lat, lng, address}, rideType: 'bike'|'car' }
   * @returns {Promise<{quotes: Array, cheapest: Object}>}
   */
  async compareFares(request) {
    const quotePromises = PROVIDERS.map(async (providerName) => {
      try {
        let adapter;
        if (config.useSimulatedFares) {
          adapter = new SimulatedAdapter(providerName);
        } else {
          // Future Phase 3+: Initialize live provider adapter here
          // e.g., adapter = new PathaoLiveAdapter();
          adapter = new SimulatedAdapter(providerName);
        }

        const quote = await adapter.getFareQuote(request);
        return quote;
      } catch (err) {
        console.error(`[comparison-engine] Error fetching quote from ${providerName}:`, err.message);
        return null;
      }
    });

    const results = await Promise.all(quotePromises);
    const quotes = results.filter(Boolean);

    if (quotes.length === 0) {
      throw new Error('All fare quote providers failed to respond');
    }

    // Sort quotes by fare amount ascending
    quotes.sort((a, b) => a.fareAmount - b.fareAmount);

    const cheapest = quotes[0];

    return {
      quotes,
      cheapest,
    };
  }
}

module.exports = new ComparisonEngine();

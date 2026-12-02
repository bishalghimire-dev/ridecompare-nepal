/**
 * ProviderRegistry — maps provider names to their adapter classes.
 *
 * Live adapters are registered here. When a provider's official API
 * credentials are configured, its live adapter is used; otherwise the
 * simulated adapter provides a fallback so the app remains functional.
 *
 * Security constraint: adapters only call official provider APIs.
 * Never scrape private endpoints or bypass platform restrictions.
 */

const SimulatedAdapter = require('./simulatedAdapter');

// Live adapter stubs — implement when official API credentials are available.
// These files export a class extending BaseAdapter.
// See providerAdapterTemplate.js for the implementation pattern.
const liveAdapters = {
  pathao: null,    // require('./pathaoAdapter') when Pathao API keys configured
  yango: null,     // require('./yangoAdapter') when Yango API keys configured
  uber: null,      // require('./uberAdapter') when Uber API keys configured
  indrive: null,   // require('./indriveAdapter') when inDrive API keys configured
};

class ProviderRegistry {
  constructor() {
    this.adapters = {};
  }

  /**
   * Get (or create) an adapter for the given provider.
   * Prefers live adapter when configured; falls back to simulated.
   * @param {string} providerName
   * @returns {BaseAdapter}
   */
  getAdapter(providerName) {
    if (this.adapters[providerName]) {
      return this.adapters[providerName];
    }

    const LiveAdapter = liveAdapters[providerName];
    if (LiveAdapter) {
      const live = new LiveAdapter();
      if (live.isConfigured()) {
        this.adapters[providerName] = live;
        return live;
      }
    }

    // Fall back to simulated adapter
    const simulated = new SimulatedAdapter(providerName);
    this.adapters[providerName] = simulated;
    return simulated;
  }

  /**
   * Register a live adapter for a provider (called during server init
   * when API credentials are present).
   * @param {string} providerName
   * @param {BaseAdapter} adapterClass
   */
  registerLiveAdapter(providerName, adapterClass) {
    liveAdapters[providerName] = adapterClass;
    // Clear cached adapter so next getAdapter() picks up the live one
    delete this.adapters[providerName];
  }

  /**
   * Check which providers have live adapters configured.
   * @returns {Object} e.g. { pathao: false, yango: false, ... }
   */
  providerStatus() {
    const result = {};
    for (const name of Object.keys(liveAdapters)) {
      result[name] = !!liveAdapters[name];
    }
    return result;
  }
}

module.exports = new ProviderRegistry();

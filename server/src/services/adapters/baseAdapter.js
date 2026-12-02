/**
 * BaseAdapter — common interface every provider adapter must implement.
 *
 * Each provider adapter converts a ride request into a provider-specific
 * API call, then normalizes the response into the common FareQuote shape:
 *
 *   {
 *     provider: string,          // 'pathao' | 'yango' | 'uber' | 'indrive'
 *     providerRideType: string,  // e.g. 'Bike', 'Car', 'Sedan'
 *     fareAmount: number,        // numeric fare in the currency's minor units
 *     currency: string,          // 'NPR'
 *     isSimulated: boolean,      // true if quote is not from a live API
 *     estimatedDistanceKm: number,
 *     estimatedDurationMin: number,
 *     estimatedPickupTimeMin: number,
 *     providerResponse: object   // raw provider response (for debugging/audit)
 *   }
 *
 * Security constraint (from product requirements):
 *   Adapters must only call official provider APIs. Never scrape private
 *   endpoints or bypass platform restrictions.
 */

class BaseAdapter {
  constructor(providerName) {
    this.provider = providerName;
  }

  /**
   * Fetch a fare quote from the provider.
   * @param {Object} request
   *   { pickup: {lat, lng, address}, destination: {lat, lng, address}, rideType: 'bike'|'car' }
   * @returns {Promise<FareQuote>}
   */
  async getFareQuote(request) {
    throw new Error(`${this.provider}: getFareQuote not implemented`);
  }

  /**
   * Validate that required configuration (API keys, endpoints) is present.
   * @returns {boolean}
   */
  isConfigured() {
    return false;
  }

  /**
   * Normalize a raw provider response into the common FareQuote shape.
   * Subclasses implement this.
   * @param {Object} rawResponse
   * @returns {FareQuote}
   */
  normalizeResponse(rawResponse) {
    throw new Error(`${this.provider}: normalizeResponse not implemented`);
  }

  /**
   * Build the provider-specific request payload.
   * @param {Object} request
   * @returns {Object}
   */
  buildRequestPayload(request) {
    throw new Error(`${this.provider}: buildRequestPayload not implemented`);
  }
}

module.exports = BaseAdapter;

const BaseAdapter = require('./baseAdapter');

/**
 * Calculates Haversine distance between two coordinates in kilometers.
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Provider pricing rules for Kathmandu Valley (NPR)
const PROVIDER_RULES = {
  pathao: {
    bike: { baseFare: 50, perKm: 25, perMin: 4, minFare: 80, pickupTime: [2, 5] },
    car: { baseFare: 150, perKm: 50, perMin: 8, minFare: 250, pickupTime: [4, 8] },
  },
  yango: {
    bike: { baseFare: 45, perKm: 26, perMin: 3, minFare: 75, pickupTime: [3, 6] },
    car: { baseFare: 130, perKm: 48, perMin: 7, minFare: 220, pickupTime: [5, 10] },
  },
  uber: {
    bike: { baseFare: 55, perKm: 28, perMin: 5, minFare: 90, pickupTime: [4, 7] },
    car: { baseFare: 160, perKm: 55, perMin: 9, minFare: 280, pickupTime: [6, 12] },
  },
  indrive: {
    bike: { baseFare: 40, perKm: 24, perMin: 3, minFare: 70, pickupTime: [3, 8] },
    car: { baseFare: 120, perKm: 45, perMin: 6, minFare: 200, pickupTime: [5, 12] },
  },
};

class SimulatedAdapter extends BaseAdapter {
  constructor(providerName) {
    super(providerName);
    if (!PROVIDER_RULES[providerName]) {
      throw new Error(`Unknown provider for simulation: ${providerName}`);
    }
  }

  isConfigured() {
    return true; // Simulated adapter is always available
  }

  async getFareQuote(request) {
    const { pickup, destination, rideType = 'car' } = request;

    // Calculate straight-line distance
    const straightDist = calculateDistance(
      pickup.lat,
      pickup.lng,
      destination.lat,
      destination.lng
    );

    // Road distance factor in Kathmandu (winding roads, hills) ~ 1.35x
    const distanceKm = Math.max(1.0, straightDist * 1.35);

    // Average speed in Kathmandu ~ 22 km/h for bike, 16 km/h for car
    const speedKmH = rideType === 'bike' ? 22 : 16;
    const durationMin = Math.max(3, Math.round((distanceKm / speedKmH) * 60));

    // Get pricing rule
    const rule = PROVIDER_RULES[this.provider][rideType] || PROVIDER_RULES[this.provider]['car'];

    // Calculate fare
    const calculatedFare =
      rule.baseFare + distanceKm * rule.perKm + durationMin * rule.perMin;

    // Add small realistic provider variance (+/- 5%)
    const variance = 1 + (Math.random() * 0.1 - 0.05);
    const finalFare = Math.max(
      rule.minFare,
      Math.round(calculatedFare * variance / 5) * 5 // Round to nearest 5 NPR
    );

    // Random pickup time within provider range
    const [minPickup, maxPickup] = rule.pickupTime;
    const pickupTimeMin = Math.floor(Math.random() * (maxPickup - minPickup + 1)) + minPickup;

    const providerRideType =
      rideType === 'bike'
        ? this.provider === 'pathao' ? 'Pathao Ride' : this.provider === 'indrive' ? 'Moto' : 'Bike'
        : this.provider === 'yango' ? 'Comfort' : this.provider === 'uber' ? 'UberGo' : 'Car';

    return {
      provider: this.provider,
      providerRideType,
      fareAmount: finalFare,
      currency: 'NPR',
      isSimulated: true,
      estimatedDistanceKm: Number(distanceKm.toFixed(2)),
      estimatedDurationMin: durationMin,
      estimatedPickupTimeMin: pickupTimeMin,
      providerResponse: {
        simulationEngine: 'RideCompare v2',
        ruleUsed: rule,
        rawCalculation: calculatedFare,
      },
    };
  }
}

module.exports = SimulatedAdapter;

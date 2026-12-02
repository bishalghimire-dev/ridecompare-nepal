export const validateLocation = (location) => {
  if (!location || location.trim().length === 0) {
    return { valid: false, message: 'Location is required' };
  }
  return { valid: true };
};

export const validateRideType = (rideType) => {
  if (!rideType) {
    return { valid: false, message: 'Please select a ride type' };
  }
  return { valid: true };
};

export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};
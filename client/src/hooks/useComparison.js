import { useState, useEffect } from 'react';
import { comparisonStore } from '../store/comparisonStore';

export function useComparison() {
  const [state, setState] = useState(comparisonStore.getState());

  useEffect(() => {
    const unsubscribe = comparisonStore.subscribe((newState) => {
      setState(newState);
    });
    return unsubscribe;
  }, []);

  const setPickup = (pickup) => comparisonStore.setState({ pickup });
  const setDestination = (destination) => comparisonStore.setState({ destination });
  const setRideType = (rideType) => comparisonStore.setState({ rideType });
  const setResults = (results, cheapest) =>
    comparisonStore.setState({ results, cheapest, loading: false });
  const setLoading = (loading) => comparisonStore.setState({ loading });
  const setError = (error) => comparisonStore.setState({ error, loading: false });
  const resetComparison = comparisonStore.resetComparison;

  return {
    ...state,
    setPickup,
    setDestination,
    setRideType,
    setResults,
    setLoading,
    setError,
    resetComparison,
  };
}
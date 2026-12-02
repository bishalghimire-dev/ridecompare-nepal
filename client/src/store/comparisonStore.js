// Comparison store — simple pub/sub store for managing search state and results
// Framework-agnostic; can be consumed by React components via hooks

const createStore = (initialState) => {
  let state = { ...initialState };
  const listeners = new Set();

  return {
    getState: () => state,
    setState: (nextState) => {
      state = { ...state, ...nextState };
      listeners.forEach((fn) => fn(state));
    },
    subscribe: (listener) => {
      listeners.add(listener);
      // Return unsubscribe function
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

export const comparisonStore = createStore({
  pickup: null,
  destination: null,
  rideType: 'bike',
  results: [],
  loading: false,
  error: null,
  cheapest: null,
});

export const setPickup = (pickup) => {
  comparisonStore.setState({ pickup });
};

export const setDestination = (destination) => {
  comparisonStore.setState({ destination });
};

export const setRideType = (rideType) => {
  comparisonStore.setState({ rideType });
};

export const setResults = (results, cheapest) => {
  comparisonStore.setState({ results, cheapest, loading: false });
};

export const setLoading = (loading) => {
  comparisonStore.setState({ loading });
};

export const setError = (error) => {
  comparisonStore.setState({ error, loading: false });
};

export const resetComparison = () => {
  comparisonStore.setState({
    pickup: null,
    destination: null,
    rideType: 'bike',
    results: [],
    loading: false,
    error: null,
    cheapest: null,
  });
};

export const useComparisonStore = (onChange) => {
  const unsubscribe = comparisonStore.subscribe(onChange);
  return { unsubscribe };
};
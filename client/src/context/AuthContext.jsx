import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  getIdToken,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { verifyFirebaseToken, getCurrentUser, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [idToken, setIdToken] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Get the Firebase ID token and verify with backend
        const token = await getIdToken(firebaseUser);
        setIdToken(token);
        setAuthToken(token);

        try {
          const { data } = await verifyFirebaseToken(token);
          setUser(data.user);
        } catch (err) {
          console.warn('[AuthContext] Backend verify failed, using Firebase user:', err.message);
          setUser({
            id: firebaseUser.uid,
            firebase_uid: firebaseUser.uid,
            email: firebaseUser.email,
            display_name: firebaseUser.displayName,
          });
        }
      } else {
        setIdToken(null);
        setAuthToken(null);
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = useCallback(async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const token = await getIdToken(userCredential.user);
    setIdToken(token);
    setAuthToken(token);
    const { data } = await verifyFirebaseToken(token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (email, password) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const token = await getIdToken(userCredential.user);
    setIdToken(token);
    setAuthToken(token);
    const { data } = await verifyFirebaseToken(token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setIdToken(null);
    setAuthToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    idToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

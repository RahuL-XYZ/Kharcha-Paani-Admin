import { useEffect, useRef, useState } from 'react';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../../lib/firebase';
import { AuthContext } from './useAuth';

const signedOut = { user: null, claims: null, isAdmin: false };

async function getSession(user) {
  const { claims } = await user.getIdTokenResult(true);
  return { user, claims, isAdmin: Boolean(claims?.admin) };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(signedOut);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [authError, setAuthError] = useState(null);
  const observerVersion = useRef(0);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const version = ++observerVersion.current;
      if (!user) {
        setSession(signedOut);
        setLoading(false);
        return;
      }

      setLoading(true);
      let result;
      try {
        result = await getSession(user);
      } catch {
        result = { user, claims: null, isAdmin: false };
      }
      if (version === observerVersion.current) {
        setSession(result);
        setLoading(false);
      }
    });

    return () => {
      observerVersion.current += 1;
      unsubscribe();
    };
  }, []);

  async function login(email, password) {
    setAuthError(null);
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      const result = await getSession(user);
      if (auth.currentUser === user) {
        setSession(result);
        setLoading(false);
      }
      return { user, isAdmin: result.isAdmin };
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  }

  async function logout() {
    await signOut(auth);
    observerVersion.current += 1;
    setSession(signedOut);
    setLoading(false);
  }

  return (
    <AuthContext.Provider value={{ ...session, loading, authError, login, logout, isFirebaseConfigured }}>
      {children}
    </AuthContext.Provider>
  );
}

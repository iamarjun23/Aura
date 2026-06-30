import React, { createContext, useEffect, useState, useContext } from 'react';
import {
  onAuthStateChanged,
  User,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { Aura_Auth } from '@/utils/FIrebaseConfig';

const AuthContext = createContext<{
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithGithub: () => Promise<void>;
  logOut: () => Promise<void>;
}>({
  user: null,
  loading: true,
  signInWithGoogle: async () => {},
  signInWithGithub: async () => {},
  logOut: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const googleProvider = new GoogleAuthProvider();
  const githubProvider = new GithubAuthProvider();

  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(Aura_Auth, googleProvider);
      setUser(result.user);
    } catch (error) {
      console.error('Google sign-in error:', error);
    }
  };

  const signInWithGithub = async () => {
    try {
      const result = await signInWithPopup(Aura_Auth, githubProvider);
      setUser(result.user);
    } catch (error) {
      console.error('GitHub sign-in error:', error);
    }
  };

  const logOut = async () => {
    try {
      await signOut(Aura_Auth);
      setUser(null);
    } catch (error) {
      console.error('Sign-out error:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(Aura_Auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, signInWithGoogle, signInWithGithub, logOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
export const useAuth = () => useContext(AuthContext);

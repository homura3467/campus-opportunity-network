import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithCredential,
  GoogleAuthProvider,
  signOut,
} from 'firebase/auth';
import { doc, setDoc, getDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // undefined = "don't know yet" (still loading), null = "confirmed: no
  // Firestore doc for this user" (brand-new), object = the profile.
  const [profile, setProfile] = useState(undefined);
  const [initializing, setInitializing] = useState(true);
  // Admin = a doc exists at admins/{uid} (created by hand in the Firebase
  // console). Rules enforce the real permissions; this only drives the UI.
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let unsubProfile = null;

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (firebaseUser) {
        getDoc(doc(db, 'admins', firebaseUser.uid))
          .then((s) => setIsAdmin(s.exists()))
          .catch(() => setIsAdmin(false));
        setProfile(undefined);
        unsubProfile = onSnapshot(
          doc(db, 'users', firebaseUser.uid),
          (snap) => {
            setProfile(snap.exists() ? snap.data() : null);
            setInitializing(false);
          },
          (e) => {
            console.log('PROFILE LISTENER ERROR:', e.code, e.message);
            setInitializing(false);
          }
        );
      } else {
        setIsAdmin(false);
        setProfile(null);
        setInitializing(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);

  // Google sign-in has no "student or company?" step, so it doesn't create
  // the Firestore doc — RoleSelectScreen does, for brand-new users.
  const loginWithGoogle = (idToken) => {
    const credential = GoogleAuthProvider.credential(idToken);
    return signInWithCredential(auth, credential);
  };

  const register = async (email, password, role = 'student') => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, 'users', cred.user.uid), {
      email,
      role,
      createdAt: serverTimestamp(),
      onboarded: false,
    });
    return cred;
  };

  const saveProfile = async (data) => {
    if (!user) return;
    await setDoc(doc(db, 'users', user.uid), { ...data, onboarded: true }, { merge: true });
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider
      value={{ user, profile, initializing, isAdmin, login, loginWithGoogle, register, logout, saveProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

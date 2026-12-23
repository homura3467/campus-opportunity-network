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
export const ALLOWED_ROLES = ['student', 'company', 'community', 'creator'];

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
      setIsAdmin(false);

      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (firebaseUser) {
        const uid = firebaseUser.uid;
        setProfile(undefined);

        // Ignore a late admin lookup if the account changed or logged out.
        getDoc(doc(db, 'admins', uid))
          .then((snap) => {
            if (auth.currentUser?.uid === uid) {
              setIsAdmin(snap.exists());
            }
          })
          .catch(() => {
            if (auth.currentUser?.uid === uid) {
              setIsAdmin(false);
            }
          });

        unsubProfile = onSnapshot(
          doc(db, 'users', uid),
          (snap) => {
            if (auth.currentUser?.uid === uid) {
              setProfile(snap.exists() ? snap.data() : null);
              setInitializing(false);
            }
          },
          (e) => {
            console.log('PROFILE LISTENER ERROR:', e.code, e.message);
            if (auth.currentUser?.uid === uid) {
              setInitializing(false);
            }
          }
        );
      } else {
        setProfile(null);
        setInitializing(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const login = (email, password) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    return signInWithEmailAndPassword(auth, cleanEmail, password);
  };

  // Firebase verifies the Google ID token. New users complete their profile
  // through RoleSelectScreen after the authenticated session is established.
  const loginWithGoogle = (idToken) => {
    if (typeof idToken !== 'string' || !idToken.trim()) {
      throw new Error('Google ID token is missing.');
    }
    const credential = GoogleAuthProvider.credential(idToken);
    return signInWithCredential(auth, credential);
  };

  const register = async (email, password, role = 'student') => {
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!ALLOWED_ROLES.includes(role)) {
      throw new Error('Invalid account role.');
    }

    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await setDoc(doc(db, 'users', cred.user.uid), {
      email: cred.user.email || cleanEmail,
      role,
      createdAt: serverTimestamp(),
      onboarded: false,
    });
    return cred;
  };

  const saveProfile = async (data) => {
    if (!user || !profile || !ALLOWED_ROLES.includes(profile.role)) {
      throw new Error('A valid account profile is required.');
    }
    if (Object.prototype.hasOwnProperty.call(data || {}, 'role')) {
      throw new Error('Account role cannot be changed.');
    }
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

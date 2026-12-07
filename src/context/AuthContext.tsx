import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../services/firebase';
import { seedSampleCampusWorkspace } from '../services/firestoreData';
import type {
  NotificationPrefs,
  UserPrivateProfile,
  UserProfile,
  UserRole,
} from '../types/campusiq';

const BOOTSTRAP_ADMIN_EMAIL = '24wh1a6633@bvrithyderabad.edu.in';
const RECENT_ACCOUNTS_KEY = 'campusiq_recent_accounts';

export interface KnownAccount {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  department?: string;
  avatarUrl?: string;
}

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  privateProfile: UserPrivateProfile | null;
  knownAccounts: KnownAccount[];
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  switchAccount: (loginHint?: string) => Promise<void>;
  removeKnownAccount: (uid: string) => void;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  completeOnboarding: (data: {
    displayName: string;
    department: string;
    degree: string;
    yearOfStudy: number;
    rollNumber: string;
    phone: string;
    cgpa?: number;
    interests: string[];
    seedSampleData: boolean;
  }) => Promise<{ warning?: string }>;
  updateProfileSettings: (data: {
    displayName: string;
    department: string;
    degree: string;
    yearOfStudy: number;
    rollNumber: string;
    phone: string;
    cgpa?: number;
    interests: string[];
    notificationPrefs: NotificationPrefs;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEFAULT_PREFS: NotificationPrefs = {
  announcements: true,
  events: true,
  tickets: true,
  academics: true,
  career: true,
};

function readKnownAccounts(): KnownAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as KnownAccount[]) : [];
  } catch {
    return [];
  }
}

function saveKnownAccounts(list: KnownAccount[]) {
  try {
    window.localStorage.setItem(RECENT_ACCOUNTS_KEY, JSON.stringify(list.slice(0, 6)));
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateProfile, setPrivateProfile] = useState<UserPrivateProfile | null>(null);
  const [knownAccounts, setKnownAccounts] = useState<KnownAccount[]>(readKnownAccounts);
  const [loading, setLoading] = useState(true);

  const rememberAccount = useCallback((account: KnownAccount) => {
    setKnownAccounts((prev) => {
      const next = [account, ...prev.filter((a) => a.uid !== account.uid)].slice(0, 6);
      saveKnownAccounts(next);
      return next;
    });
  }, []);

  const loadOrInitializeUser = useCallback(async (fbUser: FirebaseUser) => {
    const uid = fbUser.uid;
    const publicRef = doc(db, 'users', uid);
    const privateRef = doc(db, 'users', uid, 'private', 'profile');

    try {
      const publicSnap = await getDoc(publicRef);

      if (!publicSnap.exists()) {
        const isBootstrapAdmin =
          fbUser.emailVerified && fbUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
        const initialRole: UserRole = isBootstrapAdmin ? 'ADMIN' : 'STUDENT';

        const initialPublic: UserProfile = {
          uid,
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Campus Member',
          role: initialRole,
          department: 'Computer Science',
          degree: 'B.Tech',
          yearOfStudy: 3,
          avatarUrl: fbUser.photoURL || '',
          onboardingCompleted: false,
        };

        await setDoc(publicRef, {
          ...initialPublic,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const initialPrivate: UserPrivateProfile = {
          uid,
          email: fbUser.email || '',
          rollNumber: '',
          phone: '',
          interests: [],
          notificationPrefs: DEFAULT_PREFS,
        };

        await setDoc(privateRef, {
          ...initialPrivate,
          updatedAt: serverTimestamp(),
        });

        setProfile(initialPublic);
        setPrivateProfile(initialPrivate);
        rememberAccount({
          uid,
          displayName: initialPublic.displayName,
          email: initialPrivate.email,
          role: initialPublic.role,
          department: initialPublic.department,
          avatarUrl: initialPublic.avatarUrl,
        });
      } else {
        const loadedPublic = publicSnap.data() as UserProfile;
        setProfile(loadedPublic);
        rememberAccount({
          uid,
          displayName: loadedPublic.displayName,
          email: fbUser.email || '',
          role: loadedPublic.role,
          department: loadedPublic.department,
          avatarUrl: loadedPublic.avatarUrl,
        });

        try {
          const privateSnap = await getDoc(privateRef);
          if (privateSnap.exists()) {
            setPrivateProfile(privateSnap.data() as UserPrivateProfile);
          } else {
            const fallbackPrivate: UserPrivateProfile = {
              uid,
              email: fbUser.email || '',
              notificationPrefs: DEFAULT_PREFS,
            };
            await setDoc(privateRef, {
              ...fallbackPrivate,
              updatedAt: serverTimestamp(),
            });
            setPrivateProfile(fallbackPrivate);
          }
        } catch (privErr) {
          handleFirestoreError(privErr, OperationType.GET, `users/${uid}/private/profile`);
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }
  }, [rememberAccount]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setLoading(true);
        try {
          await loadOrInitializeUser(user);
        } catch (err) {
          console.error('Error loading user profile:', err);
        } finally {
          setLoading(false);
          setAuthReady(true);
        }
      } else {
        setProfile(null);
        setPrivateProfile(null);
        setLoading(false);
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [loadOrInitializeUser]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const switchAccount = useCallback(async (loginHint?: string) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters(
      loginHint
        ? { prompt: 'select_account', login_hint: loginHint }
        : { prompt: 'select_account' },
    );
    await signInWithPopup(auth, provider);
  }, []);

  const removeKnownAccount = useCallback((uid: string) => {
    setKnownAccounts((prev) => {
      const next = prev.filter((a) => a.uid !== uid);
      saveKnownAccounts(next);
      return next;
    });
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await loadOrInitializeUser(auth.currentUser);
  }, [loadOrInitializeUser]);

  const completeOnboarding = useCallback(
    async (data: {
      displayName: string;
      department: string;
      degree: string;
      yearOfStudy: number;
      rollNumber: string;
      phone: string;
      cgpa?: number;
      interests: string[];
      seedSampleData: boolean;
    }) => {
      if (!auth.currentUser || !profile) return {};
      const uid = auth.currentUser.uid;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: data.displayName.trim(),
          department: data.department.trim(),
          degree: data.degree.trim(),
          yearOfStudy: data.yearOfStudy,
          onboardingCompleted: true,
          updatedAt: serverTimestamp(),
        });

        const privatePayload: Record<string, unknown> = {
          email: auth.currentUser.email || privateProfile?.email || '',
          rollNumber: data.rollNumber.trim(),
          phone: data.phone.trim(),
          interests: data.interests.slice(0, 15),
          notificationPrefs: privateProfile?.notificationPrefs ?? DEFAULT_PREFS,
          updatedAt: serverTimestamp(),
        };
        if (typeof data.cgpa === 'number' && !Number.isNaN(data.cgpa)) {
          privatePayload.cgpa = data.cgpa;
        }
        await updateDoc(doc(db, 'users', uid, 'private', 'profile'), privatePayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }

      let warning: string | undefined;
      if (data.seedSampleData) {
        try {
          const seeded = await seedSampleCampusWorkspace({
            uid,
            displayName: data.displayName.trim(),
            role: profile.role,
            department: data.department.trim(),
          });
          if (seeded.kbWarning) {
            warning = seeded.kbWarning;
          }
        } catch (seedErr) {
          warning =
            seedErr instanceof Error
              ? seedErr.message
              : 'Some starter sample records could not be initialized.';
        }
      }

      await refreshProfile();
      return { warning };
    },
    [profile, privateProfile, refreshProfile],
  );

  const updateProfileSettings = useCallback(
    async (data: {
      displayName: string;
      department: string;
      degree: string;
      yearOfStudy: number;
      rollNumber: string;
      phone: string;
      cgpa?: number;
      interests: string[];
      notificationPrefs: NotificationPrefs;
    }) => {
      if (!auth.currentUser) return;
      const uid = auth.currentUser.uid;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: data.displayName.trim(),
          department: data.department.trim(),
          degree: data.degree.trim(),
          yearOfStudy: data.yearOfStudy,
          updatedAt: serverTimestamp(),
        });

        const privatePayload: Record<string, unknown> = {
          email: auth.currentUser.email || privateProfile?.email || '',
          rollNumber: data.rollNumber.trim(),
          phone: data.phone.trim(),
          interests: data.interests.slice(0, 15),
          notificationPrefs: data.notificationPrefs,
          updatedAt: serverTimestamp(),
        };
        if (typeof data.cgpa === 'number' && !Number.isNaN(data.cgpa)) {
          privatePayload.cgpa = data.cgpa;
        }
        await updateDoc(doc(db, 'users', uid, 'private', 'profile'), privatePayload);
        await refreshProfile();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [privateProfile, refreshProfile],
  );

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        privateProfile,
        knownAccounts,
        loading,
        signInWithGoogle,
        switchAccount,
        removeKnownAccount,
        signOutUser,
        refreshProfile,
        completeOnboarding,
        updateProfileSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

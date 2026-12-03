"use client";

import { Component, createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot, query, where } from "firebase/firestore";
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
  type CloudSavedDesign,
} from "@/lib/firebase";
import { useQuoteStore } from "@/store/useQuoteStore";

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  isAdmin: false,
  authBusy: false,
  authError: null,
  signInWithGoogle: async () => null,
  signOutUser: async () => {},
});

export function useFirebaseAuth() {
  return useContext(FirebaseContext);
}

class FirebaseErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || "خطای غیرمنتظره در ارتباط با سرویس سفارش." };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-16">
          <div className="card mx-auto max-w-lg p-6 text-center">
            <p className="font-display text-xl text-ink-950">خطا در ارتباط با پایگاه داده</p>
            <p className="mt-2 text-xs leading-6 text-ink-600">
              لطفاً صفحه را بازنشانی کنید یا دوباره وارد حساب کاربری شوید.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: "" })}
              className="btn-primary mt-5"
            >
              تلاش مجدد
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const mergeCloudDesigns = useQuoteStore((s) => s.mergeCloudDesigns);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthReady(true);
      if (!u) {
        setIsAdmin(false);
        return;
      }
      if (u.email === BOOTSTRAPPED_ADMIN_EMAIL && u.emailVerified) {
        setIsAdmin(true);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "admins", u.uid));
        setIsAdmin(snap.exists());
      } catch {
        setIsAdmin(false);
      }
    });
    return () => unsub();
  }, []);

  // همگام‌سازی خودکار طرح‌های ذخیره‌شده کاربر در استودیو
  useEffect(() => {
    if (!authReady || !user) return;
    const designsPath = `users/${user.uid}/designs`;
    const q = query(collection(db, "users", user.uid, "designs"), where("ownerId", "==", user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const cloud: CloudSavedDesign[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CloudSavedDesign, "id">),
        }));
        mergeCloudDesigns(
          cloud
            .filter((c) => Boolean(c.thumbnail))
            .map((c) => ({
              id: c.id,
              title: c.title,
              prompt: c.prompt,
              image: c.thumbnail,
              mockup: c.mockup,
              createdAt: c.createdAt?.toMillis() ?? Date.now(),
            })),
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, designsPath);
      },
    );
    return () => unsub();
  }, [authReady, user, mergeCloudDesigns]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (err) {
      const code = (err as { code?: string })?.code ?? "";
      if (code === "auth/popup-closed-by-user") {
        setAuthError("پنجره ورود بسته شد. در صورت تمایل دوباره تلاش کنید.");
      } else if (code === "auth/popup-blocked") {
        setAuthError("مرورگر پنجره ورود را مسدود کرد؛ لطفاً اجازه نمایش پنجره را بدهید.");
      } else {
        setAuthError("ورود با گوگل انجام نشد. لطفاً دوباره تلاش کنید.");
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  return (
    <FirebaseErrorBoundary>
      <FirebaseContext.Provider value={{ user, authReady, isAdmin, authBusy, authError, signInWithGoogle, signOutUser }}>
        {children}
      </FirebaseContext.Provider>
    </FirebaseErrorBoundary>
  );
}

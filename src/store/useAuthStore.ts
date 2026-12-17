import { create } from "zustand";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { ADMIN_EMAILS } from "@/lib/constants";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAdmin: () => boolean;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithGithub: () => Promise<void>;
  logout: () => Promise<void>;
}

function firebaseUserToUser(fbUser: FirebaseUser): User {
  const email = fbUser.email ?? "";
  return {
    uid: fbUser.uid,
    email,
    name: fbUser.displayName ?? "사용자",
    role: ADMIN_EMAILS.includes(email) ? "admin" : "buyer",
    createdAt: fbUser.metadata.creationTime ?? "",
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,

  isAdmin: () => get().user?.role === "admin",

  setUser: (user) => set({ user, isLoading: false }),

  login: async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    set({ user: firebaseUserToUser(result.user) });
  },

  signup: async (email, password, name) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name });
    set({ user: firebaseUserToUser({ ...result.user, displayName: name }) });
  },

  loginWithGoogle: async () => {
    const result = await signInWithPopup(auth, new GoogleAuthProvider());
    set({ user: firebaseUserToUser(result.user) });
  },

  loginWithGithub: async () => {
    const result = await signInWithPopup(auth, new GithubAuthProvider());
    set({ user: firebaseUserToUser(result.user) });
  },

  logout: async () => {
    await signOut(auth);
    set({ user: null });
  },
}));

onAuthStateChanged(auth, (fbUser) => {
  if (fbUser) {
    useAuthStore.getState().setUser(firebaseUserToUser(fbUser));
  } else {
    useAuthStore.getState().setUser(null);
  }
});

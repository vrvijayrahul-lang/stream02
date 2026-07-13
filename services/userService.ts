import { db, auth } from "@/firebase/config";
import {
  collection, doc, getDocs, getDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit
} from "firebase/firestore";
import { UserProfile, UserRole } from "@/types/user";

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as unknown as UserProfile;
};

export const getAllUsers = async (limitCount = 50) => {
  const q = query(collection(db, "users"), orderBy("createdAt", "desc"), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ ...d.data() } as UserProfile));
};

export const updateUserRole = async (uid: string, role: UserRole) => {
  return updateDoc(doc(db, "users", uid), { role, updatedAt: Date.now() });
};

export const banUser = async (uid: string, isBanned: boolean) => {
  return updateDoc(doc(db, "users", uid), { isBanned, updatedAt: Date.now() });
};

export const updateUserProfile = async (uid: string, data: Partial<UserProfile>) => {
  return updateDoc(doc(db, "users", uid), { ...data, updatedAt: Date.now() });
};

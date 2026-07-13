export type UserRole = "SUPER_ADMIN" | "ADMIN" | "MODERATOR" | "USER";

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  createdAt: number;
  updatedAt: number;
  isBanned?: boolean;
}

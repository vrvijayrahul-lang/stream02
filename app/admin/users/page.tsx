"use client";
import React, { useEffect, useState, useCallback } from "react";
import { getAllUsers, updateUserRole, banUser } from "@/services/userService";
import { UserProfile, UserRole } from "@/types/user";
import { toast } from "@/components/Toast";
import { Skeleton } from "@/components/Skeleton";
import { Search, Shield, ShieldOff, Ban, CheckCircle2, Users } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/utils";

const ROLE_COLORS: Record<UserRole, string> = {
  SUPER_ADMIN: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  ADMIN: "bg-red-500/10 text-red-400 border-red-500/20",
  MODERATOR: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  USER: "bg-white/5 text-gray-400 border-white/10",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllUsers(200);
      setUsers(data);
    } catch {
      toast.error("Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleRoleChange = async (uid: string, role: UserRole) => {
    setUpdating(uid);
    try {
      await updateUserRole(uid, role);
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, role } : u));
      toast.success(`Role updated to ${role}`);
    } catch {
      toast.error("Failed to update role.");
    } finally {
      setUpdating(null);
    }
  };

  const handleBan = async (uid: string, isBanned: boolean) => {
    if (!confirm(isBanned ? "Unban this user?" : "Ban this user?")) return;
    setUpdating(uid);
    try {
      await banUser(uid, !isBanned);
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, isBanned: !isBanned } : u));
      toast.success(isBanned ? "User unbanned." : "User banned.");
    } catch {
      toast.error("Failed to update user.");
    } finally {
      setUpdating(null);
    }
  };

  const filtered = users.filter(u =>
    (u.displayName || "").toLowerCase().includes(search.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">Manage Users</h1>
        <p className="text-gray-500 mt-1">{users.length} registered users</p>
      </div>

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full bg-zinc-950 border border-white/10 text-white text-sm rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-netflix-red transition-colors placeholder:text-gray-600"
        />
      </div>

      <div className="bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <Users className="w-16 h-16 text-gray-700 mb-4" />
            <p className="text-white font-semibold text-lg mb-2">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">User</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4 hidden sm:table-cell">Role</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4 hidden lg:table-cell">Joined</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4 hidden md:table-cell">Status</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(user => (
                  <tr key={user.uid} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-netflix-red flex items-center justify-center text-white font-bold text-sm shrink-0">
                          {user.photoURL ? (
                            <Image src={user.photoURL} alt={user.displayName || ""} width={36} height={36} className="object-cover" />
                          ) : (
                            (user.displayName || user.email || "U")[0].toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{user.displayName || "Unnamed User"}</p>
                          <p className="text-gray-500 text-xs truncate max-w-[180px]">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <select
                        value={user.role}
                        onChange={e => handleRoleChange(user.uid, e.target.value as UserRole)}
                        disabled={updating === user.uid || user.role === "SUPER_ADMIN"}
                        className={cn("text-xs font-medium px-2 py-1 rounded-full border bg-transparent cursor-pointer disabled:cursor-not-allowed transition-all focus:outline-none", ROLE_COLORS[user.role])}
                      >
                        <option value="USER" className="bg-zinc-900 text-white">USER</option>
                        <option value="MODERATOR" className="bg-zinc-900 text-white">MODERATOR</option>
                        <option value="ADMIN" className="bg-zinc-900 text-white">ADMIN</option>
                        {user.role === "SUPER_ADMIN" && <option value="SUPER_ADMIN" className="bg-zinc-900 text-white">SUPER_ADMIN</option>}
                      </select>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell text-gray-500 text-sm">{timeAgo(user.createdAt)}</td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className={cn("text-xs px-2 py-1 rounded-full font-medium",
                        user.isBanned ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"
                      )}>
                        {user.isBanned ? "Banned" : "Active"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleBan(user.uid, !!user.isBanned)}
                        disabled={updating === user.uid || user.role === "SUPER_ADMIN"}
                        title={user.isBanned ? "Unban user" : "Ban user"}
                        className={cn(
                          "p-1.5 rounded-lg transition-all disabled:opacity-40",
                          user.isBanned
                            ? "text-green-400 hover:bg-green-500/10"
                            : "text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                        )}
                      >
                        {updating === user.uid ? (
                          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin block" />
                        ) : user.isBanned ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Ban className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

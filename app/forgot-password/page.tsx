"use client";
import React, { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/firebase/config";
import { Mail, AlertCircle, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-netflix-black px-4"
      style={{ backgroundImage: "url('https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e60-4b8f-b88d-6b3d80784e39/a3873901-5b7c-46eb-b9fa-12fea5197bd3/US-en-20240101-popsignuptwoweeks-perspective_alpha_website_large.jpg')", backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-black/80 backdrop-blur-sm rounded-2xl p-10 shadow-2xl border border-white/10">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white font-heading mb-1">Reset Password</h1>
            <p className="text-netflix-gray-text text-sm">Enter your email and we'll send you a reset link</p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
              <p className="text-white text-center font-medium">Reset link sent!</p>
              <p className="text-netflix-gray-text text-sm text-center">Check your email <span className="text-white">{email}</span> for the password reset link.</p>
              <Link href="/login" className="mt-2 text-netflix-red hover:text-netflix-red-hover font-medium transition-colors">Back to Sign In</Link>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-5">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-netflix-gray-text" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email Address"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 pl-12 text-white placeholder:text-netflix-gray-text focus:outline-none focus:border-netflix-red transition-colors"
                />
              </div>
              <button
                id="reset-submit"
                type="submit"
                disabled={loading}
                className="w-full bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold py-4 rounded-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Send Reset Link"}
              </button>
              <p className="text-center text-netflix-gray-text text-sm">
                <Link href="/login" className="text-white hover:text-netflix-red transition-colors font-medium">Back to Sign In</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

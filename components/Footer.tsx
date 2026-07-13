"use client";
import React from "react";
import Link from "next/link";

const FOOTER_LINKS = [
  { label: "Audio Description", href: "#" },
  { label: "Help Center", href: "#" },
  { label: "Gift Cards", href: "#" },
  { label: "Media Center", href: "#" },
  { label: "Investor Relations", href: "#" },
  { label: "Jobs", href: "#" },
  { label: "Terms of Use", href: "#" },
  { label: "Privacy", href: "#" },
  { label: "Legal Notices", href: "#" },
  { label: "Cookie Preferences", href: "#" },
  { label: "Corporate Information", href: "#" },
  { label: "Contact Us", href: "#" },
];

// Inline SVG icons — lucide-react v3 removed brand icons
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);
const YoutubeIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white" />
  </svg>
);

export default function Footer() {
  return (
    <footer className="bg-netflix-dark-gray border-t border-white/5 mt-16 py-12 px-6">
      <div className="max-w-screen-xl mx-auto">
        <div className="flex gap-5 mb-8">
          <a href="#" aria-label="Facebook" className="text-gray-500 hover:text-white transition-colors"><FacebookIcon /></a>
          <a href="#" aria-label="X (Twitter)" className="text-gray-500 hover:text-white transition-colors"><XIcon /></a>
          <a href="#" aria-label="Instagram" className="text-gray-500 hover:text-white transition-colors"><InstagramIcon /></a>
          <a href="#" aria-label="YouTube" className="text-gray-500 hover:text-white transition-colors"><YoutubeIcon /></a>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-8">
          {FOOTER_LINKS.map(link => (
            <Link key={link.label} href={link.href} className="text-xs text-gray-500 hover:text-gray-300 transition-colors py-1">
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-white/5">
          <p className="text-xs text-gray-600">© 2025 Streame. All rights reserved.</p>
          <p className="text-xs text-gray-600">Streame is a movie and TV streaming platform.</p>
        </div>
      </div>
    </footer>
  );
}

'use client';

import { signOut } from 'next-auth/react';

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/' })}
      className="w-full border border-blanc/10 p-4 font-inter text-xs uppercase tracking-[0.3em] text-blanc/40 hover:text-blanc/80 hover:border-blanc/30 transition-colors text-left"
    >
      Se déconnecter
    </button>
  );
}

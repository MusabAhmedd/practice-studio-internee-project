"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { useEffect, useState } from "react";
import { ArrowUpRight, LogOut } from "lucide-react";
import { firebaseClient } from "@/lib/firebase-client";

export function Nav() {
  const router = useRouter();
  // undefined = still checking, so signed-in people never see "Sign in" flash.
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    try {
      return onAuthStateChanged(firebaseClient().auth, setUser);
    } catch {
      queueMicrotask(() => setUser(null));
    }
  }, []);
  async function logout() {
    await signOut(firebaseClient().auth);
    router.push("/");
  }
  const name = user?.displayName || user?.email || "Account";
  return (
    <nav className="nav-actions" aria-label="Main navigation">
      {user ? (
        <>
          <span className="nav-user" title={name}>
            <b aria-hidden="true">{name[0].toUpperCase()}</b>
            <span className="desktop-link">{name.split("@")[0]}</span>
          </span>
          <button
            type="button"
            className="nav-link nav-button"
            onClick={logout}
          >
            <LogOut size={15} aria-hidden="true" /> Sign out
          </button>
          <Link className="nav-pill" href="/setup">
            New practice <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </>
      ) : (
        <>
          <Link className="nav-link" href="/login">
            Sign in
          </Link>
          <Link className="nav-pill" href="/setup">
            Get started <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </>
      )}
    </nav>
  );
}

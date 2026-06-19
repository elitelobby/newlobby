"use client";
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useUser } from "@clerk/nextjs";

export interface Profile {
  userId: string;
  inGameName: string;
  uid: string;
  game: string;
  verificationStatus: "unverified" | "pending" | "verified" | "rejected";
  verificationScreenshot: string | null;
  status: "active" | "banned";
  walletBalance?: number;
  updatedAt?: string;
}

interface ProfileContextValue {
  profile: Profile | null;
  loading: boolean;
  isLoaded: boolean;
  refreshProfile: () => Promise<void>;
  setProfile: React.Dispatch<React.SetStateAction<Profile | null>>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user, isLoaded: clerkLoaded } = useUser();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      setIsLoaded(true);
      return;
    }
    try {
      const res = await fetch(`/api/profile?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.found) {
          setProfile(data.profile);
        } else {
          setProfile(null);
        }
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
      setIsLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    if (clerkLoaded) {
      if (user) {
        refreshProfile();
      } else {
        setProfile(null);
        setLoading(false);
        setIsLoaded(true);
      }
    }
  }, [clerkLoaded, user, refreshProfile]);

  return (
    <ProfileContext.Provider value={{ profile, loading, isLoaded, refreshProfile, setProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside ProfileProvider");
  return ctx;
}

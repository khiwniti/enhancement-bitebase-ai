"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Session } from "next-auth";
import { useSession, signIn, signOut, getSession } from "next-auth/react";

interface AuthContextType {
  session: Session | null;
  status: "loading" | "authenticated" | "unauthenticated";
  signIn: typeof signIn;
  signOut: typeof signOut;
  user: Session["user"] | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(status === "loading");
  }, [status]);

  const value: AuthContextType = {
    session,
    status,
    signIn,
    signOut,
    user: session?.user || null,
    isLoading,
    isAuthenticated: status === "authenticated",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

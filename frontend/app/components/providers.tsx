"use client";

import { ReportsProvider } from "@/contexts/ReportsContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { SessionProvider } from "next-auth/react";
import { GlobalErrorHandler } from "./GlobalErrorHandler";

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <AuthProvider>
        <ReportsProvider>
          <GlobalErrorHandler />
          {children}
        </ReportsProvider>
      </AuthProvider>
    </SessionProvider>
  );
}

'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { UserMenu } from '@/components/layout/user-menu';
import { Heart } from 'lucide-react';

/**
 * LayoutWrapper handles conditional rendering of the app navigation.
 * It ensures the sidebar and header are hidden on all authentication-related pages
 * to provide a clean, focused login and verification experience.
 */
export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Isolate all /auth related paths (login, register, 2SV)
  const isAuthPath = pathname?.startsWith('/auth');

  if (isAuthPath) {
    return (
      <main className="min-h-screen bg-background animate-in fade-in duration-700">
        {children}
      </main>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="h-20 flex items-center justify-between px-8 bg-primary shadow-xl border-b border-primary/10 sticky top-0 z-40">
          <div className="flex items-center gap-3 md:hidden">
            <div className="bg-white/20 p-2 rounded-lg">
              <Heart className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">HealthSphere AI</span>
          </div>
          <div className="flex-1" />
          <UserMenu />
        </header>
        <main className="min-h-screen p-4 md:p-8 bg-[#F2F4F7]">
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

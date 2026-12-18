"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  LogOut, 
  Moon, 
  Sun, 
  Monitor, 
  LogIn,
  MoreHorizontal
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { useFirebase } from '@/firebase'
import { signOut } from 'firebase/auth'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from 'next/link'

export function UserMenu() {
  const { auth, user } = useFirebase()
  const router = useRouter()
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark')
    setTheme(isDark ? 'dark' : 'light')
  }, [])

  const setThemeMode = (mode: 'light' | 'dark') => {
    setTheme(mode)
    if (mode === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
      // Redirect directly to the login (auth) page
      router.push('/auth')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <div className="flex items-center gap-4">
      {user && (
        <div className="hidden md:flex flex-col text-right">
          <span className="text-sm font-bold text-white leading-none">{user.displayName || 'User'}</span>
          <span className="text-[10px] text-white/60">{user.email}</span>
        </div>
      )}
      
      <div className="flex items-center gap-2">
        {user ? (
          <Avatar className="h-8 w-8 border border-white/20">
            <AvatarImage src={user.photoURL || undefined} />
            <AvatarFallback className="bg-primary-foreground text-primary font-bold">
              {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ) : (
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 hidden md:flex" asChild>
            <Link href="/auth">Sign In</Link>
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/30 rounded-full h-10 w-10">
              <MoreHorizontal className="h-6 w-6" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 mt-2 rounded-xl border-none shadow-2xl p-2 bg-white dark:bg-slate-900">
            {user ? (
              <>
                <DropdownMenuLabel className="px-3 py-2">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold">Account</span>
                    <span className="text-[10px] text-muted-foreground">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
              </>
            ) : (
              <>
                <DropdownMenuItem asChild className="rounded-lg gap-3 py-2.5 cursor-pointer md:hidden">
                  <Link href="/auth" className="flex items-center gap-3">
                    <LogIn className="w-4 h-4 text-muted-foreground" />
                    <span>Sign In</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="md:hidden" />
              </>
            )}
            
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="rounded-lg gap-3 py-2.5 cursor-pointer">
                <Monitor className="w-4 h-4 text-muted-foreground" />
                <span>Mode</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent className="rounded-xl border-none shadow-xl p-2 bg-white dark:bg-slate-900">
                  <DropdownMenuItem 
                    className="rounded-lg gap-3 py-2.5 cursor-pointer"
                    onClick={() => setThemeMode('light')}
                  >
                    <Sun className="w-4 h-4 text-muted-foreground" />
                    <span>Light Mode</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="rounded-lg gap-3 py-2.5 cursor-pointer"
                    onClick={() => setThemeMode('dark')}
                  >
                    <Moon className="w-4 h-4 text-muted-foreground" />
                    <span>Dark Mode</span>
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>

            {user && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="rounded-lg gap-3 py-2.5 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

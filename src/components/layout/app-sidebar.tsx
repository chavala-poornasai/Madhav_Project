
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Activity,
  Microscope,
  MessageSquare,
  LayoutDashboard,
  MapPin,
  FileText,
  Info,
  Heart,
  Home,
  UserCircle,
  ShieldCheck,
  Loader2
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarSeparator
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { useFirebase, useDoc } from "@/firebase"
import { doc } from "firebase/firestore"
import { useMemoFirebase } from "@/firebase/provider"

const menuItems = [
  { title: "Home", icon: Home, url: "/" },
  { title: "Risk Prediction", icon: Activity, url: "/predictions" },
  { title: "Medical Imaging", icon: Microscope, url: "/imaging" },
  { title: "Health Assistant", icon: MessageSquare, url: "/assistant" },
  { title: "Health Summary", icon: LayoutDashboard, url: "/summary" },
  { title: "Hospital Finder", icon: MapPin, url: "/finder" },
  { title: "Reports", icon: FileText, url: "/report" },
  { title: "About System", icon: Info, url: "/about" },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { user, firestore } = useFirebase()

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, 'users', user.uid)
  }, [firestore, user?.uid])

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)

  // Filter navigation items for administrators to provide a cleaner management view
  const filteredMenuItems = React.useMemo(() => {
    if (profile?.isAdmin) {
      // Hide patient-specific clinical modules for administrators
      return menuItems.filter(item => ["Home", "About System"].includes(item.title))
    }
    return menuItems
  }, [profile?.isAdmin])

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 flex items-center px-6">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <Heart className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold text-white group-data-[collapsible=icon]:hidden">
            HealthSphere AI
          </span>
        </div>
      </SidebarHeader>
      <SidebarSeparator className="bg-white/10" />
      <SidebarContent className="py-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/50 px-6 uppercase text-[10px] tracking-widest mb-2 group-data-[collapsible=icon]:hidden">
            {profile?.isAdmin ? 'Admin Navigation' : 'Main Navigation'}
          </SidebarGroupLabel>
          <SidebarMenu className="px-3 gap-1">
            {filteredMenuItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.url}
                  className={`
                    flex items-center gap-3 rounded-lg px-3 py-6 transition-all duration-200
                    ${pathname === item.url 
                      ? 'bg-white/10 text-white font-semibold' 
                      : 'text-white/70 hover:bg-white/5 hover:text-white'}
                  `}
                >
                  <Link href={item.url}>
                    <item.icon className="w-5 h-5" />
                    <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}

            {/* Admin Dashboard Link - Prominent entry point for administrators */}
            {profile?.isAdmin && (
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === "/admin"}
                  className={`
                    flex items-center gap-3 rounded-lg px-3 py-6 transition-all duration-200 mt-4 border border-white/20
                    ${pathname === "/admin" 
                      ? 'bg-secondary text-white font-semibold' 
                      : 'bg-white/5 text-white/90 hover:bg-white/20'}
                  `}
                >
                  <Link href="/admin">
                    <ShieldCheck className="w-5 h-5 text-secondary-foreground" />
                    <span className="group-data-[collapsible=icon]:hidden">Admin Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      
      {/* Footer navigation - Only visible for patients */}
      {!profile?.isAdmin && (
        <SidebarFooter className="p-4 group-data-[collapsible=icon]:hidden">
          <Button asChild variant="secondary" className="w-full justify-start gap-2 bg-white/10 hover:bg-white/20 text-white border-none py-6 rounded-xl">
            <Link href="/profile">
              <UserCircle className="w-5 h-5" />
              <span className="font-bold">Patient Profile</span>
            </Link>
          </Button>
        </SidebarFooter>
      )}
    </Sidebar>
  )
}

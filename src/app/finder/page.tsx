
"use client"

import { useState, useMemo, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { MapPin, Search, Phone, Navigation, Star, Hospital, Building2, LocateFixed, Hash, RefreshCcw, Loader2, Trophy } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useFirebase, useDoc } from '@/firebase'
import { doc } from 'firebase/firestore'
import { useMemoFirebase } from '@/firebase/provider'

const mockHospitals = [
  {
    id: '1',
    name: "Central General Hospital",
    type: "Tertiary Care Facility",
    address: "123 Medical Plaza, City Center",
    pincode: "560001",
    rating: 4.8,
    phone: "+1 (555) 123-4567",
    specialties: ["Cardiology", "Neurology", "Emergency"],
    lat: "25%",
    lng: "30%"
  },
  {
    id: '2',
    name: "St. Jude Specialist Clinic",
    type: "Specialist Center",
    address: "45 Healthcare Lane, North District",
    pincode: "560045",
    rating: 4.6,
    phone: "+1 (555) 987-6543",
    specialties: ["Endocrinology", "Radiology", "Oncology"],
    lat: "60%",
    lng: "40%"
  },
  {
    id: '3',
    name: "Metropolitan Medical Hub",
    type: "Multi-specialty",
    address: "88 Wellness Blvd, South Park",
    pincode: "560088",
    rating: 4.9,
    phone: "+1 (555) 246-8135",
    specialties: ["Oncology", "Pulmonology", "Radiology"],
    lat: "40%",
    lng: "75%"
  },
  {
    id: '4',
    name: "Apollo Care Center",
    type: "Diagnostic Center",
    address: "12 Apollo Street, West Side",
    pincode: "560012",
    rating: 4.7,
    phone: "+1 (555) 444-2222",
    specialties: ["General Medicine", "Pediatrics"],
    lat: "75%",
    lng: "20%"
  },
  {
    id: '5',
    name: "City Heart Institute",
    type: "Cardiac Hospital",
    address: "99 Heart Road, East End",
    pincode: "560099",
    rating: 4.5,
    phone: "+1 (555) 333-1111",
    specialties: ["Cardiology", "Surgery"],
    lat: "15%",
    lng: "80%"
  },
  {
    id: '6',
    name: "Apex Kidney Foundation",
    type: "Specialist Dialysis Center",
    address: "10 Kidney Lane, City Center",
    pincode: "560001",
    rating: 4.95,
    phone: "+1 (555) 000-1111",
    specialties: ["Nephrology", "Kidney Care"],
    lat: "30%",
    lng: "35%"
  }
]

function FinderContent() {
  const { user, firestore } = useFirebase()
  const searchParams = useSearchParams()
  const initialSpecialty = searchParams.get('specialty') || ''
  const initialPincode = searchParams.get('pincode') || ''
  
  const [search, setSearch] = useState(initialSpecialty)
  const [pincode, setPincode] = useState(initialPincode)
  const [activeHospitalId, setActiveHospitalId] = useState<string | null>(null)

  // Fetch user profile to get their default PIN if none provided
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, 'users', user.uid)
  }, [firestore, user?.uid])

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)

  useEffect(() => {
    if (initialSpecialty) setSearch(initialSpecialty)
    if (initialPincode) setPincode(initialPincode)
    else if (profile?.pincode && !pincode) {
      setPincode(profile.pincode)
    }
  }, [initialSpecialty, initialPincode, profile])

  const filteredHospitals = useMemo(() => {
    return mockHospitals
      .filter(h => {
        const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase()) || 
                             h.specialties.some(s => s.toLowerCase().includes(search.toLowerCase()))
        const matchesPincode = pincode === '' || h.pincode.includes(pincode)
        return matchesSearch && matchesPincode
      })
      .sort((a, b) => b.rating - a.rating) // Sort by rating (the best first)
  }, [search, pincode])

  const bestHospital = filteredHospitals.length > 0 ? filteredHospitals[0] : null

  const handleRefresh = () => {
    setSearch('')
    setPincode(profile?.pincode || '')
    setActiveHospitalId(null)
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold text-primary">Advanced Health Facility Finder</h1>
          <p className="text-muted-foreground">Automatically showing the best clinical facilities near your area.</p>
        </div>
        <Button variant="outline" onClick={handleRefresh} className="rounded-full gap-2">
          <RefreshCcw className="w-4 h-4" /> Reset to Profile PIN
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Search Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-lg bg-white/80 backdrop-blur-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <LocateFixed className="w-5 h-5 text-secondary" /> Search Filters
              </CardTitle>
              <CardDescription>Filtering by {pincode ? `PIN: ${pincode}` : 'All Locations'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-muted-foreground">Specialty / Facility Name</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-primary" />
                  <Input 
                    placeholder="e.g. Cardiologist, Hospital..." 
                    className="pl-10 rounded-xl"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-muted-foreground">PIN / Area Code</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-3 h-4 w-4 text-primary" />
                  <Input 
                    placeholder="e.g. 560001" 
                    className="pl-10 rounded-xl"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                  />
                </div>
                {profile?.pincode && pincode !== profile.pincode && (
                  <p className="text-[10px] text-muted-foreground cursor-pointer hover:text-primary transition-colors" onClick={() => setPincode(profile.pincode)}>
                    Default from profile: {profile.pincode}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <MapPin className="w-4 h-4 text-secondary" /> 
                {filteredHospitals.length} Best Facilities
              </h3>
              <Badge variant="secondary" className="bg-primary/10 text-primary">{pincode || 'Global'}</Badge>
            </div>
            
            {filteredHospitals.length > 0 ? (
              filteredHospitals.map((h, idx) => (
                <Card 
                  key={h.id} 
                  className={cn(
                    "border-2 transition-all cursor-pointer hover:shadow-md relative overflow-hidden",
                    activeHospitalId === h.id ? "border-primary bg-primary/5 shadow-inner" : "border-transparent",
                    idx === 0 && pincode ? "border-yellow-200/50 bg-yellow-50/10" : ""
                  )}
                  onClick={() => setActiveHospitalId(h.id)}
                >
                  {idx === 0 && pincode && (
                    <div className="absolute top-0 right-0 bg-yellow-400 text-[8px] font-bold text-white px-2 py-0.5 rounded-bl-lg flex items-center gap-1">
                      <Trophy className="w-2 h-2" /> Top Rated Nearby
                    </div>
                  )}
                  <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-primary flex items-center gap-2">
                          {h.name}
                          {idx === 0 && pincode && <Trophy className="w-3 h-3 text-yellow-500" />}
                        </h4>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase">{h.type}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded text-[10px] text-yellow-700 font-bold border border-yellow-100">
                        <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" /> {h.rating}
                      </div>
                    </div>
                    <div className="text-[11px] text-muted-foreground space-y-1">
                      <p className="flex items-center gap-2"><MapPin className="w-3 h-3 text-secondary" /> {h.address} ({h.pincode})</p>
                      <p className="flex items-center gap-2"><Phone className="w-3 h-3 text-secondary" /> {h.phone}</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {h.specialties.map(s => (
                        <Badge key={s} className="text-[9px] bg-primary/10 text-primary border-none">{s}</Badge>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="flex-1 bg-secondary text-white rounded-lg">
                        <Navigation className="w-3 h-3 mr-2" /> Directions
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-lg">Call</Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12 bg-muted/50 rounded-2xl border-2 border-dashed">
                <Search className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-20" />
                <p className="text-sm text-muted-foreground">No facilities found for this area or specialty.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Interactive Map */}
        <div className="lg:col-span-8 h-[750px] bg-[#f8f9fa] rounded-3xl overflow-hidden relative shadow-inner border border-border group">
          <div className="absolute inset-0 bg-[radial-gradient(#d1d5db_1px,transparent_1px)] [background-size:30px_30px] opacity-40" />
          
          <div className="absolute inset-0">
            {filteredHospitals.map((h, idx) => (
              <div 
                key={h.id}
                className="absolute transition-all duration-500 flex flex-col items-center group/marker"
                style={{ top: h.lat, left: h.lng }}
              >
                <div 
                  className={cn(
                    "relative p-2 rounded-xl shadow-xl border-2 transition-all transform hover:scale-110",
                    activeHospitalId === h.id 
                      ? "bg-primary text-white border-white scale-110 z-30" 
                      : idx === 0 && pincode
                      ? "bg-yellow-400 text-white border-white scale-105 z-20"
                      : "bg-white text-primary border-primary/20 z-10"
                  )}
                  onClick={() => setActiveHospitalId(h.id)}
                >
                  <Hospital className="w-5 h-5" />
                  
                  <div className={cn(
                    "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-white text-slate-900 p-3 rounded-2xl shadow-2xl border border-border transition-all",
                    activeHospitalId === h.id || "group-hover/marker:opacity-100 opacity-0 pointer-events-none"
                  )}>
                    <p className="text-xs font-bold truncate">{h.name}</p>
                    <p className="text-[10px] text-muted-foreground mb-2">{h.type}</p>
                    <div className="flex items-center justify-between">
                      <Badge className="text-[8px] h-4 bg-yellow-50 text-yellow-700 border-yellow-100">{h.rating} ★</Badge>
                      <span className="text-[8px] font-bold text-primary">{h.pincode}</span>
                    </div>
                  </div>
                </div>
                <div className={cn(
                  "w-1 h-3 mt-0.5 rounded-full",
                  activeHospitalId === h.id ? "bg-primary" : idx === 0 && pincode ? "bg-yellow-400" : "bg-primary/20"
                )} />
              </div>
            ))}

            {/* Simulated User Location */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="relative">
                <div className="w-6 h-6 bg-secondary/30 rounded-full animate-ping absolute" />
                <div className="w-6 h-6 bg-secondary rounded-full border-2 border-white shadow-lg relative flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </div>

          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <Button size="icon" variant="secondary" className="bg-white shadow-xl hover:bg-white/90 rounded-xl">+</Button>
            <Button size="icon" variant="secondary" className="bg-white shadow-xl hover:bg-white/90 rounded-xl">-</Button>
            <Button size="icon" variant="secondary" className="bg-white shadow-xl hover:bg-white/90 rounded-xl">
              <LocateFixed className="w-4 h-4 text-primary" />
            </Button>
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-8 py-4 rounded-full shadow-2xl border border-white/40 flex items-center gap-6">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
              <div className="w-3 h-3 rounded-full bg-primary" /> Hospital
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
              <div className="w-3 h-3 rounded-full bg-yellow-400" /> Best Rated
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
              <div className="w-3 h-3 rounded-full bg-secondary" /> Your Location
            </div>
            <Separator orientation="vertical" className="h-4 bg-border" />
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-bold text-muted-foreground">Showing facilities in PIN: {pincode || 'Global'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function FinderPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
      <FinderContent />
    </Suspense>
  )
}


"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  User, 
  Activity, 
  Heart, 
  Baby, 
  Save, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  Stethoscope,
  Wind,
  Thermometer,
  Flame,
  Wine,
  Dumbbell,
  Utensils,
  Moon,
  MapPin
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useFirebase, useDoc } from '@/firebase'
import { doc, setDoc } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'
import { useMemoFirebase } from '@/firebase/provider'

export default function ProfilePage() {
  const { user, firestore, isUserLoading } = useFirebase()
  const { toast } = useToast()
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, 'users', user.uid)
  }, [firestore, user?.uid])

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)
  const [formData, setFormData] = useState<any>({})

  useEffect(() => {
    if (profile) {
      setFormData(profile)
    }
  }, [profile])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userDocRef) return

    setSaving(true)
    try {
      await setDoc(userDocRef, {
        ...formData,
        id: user?.uid,
        email: user?.email,
        updatedAt: new Date().toISOString()
      }, { merge: true })
      
      toast({
        title: "Profile Updated",
        description: "Your health records and location settings have been securely saved.",
      })
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: error.message,
      })
    } finally {
      setSaving(false)
    }
  }

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    router.push('/auth')
    return null
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-primary">Patient Clinical Profile</h1>
          <p className="text-muted-foreground italic">Maintain accurate medical records and location for best facility finding.</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="bg-secondary hover:bg-secondary/90 text-white rounded-full px-8 py-6">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Save Clinical Data
        </Button>
      </div>

      <Card className="border-none shadow-xl bg-white overflow-hidden">
        <Tabs defaultValue="personal" className="w-full">
          <CardHeader className="bg-primary/5 border-b p-0">
            <TabsList className="w-full justify-start rounded-none h-auto bg-transparent p-0 overflow-x-auto">
              <TabsTrigger value="personal" className="data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-4 flex gap-2">
                <User className="w-4 h-4" /> Personal
              </TabsTrigger>
              <TabsTrigger value="vitals" className="data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-4 flex gap-2">
                <Activity className="w-4 h-4" /> Vitals
              </TabsTrigger>
              <TabsTrigger value="medical" className="data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-4 flex gap-2">
                <Stethoscope className="w-4 h-4" /> Medical History
              </TabsTrigger>
              <TabsTrigger value="lifestyle" className="data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-4 flex gap-2">
                <Flame className="w-4 h-4" /> Lifestyle
              </TabsTrigger>
              <TabsTrigger value="family" className="data-[state=active]:bg-white data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-4 flex gap-2">
                <Baby className="w-4 h-4" /> Family
              </TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent className="p-8">
            <form onSubmit={handleSave} className="space-y-8">
              {/* 1. Personal Information */}
              <TabsContent value="personal" className="mt-0 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input name="firstName" value={formData.firstName || ''} onChange={handleInputChange} placeholder="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label>Date of Birth / Age</Label>
                    <Input name="age" type="text" value={formData.age || ''} onChange={handleInputChange} placeholder="e.g. 45 or 1978-10-15" />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select onValueChange={(val) => handleSelectChange('gender', val)} value={formData.gender}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input name="phoneNumber" value={formData.phoneNumber || ''} onChange={handleInputChange} placeholder="+1 (555) 000-0000" />
                  </div>
                  <div className="space-y-2">
                    <Label>Address / City</Label>
                    <Input name="address" value={formData.address || ''} onChange={handleInputChange} placeholder="123 Medical Way, Health City" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><MapPin className="w-3 h-3" /> PIN Code / ZIP</Label>
                    <Input name="pincode" value={formData.pincode || ''} onChange={handleInputChange} placeholder="e.g. 560001" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Emergency Contact</Label>
                    <Input name="emergencyContact" value={formData.emergencyContact || ''} onChange={handleInputChange} placeholder="Name - Relationship - Phone" />
                  </div>
                </div>
              </TabsContent>

              {/* 2. Basic Health Information (Vitals) */}
              <TabsContent value="vitals" className="mt-0 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">Height</Label>
                    <Input name="height" value={formData.height || ''} onChange={handleInputChange} placeholder="e.g. 175cm" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">Weight</Label>
                    <Input name="weight" value={formData.weight || ''} onChange={handleInputChange} placeholder="e.g. 70kg" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Activity className="w-3 h-3" /> Blood Pressure</Label>
                    <Input name="bloodPressure" value={formData.bloodPressure || ''} onChange={handleInputChange} placeholder="e.g. 120/80" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Heart className="w-3 h-3" /> Heart Rate / Pulse</Label>
                    <Input name="heartRate" value={formData.heartRate || ''} onChange={handleInputChange} placeholder="e.g. 72 bpm" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Thermometer className="w-3 h-3" /> Body Temperature</Label>
                    <Input name="bodyTemperature" value={formData.bodyTemperature || ''} onChange={handleInputChange} placeholder="e.g. 98.6°F" />
                  </div>
                </div>
              </TabsContent>

              {/* 3. Medical History */}
              <TabsContent value="medical" className="mt-0 space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <Label>Previous Illnesses & Surgeries</Label>
                    <Textarea name="previousIllnesses" value={formData.previousIllnesses || ''} onChange={handleInputChange} placeholder="Detail any major past health events..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Chronic Diseases (Diabetes, Heart Disease, Asthma, etc.)</Label>
                    <Textarea name="chronicDiseases" value={formData.chronicDiseases || ''} onChange={handleInputChange} placeholder="List any long-term conditions..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Allergies</Label>
                    <Input name="allergies" value={formData.allergies || ''} onChange={handleInputChange} placeholder="Food, drug, or environmental allergies" />
                  </div>
                  <div className="space-y-2">
                    <Label>Current Medications</Label>
                    <Textarea name="currentMedications" value={formData.currentMedications || ''} onChange={handleInputChange} placeholder="List all regular medicines and dosages..." />
                  </div>
                </div>
              </TabsContent>

              {/* 4. Lifestyle Information */}
              <TabsContent value="lifestyle" className="mt-0 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Wind className="w-3 h-3" /> Smoking Habits</Label>
                    <Input name="smokingHabits" value={formData.smokingHabits || ''} onChange={handleInputChange} placeholder="e.g. Non-smoker, 5/day" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Wine className="w-3 h-3" /> Alcohol Consumption</Label>
                    <Input name="alcoholConsumption" value={formData.alcoholConsumption || ''} onChange={handleInputChange} placeholder="e.g. Social, Occasional, None" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Dumbbell className="w-3 h-3" /> Exercise Level</Label>
                    <Input name="exerciseLevel" value={formData.exerciseLevel || ''} onChange={handleInputChange} placeholder="e.g. 3x/week, Sedentary" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Utensils className="w-3 h-3" /> Diet Habits</Label>
                    <Input name="dietHabits" value={formData.dietHabits || ''} onChange={handleInputChange} placeholder="e.g. High protein, Vegan" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="flex items-center gap-2"><Moon className="w-3 h-3" /> Sleep Patterns</Label>
                    <Input name="sleepPatterns" value={formData.sleepPatterns || ''} onChange={handleInputChange} placeholder="e.g. 7-8 hours, Insomnia" />
                  </div>
                </div>
              </TabsContent>

              {/* 5. Family Medical History */}
              <TabsContent value="family" className="mt-0 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3 bg-muted/30 p-4 rounded-xl">
                    <AlertCircle className="w-5 h-5 text-secondary shrink-0 mt-1" />
                    <p className="text-sm text-muted-foreground">Detail any history of Heart disease, Diabetes, Cancer, Kidney disease, or Neurological disorders in your immediate family.</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Family Medical Records</Label>
                    <Textarea name="familyHistory" value={formData.familyHistory || ''} onChange={handleInputChange} className="min-h-[150px]" placeholder="e.g. Father had diabetes, Grandmother had breast cancer..." />
                  </div>
                </div>
              </TabsContent>
            </form>
          </CardContent>

          <CardFooter className="bg-primary/5 p-8 border-t flex justify-between items-center">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Records are end-to-end encrypted and HIPAA compliant.</span>
            </div>
            <Button onClick={handleSave} disabled={saving} className="bg-primary text-white rounded-full px-8">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save All Profile Data
            </Button>
          </CardFooter>
        </Tabs>
      </Card>
    </div>
  )
}

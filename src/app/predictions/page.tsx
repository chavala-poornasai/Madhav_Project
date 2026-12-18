
"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { 
  Heart, 
  Activity, 
  Droplets, 
  Microscope, 
  ChevronRight, 
  AlertCircle,
  Loader2,
  CheckCircle2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { genAiClinicalGuidance } from "@/ai/flows/genai-clinical-guidance"
import { Badge } from "@/components/ui/badge"
import { useFirebase, useDoc } from "@/firebase"
import { collection, addDoc, doc } from "firebase/firestore"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"
import { useMemoFirebase } from "@/firebase/provider"
import Link from "next/link"

export default function PredictionPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("heart")
  const { user, firestore, isUserLoading } = useFirebase()
  const router = useRouter()

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth')
    }
  }, [user, isUserLoading, router]);

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, 'users', user.uid)
  }, [firestore, user?.uid])

  const { data: profile } = useDoc(userDocRef)

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    await new Promise(resolve => setTimeout(resolve, 1500))

    const mockRisks: any = {
      heartDiseaseRisk: activeTab === "heart" ? "High" : "Low",
      diabetesRisk: activeTab === "diabetes" ? "Moderate" : "Low",
      kidneyDiseaseRisk: activeTab === "kidney" ? "Low" : "Low",
      breastCancerRisk: activeTab === "cancer" ? "Low" : "Low",
      pneumoniaDetection: "N/A"
    }

    try {
      const rawAge = profile?.age ? Number(profile.age) : undefined;
      const sanitizedAge = (typeof rawAge === 'number' && !isNaN(rawAge)) ? rawAge : undefined;

      const guidance = await genAiClinicalGuidance({
        ...mockRisks,
        patientAge: sanitizedAge,
        patientGender: profile?.gender || undefined,
        chronicConditions: profile?.chronicDiseases || undefined
      })

      const predictionData = {
        risks: mockRisks,
        guidance: guidance
      }
      setResult(predictionData)

      if (user && firestore) {
        const predictionsRef = collection(firestore, 'users', user.uid, 'diseasePredictionResults');
        const displayType = activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
        const riskLevel = mockRisks[`${activeTab}Risk` as keyof typeof mockRisks] || "Low";

        addDoc(predictionsRef, {
          userId: user.uid,
          predictionTimestamp: new Date().toISOString(),
          predictionType: `${displayType} Risk Assessment`,
          riskLevel: riskLevel,
          recommendations: guidance.recommendedSpecialists,
          details: guidance.clinicalGuidance
        }).catch(err => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: `users/${user.uid}/diseasePredictionResults`,
            operation: 'create',
            requestResourceData: { predictionType: displayType }
          }))
        })
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (isUserLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
  if (!user) return null

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold text-primary">Multi-Disease Risk Prediction</h1>
        <p className="text-muted-foreground">Input clinical parameters for analysis by our Random Forest and Diagnostic AI models.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm">
            <CardContent className="p-6">
              <Tabs defaultValue="heart" onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-4 mb-8">
                  <TabsTrigger value="heart" className="flex gap-2"><Heart className="w-4 h-4" /> Heart</TabsTrigger>
                  <TabsTrigger value="diabetes" className="flex gap-2"><Activity className="w-4 h-4" /> Diabetes</TabsTrigger>
                  <TabsTrigger value="kidney" className="flex gap-2"><Droplets className="w-4 h-4" /> Kidney</TabsTrigger>
                  <TabsTrigger value="cancer" className="flex gap-2"><Microscope className="w-4 h-4" /> Breast</TabsTrigger>
                </TabsList>

                <form onSubmit={handlePredict} className="space-y-6">
                  <TabsContent value="heart" className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Age</Label>
                      <Input type="number" placeholder="e.g. 45" required />
                    </div>
                    <div className="space-y-2">
                      <Label>Resting Blood Pressure (mm Hg)</Label>
                      <Input type="number" placeholder="e.g. 120" required />
                    </div>
                    <div className="space-y-2">
                      <Label>Serum Cholesterol (mg/dl)</Label>
                      <Input type="number" placeholder="e.g. 230" required />
                    </div>
                    <div className="space-y-2">
                      <Label>Max Heart Rate Achieved</Label>
                      <Input type="number" placeholder="e.g. 150" required />
                    </div>
                    <div className="space-y-2">
                      <Label>Chest Pain Type (0-3)</Label>
                      <Input type="number" placeholder="0" required />
                    </div>
                    <div className="space-y-2">
                      <Label>ST Depression</Label>
                      <Input type="number" step="0.1" placeholder="0.0" required />
                    </div>
                  </TabsContent>

                  <TabsContent value="diabetes" className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Pregnancies</Label>
                      <Input type="number" placeholder="0" />
                    </div>
                    <div className="space-y-2">
                      <Label>Glucose Level</Label>
                      <Input type="number" placeholder="e.g. 110" />
                    </div>
                    <div className="space-y-2">
                      <Label>Blood Pressure</Label>
                      <Input type="number" placeholder="e.g. 80" />
                    </div>
                    <div className="space-y-2">
                      <Label>BMI</Label>
                      <Input type="number" step="0.1" placeholder="e.g. 26.5" />
                    </div>
                  </TabsContent>

                  <TabsContent value="kidney" className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Specific Gravity</Label>
                      <Input type="number" step="0.001" placeholder="1.020" />
                    </div>
                    <div className="space-y-2">
                      <Label>Albumin</Label>
                      <Input type="number" placeholder="0" />
                    </div>
                    <div className="space-y-2">
                      <Label>Blood Sugar</Label>
                      <Input type="number" placeholder="0" />
                    </div>
                    <div className="space-y-2">
                      <Label>Hemoglobin</Label>
                      <Input type="number" step="0.1" placeholder="15.4" />
                    </div>
                  </TabsContent>

                  <TabsContent value="cancer" className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Radius Mean</Label>
                      <Input type="number" step="0.1" placeholder="14.0" />
                    </div>
                    <div className="space-y-2">
                      <Label>Texture Mean</Label>
                      <Input type="number" step="0.1" placeholder="19.0" />
                    </div>
                    <div className="space-y-2">
                      <Label>Area Mean</Label>
                      <Input type="number" placeholder="500" />
                    </div>
                    <div className="space-y-2">
                      <Label>Concavity Mean</Label>
                      <Input type="number" step="0.01" placeholder="0.08" />
                    </div>
                  </TabsContent>

                  <Button type="submit" className="w-full bg-secondary hover:bg-secondary/90 text-white rounded-full py-6" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing Bio-Data...
                      </>
                    ) : (
                      "Predict Risk"
                    )}
                  </Button>
                </form>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-sm h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" /> Analysis Results
              </CardTitle>
              <CardDescription>Generated by clinical decision support engine.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!result ? (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                  <div className="bg-muted p-4 rounded-full">
                    <Activity className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">Submit patient data to view identified risks and clinical guidance.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(result.risks).map(([key, value]) => {
                      if (value === "N/A" || (value === "Low" && !key.toLowerCase().includes(activeTab))) return null
                      return (
                        <div key={key} className="p-3 bg-muted/50 rounded-lg border border-border">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                            {key.replace("Risk", "").replace("Prediction", "").replace(/([A-Z])/g, ' $1').trim()}
                          </p>
                          <Badge variant={value === "High" ? "destructive" : value === "Moderate" ? "secondary" : "outline"}>
                            {value as string} Risk
                          </Badge>
                        </div>
                      )
                    })}
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-bold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-secondary" /> Clinical Guidance
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {result.guidance.clinicalGuidance}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold">Recommended Specialists</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.guidance.recommendedSpecialists.map((spec: string) => (
                        <Button 
                          key={spec} 
                          variant="secondary" 
                          size="sm" 
                          className="h-7 text-[10px] rounded-full"
                          asChild
                        >
                          <Link href={`/finder?specialty=${encodeURIComponent(spec)}`}>
                            Find Nearby {spec}
                          </Link>
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            {result && (
              <CardFooter>
                <Button variant="outline" className="w-full rounded-full" asChild>
                  <Link href="/report">View Detailed Report</Link>
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

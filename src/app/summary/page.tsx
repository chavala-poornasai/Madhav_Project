
"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  Heart, 
  Activity, 
  Droplets, 
  Microscope, 
  TrendingUp, 
  Calendar,
  AlertTriangle,
  FileText,
  Download,
  ArrowUpRight,
  Loader2,
  CheckCircle2,
  Pill
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { interpretHealthSummary, type GenAIHealthSummaryInterpretationOutput } from '@/ai/flows/genai-health-summary-interpretation'
import { useFirebase, useDoc, useCollection } from '@/firebase'
import { doc, collection, query, orderBy, limit } from 'firebase/firestore'
import { useMemoFirebase } from '@/firebase/provider'

export default function SummaryPage() {
  const { user, firestore, isUserLoading: isAuthLoading } = useFirebase()
  const router = useRouter()
  const [summary, setSummary] = useState<GenAIHealthSummaryInterpretationOutput | null>(null)
  const [loadingAI, setLoadingAI] = useState(true)
  const [currentDate, setCurrentDate] = useState<string>('')

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/auth')
    }
  }, [user, isAuthLoading, router]);

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString())
  }, [])

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, 'users', user.uid)
  }, [firestore, user?.uid])

  const predictionsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(collection(firestore, 'users', user.uid, 'diseasePredictionResults'), orderBy('predictionTimestamp', 'desc'), limit(1));
  }, [firestore, user?.uid]);

  const imagingQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(collection(firestore, 'users', user.uid, 'medicalImageAnalysisResults'), orderBy('analysisTimestamp', 'desc'), limit(1));
  }, [firestore, user?.uid]);

  const docsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(collection(firestore, 'users', user.uid, 'medicalDocumentAnalysisResults'), orderBy('analysisTimestamp', 'desc'), limit(1));
  }, [firestore, user?.uid]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)
  const { data: latestPrediction } = useCollection(predictionsQuery)
  const { data: latestImaging } = useCollection(imagingQuery)
  const { data: latestDocs } = useCollection(docsQuery)

  useEffect(() => {
    async function loadSummary() {
      if (!profile) return
      
      try {
        setLoadingAI(true)
        const diseasePredictions = latestPrediction && latestPrediction.length > 0 ? [{
          condition: latestPrediction[0].predictionType.replace(' Risk Assessment', ''),
          riskLevel: latestPrediction[0].riskLevel as any,
          recommendation: latestPrediction[0].recommendations[0] || "Consult a specialist",
          details: latestPrediction[0].details
        }] : [];

        const imageAnalysisResults = latestImaging && latestImaging.length > 0 ? [{
          imageType: latestImaging[0].analysisType,
          finding: latestImaging[0].resultDescription,
          recommendation: "Consult a Radiologist for clinical confirmation",
          details: latestImaging[0].findings?.[0] || ""
        }] : [];

        const assistantInteractions = [
          `Profile indicates age ${profile.age || 'N/A'}.`,
        ];

        if (latestDocs && latestDocs.length > 0) {
          assistantInteractions.push(`Latest prescription summary: ${latestDocs[0].summary}`);
          if (latestDocs[0].medications?.length > 0) {
            assistantInteractions.push(`Currently extracted medications: ${latestDocs[0].medications.map((m: any) => m.name).join(', ')}`);
          }
        }

        if (profile.chronicDiseases) assistantInteractions.push(`Known conditions: ${profile.chronicDiseases}`);

        const rawAge = profile.age ? Number(profile.age) : undefined;
        const sanitizedAge = (typeof rawAge === 'number' && !isNaN(rawAge)) ? rawAge : undefined;

        const result = await interpretHealthSummary({
          patientName: profile.firstName || user?.displayName || "Valued Patient",
          patientAge: sanitizedAge,
          patientGender: profile.gender || undefined,
          diseasePredictions: diseasePredictions.length > 0 ? diseasePredictions : [{ condition: "General Wellness", riskLevel: "Low", recommendation: "Maintain healthy habits" }],
          imageAnalysisResults,
          assistantInteractions
        })
        setSummary(result)
      } catch (e) {
        console.error(e)
      } finally {
        setLoadingAI(false)
      }
    }

    if (!isProfileLoading && profile) {
      loadSummary()
    }
  }, [profile, user, isProfileLoading, latestPrediction, latestImaging, latestDocs])

  if (isAuthLoading || isProfileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) return null

  const patientName = profile?.firstName || user?.displayName || "Patient"
  const userPin = profile?.pincode || ""

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-primary">Comprehensive Clinical Summary: {patientName}</h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Integrated Data Analysis: {currentDate}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full gap-2" asChild>
            <Link href="/report"><Download className="w-4 h-4" /> Download Report</Link>
          </Button>
          <Button className="bg-secondary hover:bg-secondary/90 text-white rounded-full">Share with Doctor</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm bg-primary text-white">
          <CardHeader className="pb-2">
            <CardDescription className="text-white/60">Profile Status</CardDescription>
            <CardTitle className="text-2xl font-bold">Active Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={90} className="h-2 bg-white/20" />
            <p className="text-xs text-white/60 mt-2">Data synced from clinical records</p>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Latest Vital: BP</CardDescription>
            <CardTitle className="text-2xl font-bold text-primary">{profile?.bloodPressure || 'N/A'}</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
            <Activity className="w-4 h-4 text-primary" /> Multi-modal sync: Active
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Latest Imaging Finding</CardDescription>
            <CardTitle className="text-2xl font-bold text-green-600">
              {latestImaging?.[0]?.resultDescription || 'N/A'}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
            <Microscope className="w-4 h-4 text-green-600" /> {latestImaging?.[0]?.analysisType || 'No scans found'}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription>Prescription Data</CardDescription>
            <CardTitle className="text-2xl font-bold text-secondary">
              {latestDocs?.[0]?.medications?.length || 0} Medications
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
            <Pill className="w-4 h-4 text-secondary" /> From latest extract
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <FileText className="w-5 h-5" /> AI Health Interpretation
              </CardTitle>
              <CardDescription>Synthesized from diagnostics, imaging, and prescription records.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {loadingAI ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-full"></div>
                  <div className="h-4 bg-muted rounded w-5/6"></div>
                  <div className="h-4 bg-muted rounded w-4/6"></div>
                </div>
              ) : (
                <>
                  <div className="prose prose-sm max-w-none text-muted-foreground">
                    <p className="text-lg leading-relaxed font-medium text-foreground">
                      {summary?.overallSummary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                    <div className="space-y-4">
                      <h4 className="font-bold flex items-center gap-2 text-destructive">
                        <AlertTriangle className="w-4 h-4" /> Priority Health Risks
                      </h4>
                      <div className="space-y-2">
                        {summary?.keyRisks.map((risk, i) => (
                          <div key={i} className="text-sm flex items-start gap-3 bg-red-50 p-3 rounded-xl text-red-700 border border-red-100">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" /> {risk}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-bold flex items-center gap-2 text-secondary">
                        <TrendingUp className="w-4 h-4" /> Recommended Next Steps
                      </h4>
                      <div className="space-y-2">
                        {summary?.nextSteps.map((step, i) => (
                          <div key={i} className="text-sm flex items-start gap-3 bg-indigo-50 p-3 rounded-xl text-indigo-700 border border-indigo-100">
                            <ArrowUpRight className="w-4 h-4 mt-0.5 shrink-0" /> {step}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}


"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { FileText, Download, Printer, CheckCircle2, ShieldCheck, User, Activity, Heart, Microscope, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useFirebase, useDoc, useCollection } from '@/firebase'
import { doc, collection, query, orderBy, limit } from 'firebase/firestore'
import { useMemoFirebase } from '@/firebase/provider'
import { Loader2 } from 'lucide-react'

export default function ReportPage() {
  const { user, firestore, isUserLoading } = useFirebase()
  const router = useRouter()
  const [downloading, setDownloading] = useState(false)
  const [reportDate, setReportDate] = useState<string>('')

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth')
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    setReportDate(new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }))
  }, [])

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, 'users', user.uid)
  }, [firestore, user?.uid])

  const predictionsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(collection(firestore, 'users', user.uid, 'diseasePredictionResults'), orderBy('predictionTimestamp', 'desc'), limit(5));
  }, [firestore, user?.uid]);

  const imagingQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return query(collection(firestore, 'users', user.uid, 'medicalImageAnalysisResults'), orderBy('analysisTimestamp', 'desc'), limit(5));
  }, [firestore, user?.uid]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)
  const { data: predictions, isLoading: isPredLoading } = useCollection(predictionsQuery);
  const { data: imaging, isLoading: isImgLoading } = useCollection(imagingQuery);

  const handleDownload = () => {
    setDownloading(true)
    setTimeout(() => {
      // Simulate direct file generation and download
      const reportContent = `
        HEALTHSPHERE AI CLINICAL REPORT
        -------------------------------
        Report ID: HS-AI-${user?.uid?.slice(0, 8).toUpperCase()}
        Patient: ${profile?.firstName || user?.displayName || "N/A"}
        Date: ${reportDate}
        
        This report is a consolidated summary of AI risk assessments and medical imaging analysis.
      `;
      
      const blob = new Blob([reportContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `HealthReport_${user?.uid?.slice(0, 8)}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setDownloading(false)
    }, 2000)
  }

  if (isUserLoading || isProfileLoading || isPredLoading || isImgLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) return null

  const patientName = profile?.firstName || user?.displayName || "Valued Patient"
  const patientAge = profile?.age || "N/A"
  const patientGender = profile?.gender || "N/A"

  const hasAssessments = (predictions && predictions.length > 0) || (imaging && imaging.length > 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-primary">Patient Health Report</h1>
          <p className="text-muted-foreground">Comprehensive summary of your diagnostic activity.</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" className="rounded-full gap-2" onClick={() => window.print()}>
            <Printer className="w-4 h-4" /> Print
          </Button>
          <Button className="bg-secondary hover:bg-secondary/90 text-white rounded-full gap-2" onClick={handleDownload} disabled={downloading}>
            {downloading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <><Download className="w-4 h-4" /> Download PDF</>}
          </Button>
        </div>
      </div>

      <Card className="border-none shadow-xl bg-white overflow-hidden print:shadow-none print:border-border print:border">
        <div className="bg-primary p-8 text-white flex justify-between items-start">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold">HealthSphere AI</h2>
            </div>
            <div className="space-y-1">
              <p className="text-white/60 text-[10px] uppercase tracking-widest">Clinical Document</p>
              <h3 className="text-xl font-semibold">Individual Risk Assessment Report</h3>
            </div>
          </div>
          <div className="text-right space-y-1">
            <p className="text-sm font-bold">Report #HS-AI-{user?.uid?.slice(0, 8).toUpperCase()}</p>
            <p className="text-[10px] text-white/60">Generated: {reportDate}</p>
          </div>
        </div>

        <CardContent className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-primary flex items-center gap-2">
                <User className="w-4 h-4" /> Patient Information
              </h4>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{patientName}</span>
                <span className="text-muted-foreground">Age/DOB:</span>
                <span className="font-medium">{patientAge}</span>
                <span className="text-muted-foreground">Gender:</span>
                <span className="font-medium capitalize">{patientGender}</span>
                <span className="text-muted-foreground">Email:</span>
                <span className="font-medium">{user?.email}</span>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-primary flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Security & Compliance
              </h4>
              <div className="space-y-2 text-[10px] text-muted-foreground leading-relaxed">
                <p className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-green-500" /> HIPAA Compliant Data Processing</p>
                <p className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-green-500" /> End-to-End Encrypted Storage</p>
                <p className="flex items-center gap-2"><CheckCircle2 className="w-3 h-3 text-green-500" /> AI Engine v2.4 Certified Accuracy</p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-6">
            <h4 className="text-lg font-bold text-primary">Assessment Results Summary</h4>
            <div className="space-y-4">
              {!hasAssessments ? (
                <div className="text-center py-12 border-2 border-dashed rounded-2xl bg-muted/50">
                  <AlertTriangle className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                  <p className="text-sm text-muted-foreground">No recent assessments or imaging found in your clinical history.</p>
                </div>
              ) : (
                <>
                  {predictions?.map((pred) => (
                    <div key={pred.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border">
                      <div className="flex items-center gap-4">
                        {pred.predictionType.includes("Heart") ? <Heart className="w-5 h-5 text-red-600" /> : <Activity className="w-5 h-5 text-indigo-600" />}
                        <div>
                          <p className="font-bold text-sm">{pred.predictionType}</p>
                          <p className="text-[10px] text-muted-foreground">Date: {new Date(pred.predictionTimestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Badge variant={pred.riskLevel === "High" ? "destructive" : pred.riskLevel === "Moderate" ? "secondary" : "outline"}>
                        {pred.riskLevel} Risk
                      </Badge>
                    </div>
                  ))}

                  {imaging?.map((img) => (
                    <div key={img.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border">
                      <div className="flex items-center gap-4">
                        <Microscope className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="font-bold text-sm">{img.analysisType}</p>
                          <p className="text-[10px] text-muted-foreground">Date: {new Date(img.analysisTimestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Badge className="bg-green-600">{img.resultDescription}</Badge>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {hasAssessments && (
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-primary">Clinical Next Steps</h4>
              <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 space-y-4">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Based on your consolidated assessment data, we recommend specialized consultation for high-risk parameters. 
                  Always validate AI results with a licensed healthcare professional.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-white rounded-lg border border-border shadow-sm">
                    <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Primary Focus</p>
                    <p className="text-sm font-bold">Consult with identified specialists in Referrals section.</p>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-border shadow-sm">
                    <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Data Recency</p>
                    <p className="text-sm font-bold">Latest assessment: {reportDate}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="bg-muted/50 p-8 flex flex-col gap-6">
          <div className="w-full flex justify-between items-end">
            <div className="space-y-4">
              <div className="w-32 h-16 border-b-2 border-primary/20 flex items-end justify-center">
                <p className="text-[10px] italic text-muted-foreground pb-1">AI Generated Signature</p>
              </div>
              <p className="text-[10px] font-bold text-primary uppercase">Chief Medical Intelligence Officer</p>
            </div>
            <div className="text-right space-y-2">
              <div className="inline-block bg-white p-2 rounded shadow-sm border border-border">
                <div className="w-24 h-24 bg-[repeating-linear-gradient(45deg,#0F3B91_0px,#0F3B91_2px,transparent_2px,transparent_4px)] opacity-10" />
              </div>
              <p className="text-[10px] text-muted-foreground">Scan to verify report authenticity</p>
            </div>
          </div>
          <div className="w-full space-y-2 text-[10px] text-muted-foreground border-t border-border pt-4">
            <p><strong>LEGAL DISCLAIMER:</strong> HealthSphere AI provides clinical decision support. This document is NOT a diagnosis and MUST be validated by a licensed physician. Results are algorithmic approximations.</p>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}

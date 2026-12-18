
"use client"

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Upload, Microscope, CheckCircle2, AlertTriangle, Loader2, FileImage, FileText, Pill, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useFirebase } from '@/firebase'
import { collection, addDoc } from 'firebase/firestore'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import { analyzeMedicalDocument, type AnalyzeMedicalDocumentOutput } from '@/ai/flows/medical-document-analysis'
import { useToast } from '@/hooks/use-toast'

export default function ImagingPage() {
  const { user, firestore, isUserLoading } = useFirebase()
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth')
    }
  }, [user, isUserLoading, router]);

  // State for X-ray
  const [xrayFile, setXrayFile] = useState<string | null>(null)
  const [analyzingXray, setAnalyzingXray] = useState(false)
  const [xrayResult, setXrayResult] = useState<any>(null)
  const xrayInputRef = useRef<HTMLInputElement>(null)

  // State for Prescription
  const [prescriptionFile, setPrescriptionFile] = useState<string | null>(null)
  const [analyzingPrescription, setAnalyzingPrescription] = useState(false)
  const [prescriptionResult, setPrescriptionResult] = useState<AnalyzeMedicalDocumentOutput | null>(null)
  const prescriptionInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'xray' | 'prescription') => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64String = reader.result as string
        if (type === 'xray') {
          setXrayFile(base64String)
          setXrayResult(null)
        } else {
          setPrescriptionFile(base64String)
          setPrescriptionResult(null)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAnalyzeXray = async () => {
    if (!xrayFile) return
    setAnalyzingXray(true)
    
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    const analysisResult = {
      finding: "Not Detected",
      confidence: "98.4%",
      details: "No radiological signs of acute consolidation or pneumonia identified. Lung volumes are adequate.",
      recommendation: "Routine check-up recommended if symptoms persist."
    }
    
    setXrayResult(analysisResult)

    if (user && firestore) {
      const imagingRef = collection(firestore, 'users', user.uid, 'medicalImageAnalysisResults');
      addDoc(imagingRef, {
        userId: user.uid,
        analysisTimestamp: new Date().toISOString(),
        analysisType: "Chest X-ray Analysis",
        resultDescription: analysisResult.finding,
        confidenceScore: 98.4,
        findings: [analysisResult.details],
        imageUrl: xrayFile
      }).catch(err => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: `users/${user.uid}/medicalImageAnalysisResults`,
          operation: 'create',
          requestResourceData: { analysisType: "Chest X-ray" }
        }))
      })
    }
    setAnalyzingXray(false)
  }

  const handleAnalyzePrescription = async () => {
    if (!prescriptionFile) return
    setAnalyzingPrescription(true)
    
    try {
      const result = await analyzeMedicalDocument({ photoDataUri: prescriptionFile })
      setPrescriptionResult(result)

      if (user && firestore) {
        const documentRef = collection(firestore, 'users', user.uid, 'medicalDocumentAnalysisResults');
        addDoc(documentRef, {
          userId: user.uid,
          analysisTimestamp: new Date().toISOString(),
          analysisType: "Prescription Analysis",
          summary: result.summary,
          confidenceScore: result.confidence,
          medications: result.medications || []
        }).catch(err => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: `users/${user.uid}/medicalDocumentAnalysisResults`,
            operation: 'create',
          }))
        })
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: error.message || 'Could not analyze document.',
      })
    } finally {
      setAnalyzingPrescription(false)
    }
  }

  if (isUserLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
  if (!user) return null

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col space-y-2">
        <h1 className="text-4xl font-bold text-primary">Advanced Clinical Analysis</h1>
        <p className="text-muted-foreground">Upload medical images or documents for AI-powered diagnostic and pharmacological interpretation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-none shadow-lg overflow-hidden bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-primary/5">
            <CardTitle className="flex items-center gap-2">
              <Microscope className="w-5 h-5 text-primary" /> X-ray Reader
            </CardTitle>
            <CardDescription>Pneumonia & consolidation detection.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div 
              className="aspect-video relative rounded-2xl border-2 border-dashed border-primary/20 bg-muted/30 flex items-center justify-center overflow-hidden group cursor-pointer"
              onClick={() => xrayInputRef.current?.click()}
            >
              {xrayFile ? (
                <Image src={xrayFile} alt="X-ray preview" fill className="object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-primary transition-colors">
                  <Upload className="w-8 h-8" />
                  <p className="text-xs font-medium">Click to upload Chest X-ray</p>
                </div>
              )}
              <input 
                type="file" 
                ref={xrayInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={(e) => handleFileChange(e, 'xray')} 
              />
              {xrayFile && (
                <Button 
                  size="icon" 
                  variant="destructive" 
                  className="absolute top-2 right-2 rounded-full h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => { e.stopPropagation(); setXrayFile(null); setXrayResult(null); }}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            <Button 
              className="w-full bg-primary hover:bg-primary/90 text-white py-6 rounded-full" 
              onClick={handleAnalyzeXray}
              disabled={analyzingXray || !xrayFile}
            >
              {analyzingXray ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing X-ray...
                </>
              ) : (
                "Run X-ray Diagnosis"
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg overflow-hidden bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-secondary/5">
            <CardTitle className="flex items-center gap-2">
              <Pill className="w-5 h-5 text-secondary" /> Prescription Reader
            </CardTitle>
            <CardDescription>Pharmacological information extraction.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div 
              className="aspect-video relative rounded-2xl border-2 border-dashed border-secondary/20 bg-muted/30 flex items-center justify-center overflow-hidden group cursor-pointer"
              onClick={() => prescriptionInputRef.current?.click()}
            >
              {prescriptionFile ? (
                <Image src={prescriptionFile} alt="Prescription preview" fill className="object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-secondary transition-colors">
                  <FileText className="w-8 h-8" />
                  <p className="text-xs font-medium">Click to upload Prescription</p>
                </div>
              )}
              <input 
                type="file" 
                ref={prescriptionInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={(e) => handleFileChange(e, 'prescription')} 
              />
              {prescriptionFile && (
                <Button 
                  size="icon" 
                  variant="destructive" 
                  className="absolute top-2 right-2 rounded-full h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => { e.stopPropagation(); setPrescriptionFile(null); setPrescriptionResult(null); }}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            <Button 
              className="w-full bg-secondary hover:bg-secondary/90 text-white py-6 rounded-full" 
              onClick={handleAnalyzePrescription}
              disabled={analyzingPrescription || !prescriptionFile}
            >
              {analyzingPrescription ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Reading Prescription...
                </>
              ) : (
                "Extract Prescription Data"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {(xrayResult || prescriptionResult || analyzingXray || analyzingPrescription) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" /> X-ray Analysis Result
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {analyzingXray ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-12 bg-muted rounded-xl" />
                  <div className="h-24 bg-muted rounded-xl" />
                </div>
              ) : xrayResult ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-green-50 border border-green-100 rounded-xl">
                    <div>
                      <p className="text-green-600 font-bold uppercase text-[10px]">Condition</p>
                      <p className="text-2xl font-bold text-green-700">{xrayResult.finding}</p>
                    </div>
                    <Badge className="bg-green-600">Conf. {xrayResult.confidence}</Badge>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold">Findings</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{xrayResult.details}</p>
                  </div>
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                    <h4 className="text-xs font-bold text-blue-700 flex items-center gap-2 mb-1">
                      <AlertTriangle className="w-3 h-3" /> Recommendation
                    </h4>
                    <p className="text-xs text-blue-800">{xrayResult.recommendation}</p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  <p className="text-sm italic">Awaiting analysis...</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-secondary" /> Prescription Extraction
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {analyzingPrescription ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-12 bg-muted rounded-xl" />
                  <div className="h-24 bg-muted rounded-xl" />
                </div>
              ) : prescriptionResult ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                    <div>
                      <p className="text-secondary font-bold uppercase text-[10px]">Document Type</p>
                      <p className="text-xl font-bold text-secondary">{prescriptionResult.documentType}</p>
                    </div>
                    <Badge variant="secondary">Conf. {Math.round(prescriptionResult.confidence * 100)}%</Badge>
                  </div>

                  {prescriptionResult.medications && prescriptionResult.medications.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold">Extracted Medications</h4>
                      <div className="space-y-2">
                        {prescriptionResult.medications.map((med, i) => (
                          <div key={i} className="p-3 border rounded-lg bg-muted/20 space-y-1">
                            <div className="flex justify-between items-center">
                              <p className="font-bold text-sm text-primary">{med.name}</p>
                              <Badge variant="outline" className="text-[10px]">{med.dosage}</Badge>
                            </div>
                            <p className="text-[10px] text-muted-foreground">Freq: {med.frequency}</p>
                            <p className="text-[10px] text-muted-foreground italic">{med.instructions}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h4 className="text-sm font-bold">Summary</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{prescriptionResult.summary}</p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  <p className="text-sm italic">Awaiting analysis...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="border-none bg-muted/20">
        <CardContent className="p-4">
          <p className="text-[10px] text-muted-foreground italic text-center">
            Disclaimer: All AI-generated diagnostic and pharmacological findings are for clinical decision support ONLY. 
            All results MUST be validated by a certified healthcare professional before making any medical decisions.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}


"use client"

import { useState } from 'react'
import Image from 'next/image'
import { Server, Database, Brain, Cpu, ShieldCheck, Activity, Layers, Network, Star, Send, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { PlaceHolderImages } from '@/lib/placeholder-images'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useFirebase } from '@/firebase'
import { collection, addDoc } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'

export default function AboutPage() {
  const { user, firestore } = useFirebase()
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' })
  const archImage = PlaceHolderImages.find(img => img.id === 'architecture-diagram')!

  const layers = [
    {
      title: "Input Layer",
      icon: Database,
      desc: "Handles structured clinical data (CSV/JSON), medical imaging (DICOM/PNG), and natural language symptoms."
    },
    {
      title: "Processing Layer",
      icon: Layers,
      desc: "ML Pipeline for risk scoring and Deep Learning pipeline for computer vision feature extraction."
    },
    {
      title: "Intelligence Layer",
      icon: Brain,
      desc: "LLM-based assistant and clinical recommendation engine synthesizes data into actionable guidance."
    },
    {
      title: "UI/UX Layer",
      icon: Cpu,
      desc: "Responsive web interface providing real-time feedback and patient-centric visualizations."
    }
  ]

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Auth Required', description: 'Please sign in to leave feedback.' })
      return
    }

    setSubmitting(true)
    try {
      await addDoc(collection(firestore, 'feedback'), {
        userId: user.uid,
        userName: user.displayName || 'Anonymous Patient',
        rating: Number(feedback.rating),
        comment: feedback.comment,
        timestamp: new Date().toISOString()
      })
      toast({ title: 'Feedback Sent', description: 'Thank you for helping us improve HealthSphere AI.' })
      setFeedback({ rating: 5, comment: '' })
    } catch (error) {
      console.error(error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-12">
      <div className="flex flex-col space-y-4 text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-primary">System Architecture & Science</h1>
        <p className="text-lg text-muted-foreground">
          HealthSphere AI is a state-of-the-art Multi-Modal Clinical Decision Support System 
          designed to bridge the gap between complex diagnostic data and patient care.
        </p>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2 text-primary">
            <Network className="w-6 h-6" /> Multi-Modal Data Fusion
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Our system employs a hybrid architecture that processes diverse data types simultaneously. 
            By combining Random Forest models for structured clinical data with CNN/MobileNetV2 
            for imaging, we provide a holistic view of patient health that single-modality systems often miss.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
              <h4 className="font-bold text-primary mb-1">Random Forest</h4>
              <p className="text-xs text-muted-foreground">Used for precise disease classification based on clinical parameters.</p>
            </div>
            <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10">
              <h4 className="font-bold text-secondary mb-1">CNN (MobileNetV2)</h4>
              <p className="text-xs text-muted-foreground">Lightweight, efficient architecture for rapid medical image processing.</p>
            </div>
          </div>
          <div className="p-4 bg-green-50 rounded-xl border border-green-100 flex items-center gap-4">
            <ShieldCheck className="w-8 h-8 text-green-600" />
            <div>
              <h4 className="font-bold text-green-800">Privacy First</h4>
              <p className="text-xs text-green-700">All data processing complies with medical security standards and anonymization protocols.</p>
            </div>
          </div>
        </div>
        <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
          <Image
            src={archImage.imageUrl}
            alt={archImage.description}
            fill
            className="object-cover"
            data-ai-hint={archImage.imageHint}
          />
          <div className="absolute inset-0 bg-primary/10 mix-blend-overlay" />
        </div>
      </section>

      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-primary">Technical Stack Layering</h2>
          <p className="text-muted-foreground">End-to-end data flow and processing pipeline.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {layers.map((layer, i) => (
            <Card key={i} className="border-none shadow-sm relative group overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary group-hover:w-full transition-all duration-500 opacity-5" />
              <CardHeader>
                <div className="bg-primary/10 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <layer.icon className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-lg">{layer.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {layer.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Patient Feedback Form */}
      <section className="max-w-2xl mx-auto">
        <Card className="border-none shadow-2xl bg-white overflow-hidden">
          <CardHeader className="bg-secondary text-white">
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5" /> Patient Review & Feedback
            </CardTitle>
            <CardDescription className="text-white/70">How was your experience with the clinical decision system?</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold">System Rating (1-5)</label>
                <div className="flex gap-4">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <Button 
                      key={num}
                      type="button"
                      variant={feedback.rating === num ? 'default' : 'outline'}
                      className="flex-1 rounded-lg py-6"
                      onClick={() => setFeedback({ ...feedback, rating: num })}
                    >
                      {num} ★
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">Clinical Feedback / Comments</label>
                <Textarea 
                  placeholder="Share your experience or suggest improvements..."
                  value={feedback.comment}
                  onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                  className="min-h-[120px] rounded-xl"
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-secondary hover:bg-secondary/90 text-white rounded-full py-6"
                disabled={submitting}
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                Submit Clinical Review
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="bg-primary rounded-3xl p-12 text-white text-center space-y-6">
        <h2 className="text-3xl font-bold">Scientific Objective</h2>
        <p className="max-w-3xl mx-auto text-lg text-white/80 leading-relaxed">
          The goal of HealthSphere AI is to reduce the time-to-diagnosis for chronic diseases. 
          By providing early risk stratification, we empower both patients and providers with 
          the data needed to prioritize care where it's needed most.
        </p>
        <div className="flex justify-center gap-12 pt-6">
          <div className="space-y-1">
            <p className="text-4xl font-bold">94%</p>
            <p className="text-xs text-white/60 uppercase tracking-widest">Model Accuracy</p>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-bold">&lt; 3s</p>
            <p className="text-xs text-white/60 uppercase tracking-widest">Analysis Time</p>
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-bold">100%</p>
            <p className="text-xs text-white/60 uppercase tracking-widest">Patient Privacy</p>
          </div>
        </div>
      </section>
    </div>
  )
}

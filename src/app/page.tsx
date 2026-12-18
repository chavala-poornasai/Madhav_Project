
"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Activity, 
  Microscope, 
  MessageSquare, 
  ShieldCheck, 
  ArrowRight,
  Database,
  Search,
  LayoutDashboard,
  Users,
  Settings,
  LineChart,
  Loader2,
  FileText,
  Star
} from 'lucide-react';
import { useFirebase, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';

export default function HomePage() {
  const { user, firestore, isUserLoading } = useFirebase();
  const router = useRouter();
  
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  if (profile?.isAdmin) {
    return <AdminHome patientCount={0} />;
  }

  return <PatientHome />;
}

function AdminHome({ patientCount }: { patientCount: number }) {
  const heroImage = PlaceHolderImages.find(img => img.id === 'architecture-diagram')!;

  const adminActions = [
    {
      title: "Patient Oversight",
      description: "Manage clinical records and monitor patient registration trends.",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
      href: "/admin"
    },
    {
      title: "System Analytics",
      description: "Deep dive into AI model accuracy and disease risk distributions.",
      icon: LineChart,
      color: "bg-purple-50 text-purple-600",
      href: "/admin"
    },
    {
      title: "Feedback Review",
      description: "Analyze patient reviews and clinical experience reports.",
      icon: Star,
      color: "bg-indigo-50 text-indigo-600",
      href: "/admin"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-12 animate-in fade-in duration-700">
      <section className="relative h-[450px] rounded-3xl overflow-hidden group shadow-2xl">
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover opacity-40 mix-blend-overlay grayscale"
          priority
          data-ai-hint="system operations"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-secondary/30" />
        <div className="absolute inset-0 flex flex-col justify-center px-12 md:px-24 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
            <ShieldCheck className="w-4 h-4 text-white" />
            <span className="text-white text-[10px] font-bold uppercase tracking-widest">Global Administrative Access</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-white leading-tight">
            Global Operations <br /><span className="text-secondary-foreground opacity-90">Control Hub</span>
          </h1>
          <p className="text-lg text-white/70 leading-relaxed font-medium">
            Welcome, System Administrator. HealthSphere AI is operating at peak capacity. 
            Monitor patient throughput, AI model reliability, and clinical audit logs from this central station.
          </p>
          <div className="flex gap-4 pt-2">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full px-8 font-bold" asChild>
              <Link href="/admin">
                <LayoutDashboard className="w-4 h-4 mr-2" /> 
                Enter Control Center
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white/30 hover:bg-white/10 rounded-full px-8" asChild>
              <Link href="/about">System Documentation</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {adminActions.map((action) => (
          <Card key={action.title} className="border-none shadow-xl hover:shadow-2xl transition-all duration-300 bg-white group overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -mr-8 -mt-8 transition-all group-hover:scale-110" />
            <CardHeader className="relative">
              <div className={`${action.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm`}>
                <action.icon className="w-7 h-7" />
              </div>
              <CardTitle className="text-2xl font-black text-primary">{action.title}</CardTitle>
              <CardDescription className="text-muted-foreground pt-2 text-sm leading-relaxed">
                {action.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="relative">
              <Button variant="link" className="p-0 text-secondary hover:text-secondary/80 font-bold group/btn" asChild>
                <Link href={action.href} className="flex items-center gap-2">
                  Launch Management <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="bg-white/50 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-black text-primary tracking-tight">Clinical Infrastructure Monitoring</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              HealthSphere AI utilizes a distributed clinical processing network. As an administrator, 
              you have oversight of the end-to-end data lifecycle, from initial patient intake to 
              AI-generated diagnostic reporting.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-border">
                <div className="bg-primary/10 p-2 rounded-lg"><Database className="w-5 h-5 text-primary" /></div>
                <div>
                  <h4 className="font-bold text-sm">Data Integrity</h4>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-tight">Active Encryption</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-border">
                <div className="bg-secondary/10 p-2 rounded-lg"><Settings className="w-5 h-5 text-secondary" /></div>
                <div>
                  <h4 className="font-bold text-sm">Model Status</h4>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-tight">V2.4 Operational</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
            <Image
              src="https://picsum.photos/seed/admin-dashboard/800/600"
              alt="Admin Analytics"
              fill
              className="object-cover"
              data-ai-hint="data visualization"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function PatientHome() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-medical')!;

  const features = [
    {
      title: "Disease Risk Prediction",
      description: "Trained Random Forest models analyze clinical parameters for heart, diabetes, kidney, and cancer risks.",
      icon: Activity,
      color: "bg-blue-50 text-blue-600",
      href: "/predictions"
    },
    {
      title: "Medical Image Analysis",
      description: "Deep Learning (CNN/MobileNetV2) provides rapid detection for conditions like Pneumonia from X-rays.",
      icon: Microscope,
      color: "bg-purple-50 text-purple-600",
      href: "/imaging"
    },
    {
      title: "AI Health Assistant",
      description: "Interactive LLM-powered assistant for symptom checking, guidance, and specialist suggestions.",
      icon: MessageSquare,
      color: "bg-indigo-50 text-indigo-600",
      href: "/assistant"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-12 animate-in fade-in duration-700">
      <section className="relative h-[500px] rounded-3xl overflow-hidden group">
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          priority
          data-ai-hint={heroImage.imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-12 md:px-24 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
            <ShieldCheck className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">Enterprise Health Security</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight">
            Multi-Modal AI <br /><span className="text-secondary">Clinical Intelligence</span>
          </h1>
          <p className="text-xl text-white/80 leading-relaxed">
            HealthSphere AI delivers precise disease risk assessments and medical image analysis 
            empowered by state-of-the-art machine learning models.
          </p>
          <div className="flex gap-4">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-white rounded-full px-8" asChild>
              <Link href="/predictions">Predict Risk</Link>
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 rounded-full px-8" asChild>
              <Link href="/about">How it works</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((feature) => (
          <Card key={feature.title} className="border-none shadow-md hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <div className={`${feature.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <CardTitle className="text-xl font-bold">{feature.title}</CardTitle>
              <CardDescription className="text-muted-foreground pt-2">
                {feature.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="link" className="p-0 text-secondary hover:text-secondary/80 font-semibold group" asChild>
                <Link href={feature.href} className="flex items-center gap-2">
                  Explore Module <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-primary">Comprehensive Patient Intelligence</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Our system architecture processes three types of critical inputs to build a 360-degree view 
              of patient health risks. We bridge the gap between complex diagnostic data and actionable insights.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Database className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Structured Clinical Data</h4>
                  <p className="text-sm text-muted-foreground">Laboratory values and vital clinical parameters.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Microscope className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Medical Imaging</h4>
                  <p className="text-sm text-muted-foreground">Deep learning computer vision for radiological scans.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Search className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Natural Language Analysis</h4>
                  <p className="text-sm text-muted-foreground">Symptom processing and natural medical queries.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
            <Image
              src="https://picsum.photos/seed/dashboard/800/600"
              alt="Dashboard Preview"
              fill
              className="object-cover"
              data-ai-hint="medical dashboard"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

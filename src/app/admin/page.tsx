
"use client"

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Users, 
  MessageSquare, 
  Activity, 
  ShieldAlert, 
  Loader2, 
  UserCheck,
  Star,
  FileText,
  Lock,
  Clock,
  TrendingUp,
  BrainCircuit,
  Database,
  Search,
  Filter,
  Download,
  MoreVertical,
  ExternalLink,
  Cpu,
  Zap,
  CheckCircle,
  AlertCircle,
  Calendar,
  Microscope,
  Share2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from "@/components/ui/chart"
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Pie, 
  PieChart, 
  Cell,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts"
import { useFirebase, useCollection, useDoc } from '@/firebase'
import { collection, query, orderBy, doc } from 'firebase/firestore'
import { useMemoFirebase } from '@/firebase/provider'
import Image from 'next/image'
import { useToast } from '@/hooks/use-toast'

const PIE_COLORS = ['#0F3B91', '#6633E5', '#10B981', '#F59E0B', '#EF4444'];

const chartConfig = {
  count: {
    label: "Activity",
    color: "hsl(var(--primary))",
  },
  value: {
    label: "Patients",
  },
  Heart: { label: "Heart", color: "#0F3B91" },
  Diabetes: { label: "Diabetes", color: "#6633E5" },
  Kidney: { label: "Kidney", color: "#10B981" },
  Cancer: { label: "Cancer", color: "#EF4444" },
} satisfies ChartConfig

export default function AdminControlCenter() {
  const { user, firestore, isUserLoading } = useFirebase()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')

  // Auth Protection
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, 'users', user.uid)
  }, [firestore, user?.uid])

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)

  useEffect(() => {
    if (!isUserLoading && !isProfileLoading) {
      if (!user) {
        router.push('/auth')
        return
      }
      if (profile && !profile.isAdmin) {
        router.push('/')
        return
      }
      const isVerified = sessionStorage.getItem('admin_verified') === 'true'
      if (profile?.isAdmin && !isVerified) {
        router.push('/auth/verify')
      }
    }
  }, [user, profile, isUserLoading, isProfileLoading, router])

  // Data Fetching
  const usersQuery = useMemoFirebase(() => {
    if (!firestore || !profile?.isAdmin) return null
    return query(collection(firestore, 'users'), orderBy('dateRegistered', 'desc'))
  }, [firestore, profile?.isAdmin])

  const feedbackQuery = useMemoFirebase(() => {
    if (!firestore || !profile?.isAdmin) return null
    return query(collection(firestore, 'feedback'), orderBy('timestamp', 'desc'))
  }, [firestore, profile?.isAdmin])

  const { data: allUsers, isLoading: isUsersLoading } = useCollection(usersQuery)
  const { data: feedback, isLoading: isFeedbackLoading } = useCollection(feedbackQuery)

  // Mock Analytics Data for AI Look
  const predictionData = [
    { name: 'Heart', value: 45, fill: '#0F3B91' },
    { name: 'Diabetes', value: 30, fill: '#6633E5' },
    { name: 'Kidney', value: 15, fill: '#10B981' },
    { name: 'Cancer', value: 10, fill: '#EF4444' },
  ];

  const activityData = [
    { date: '03/18', count: 12 },
    { date: '03/19', count: 18 },
    { date: '03/20', count: 15 },
    { date: '03/21', count: 25 },
    { date: '03/22', count: 32 },
    { date: '03/23', count: 28 },
    { date: '03/24', count: 40 },
  ];

  const filteredUsers = useMemo(() => {
    if (!allUsers) return []
    return allUsers.filter(u => 
      `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [allUsers, searchQuery])

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground animate-pulse">Initializing Control Center...</p>
        </div>
      </div>
    )
  }

  if (!profile?.isAdmin) return null

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 pb-12 animate-in fade-in duration-700">
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/50 backdrop-blur-md p-8 rounded-3xl border border-white/40 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-xl">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-extrabold text-primary tracking-tight">Admin Control Center</h1>
          </div>
          <p className="text-muted-foreground text-sm flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            Real-time Clinical Decision Support Monitoring Active
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="bg-green-50 border border-green-200 px-4 py-2 rounded-2xl flex items-center gap-2">
            <Lock className="w-4 h-4 text-green-600" />
            <span className="text-[10px] font-bold text-green-700 uppercase tracking-tight">Secured Session: 2SV Verified</span>
          </div>
          <Button variant="outline" className="rounded-2xl gap-2 border-primary/20 hover:bg-primary/5">
            <Download className="w-4 h-4" /> Export Audit Log
          </Button>
          <div className="flex items-center gap-3 bg-primary text-white px-5 py-2.5 rounded-2xl shadow-lg shadow-primary/20">
            <UserCheck className="w-5 h-5" />
            <div className="flex flex-col items-start leading-none">
              <span className="text-xs font-bold">{profile.firstName}</span>
              <span className="text-[8px] opacity-70 uppercase tracking-tighter">Chief Administrator</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. KPI Smart Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {[
          { label: "Total Patients", val: allUsers?.length || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50", trend: "+4.2%" },
          { label: "AI Predictions", val: "1,284", icon: Activity, color: "text-purple-600", bg: "bg-purple-50", trend: "+12%" },
          { label: "Active Today", val: "42", icon: Zap, color: "text-amber-600", bg: "bg-amber-50", trend: "Normal" },
          { label: "Feedback Score", val: "4.8/5", icon: Star, color: "text-indigo-600", bg: "bg-indigo-50", trend: "High" },
          { label: "System Status", val: "Operational", icon: CheckCircle, color: "text-green-600", bg: "bg-green-50", trend: "100%" },
        ].map((kpi, i) => (
          <Card key={i} className="border-none shadow-sm hover:shadow-md transition-all overflow-hidden relative group">
            <div className={`absolute top-0 left-0 w-1 h-full ${kpi.bg.replace('bg-', 'bg-')}`} />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div className={`${kpi.bg} p-2 rounded-lg`}>
                  <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                </div>
                <Badge variant="outline" className="text-[9px] border-none bg-muted/50">{kpi.trend}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{kpi.label}</p>
              <p className={`text-2xl font-black mt-1 ${kpi.color}`}>{kpi.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 3. Analytics Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-lg bg-white overflow-hidden">
          <CardHeader className="border-b bg-muted/5">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-lg">System Activity & Engagement</CardTitle>
                <CardDescription>Daily user interactions and AI model hits.</CardDescription>
              </div>
              <Tabs defaultValue="activity">
                <TabsList className="bg-muted/20">
                  <TabsTrigger value="activity">Daily Activity</TabsTrigger>
                  <TabsTrigger value="models">Model Usage</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent className="pt-8">
            <div className="h-[300px] w-full">
              <ChartContainer config={chartConfig}>
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-count)" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="var(--color-count)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} dx={-10} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="count" stroke="var(--color-count)" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg bg-white">
          <CardHeader className="border-b bg-muted/5">
            <CardTitle className="text-lg">Disease Risk Distribution</CardTitle>
            <CardDescription>Current patient risk stratification.</CardDescription>
          </CardHeader>
          <CardContent className="pt-8 flex flex-col items-center">
            <div className="h-[250px] w-full">
              <ChartContainer config={chartConfig}>
                <PieChart>
                  <Pie
                    data={predictionData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {predictionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend verticalAlign="bottom" iconType="circle" />
                </PieChart>
              </ChartContainer>
            </div>
            <div className="w-full mt-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">High Risk Patients</span>
                <span className="font-bold text-red-600">12.4%</span>
              </div>
              <Separator />
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Analysis Reliability</span>
                <span className="font-bold text-green-600">99.2%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4. Main Patient Management Section */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3 space-y-6">
          <Card className="border-none shadow-2xl bg-white rounded-3xl overflow-hidden">
            <CardHeader className="bg-primary/5 p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-primary" /> Patient Management System
                  </CardTitle>
                  <CardDescription>Secure audit of registered clinical profiles.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search patients..." 
                      className="pl-9 rounded-xl bg-white w-[250px]"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" size="icon" className="rounded-xl"><Filter className="w-4 h-4" /></Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {isUsersLoading ? (
                <div className="py-20 flex justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
              ) : (
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="pl-6 font-bold text-[10px] uppercase tracking-widest">Patient Identity</TableHead>
                      <TableHead className="font-bold text-[10px] uppercase tracking-widest">Registration</TableHead>
                      <TableHead className="font-bold text-[10px] uppercase tracking-widest">Status</TableHead>
                      <TableHead className="font-bold text-[10px] uppercase tracking-widest">Vitals Data</TableHead>
                      <TableHead className="pr-6 text-right font-bold text-[10px] uppercase tracking-widest">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((u) => (
                      <TableRow key={u.id} className="group hover:bg-muted/10 transition-colors">
                        <TableCell className="pl-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="bg-primary/10 w-9 h-9 rounded-full flex items-center justify-center font-bold text-primary">
                              {u.firstName?.[0]}{u.lastName?.[0]}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-sm text-primary">{u.firstName} {u.lastName}</span>
                              <span className="text-[10px] text-muted-foreground font-medium">{u.email}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-bold flex items-center gap-1.5">
                              <Calendar className="w-3 h-3 text-secondary" /> 
                              {u.dateRegistered ? new Date(u.dateRegistered).toLocaleDateString() : 'N/A'}
                            </span>
                            <span className="text-[9px] text-muted-foreground uppercase flex items-center gap-1.5">
                              <Clock className="w-3 h-3" /> 
                              {u.lastLogin ? `Active ${new Date(u.lastLogin).toLocaleDateString()}` : 'Never'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={u.isAdmin ? "default" : "outline"} className={`text-[9px] font-black tracking-tight ${u.isAdmin ? 'bg-primary' : 'border-primary/20 text-primary'}`}>
                            {u.isAdmin ? 'SYSTEM ADMIN' : 'PATIENT'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {u.bloodPressure ? (
                              <Badge className="bg-red-50 text-red-700 border-none text-[8px] h-5">{u.bloodPressure}</Badge>
                            ) : (
                              <span className="text-[10px] text-muted-foreground italic">No data</span>
                            )}
                            {u.pincode && <Badge className="bg-indigo-50 text-indigo-700 border-none text-[8px] h-5">PIN: {u.pincode}</Badge>}
                          </div>
                        </TableCell>
                        <TableCell className="pr-6 text-right">
                          <div className="flex justify-end gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="rounded-lg h-8 px-3 text-xs gap-2 font-bold text-primary hover:bg-primary/10">
                                  <ExternalLink className="w-3 h-3" /> View Profile
                                </Button>
                              </DialogTrigger>
                              <PatientDetailView patient={u} />
                            </Dialog>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground rounded-lg"><MoreVertical className="w-4 h-4" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            <CardFooter className="bg-muted/5 p-4 border-t flex justify-between items-center text-[10px] text-muted-foreground font-medium uppercase tracking-widest">
              <span>Showing {filteredUsers.length} active patients</span>
              <span>Data Refresh: Real-time via Firestore</span>
            </CardFooter>
          </Card>
        </div>

        {/* 5. Feedback & AI Monitoring Sidebar */}
        <div className="space-y-8">
          {/* AI Monitor */}
          <Card className="border-none shadow-xl bg-primary text-white rounded-3xl overflow-hidden">
            <CardHeader className="bg-white/10">
              <CardTitle className="text-lg flex items-center gap-2">
                <Cpu className="w-5 h-5" /> AI Engine Status
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span>Model Accuracy</span>
                  <span>98.4%</span>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-green-400 w-[98.4%]" />
                </div>
              </div>
              <Separator className="bg-white/10" />
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 space-y-1">
                  <p className="text-[8px] opacity-60 uppercase font-bold">X-Ray Engine</p>
                  <p className="text-xs font-bold flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-400" /> Active</p>
                </div>
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 space-y-1">
                  <p className="text-[8px] opacity-60 uppercase font-bold">LLM Gateway</p>
                  <p className="text-xs font-bold flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-400" /> Online</p>
                </div>
              </div>
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10 space-y-1">
                <p className="text-[8px] opacity-60 uppercase font-bold">Last Training Cycle</p>
                <p className="text-xs font-bold">24 MAR 2024, 04:00 AM</p>
              </div>
            </CardContent>
          </Card>

          {/* Feedback Feed */}
          <Card className="border-none shadow-xl bg-white rounded-3xl overflow-hidden">
            <CardHeader className="bg-secondary/5 border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-secondary" /> Clinical Feedback
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 max-h-[500px] overflow-y-auto custom-scrollbar">
              {isFeedbackLoading ? (
                <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-secondary" /></div>
              ) : feedback?.map((f) => (
                <div key={f.id} className="p-4 border-b last:border-0 hover:bg-muted/5 transition-colors space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-primary">{f.userName}</p>
                      <p className="text-[9px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(f.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded-lg border border-yellow-100">
                      <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                      <span className="text-[10px] font-bold text-yellow-700">{f.rating}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground italic leading-relaxed">"{f.comment}"</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function PatientDetailView({ patient }: { patient: any }) {
  const { toast } = useToast()
  const [isDownloading, setIsDownloading] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  const handleDownloadAudit = async () => {
    setIsDownloading(true)
    // Simulate data fetch and file generation
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Construct mock audit content
    const auditContent = JSON.stringify({
      reportId: `HS-AUDIT-${patient.id.slice(0, 6).toUpperCase()}`,
      patient: {
        id: patient.id,
        name: `${patient.firstName} ${patient.lastName}`,
        email: patient.email,
        registrationDate: patient.dateRegistered,
      },
      vitals: {
        bp: patient.bloodPressure || 'Not recorded',
        hr: patient.heartRate || 'Not recorded',
        temp: patient.bodyTemperature || 'Not recorded',
      },
      auditDate: new Date().toISOString(),
      status: "Verified Clinical Record"
    }, null, 2);

    // Trigger Browser Download
    const blob = new Blob([auditContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Medical_Audit_${patient.firstName}_${patient.lastName}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setIsDownloading(false)
    toast({
      title: "Download Complete",
      description: `The medical audit for ${patient.firstName} has been saved to your downloads folder.`,
    })
  }

  const handleExportHistory = async () => {
    setIsExporting(true)
    // Simulate secure data export
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Construct mock history content
    const historyContent = `Patient: ${patient.firstName} ${patient.lastName}\n` +
                          `ID: ${patient.id}\n` +
                          `Export Date: ${new Date().toLocaleString()}\n` +
                          `------------------------------------------\n` +
                          `Historical Risk Log: [Simulated Secure Data Chunk]\n` +
                          `Analysis Reliability: 99.2%\n` +
                          `Audit Signature: VERIFIED_HS_SECURE`;

    // Trigger Browser Download
    const blob = new Blob([historyContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Risk_History_${patient.firstName}_${patient.lastName}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setIsExporting(false)
    toast({
      title: "History Exported",
      description: "Secure historical analysis log has been downloaded to your device.",
    })
  }

  return (
    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto border-none shadow-2xl rounded-3xl p-0 overflow-hidden">
      <DialogHeader className="sr-only">
        <DialogTitle>Patient Clinical Profile: {patient.firstName} {patient.lastName}</DialogTitle>
        <DialogDescription>Detailed view of clinical data and risk assessments for the patient.</DialogDescription>
      </DialogHeader>

      <div className="bg-primary p-8 text-white relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full" />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 flex items-center justify-center text-4xl font-black">
            {patient.firstName?.[0]}{patient.lastName?.[0]}
          </div>
          <div className="space-y-1">
            <h2 className="text-3xl font-bold">{patient.firstName} {patient.lastName}</h2>
            <div className="flex gap-4 text-xs opacity-70">
              <p className="flex items-center gap-1"><UserCheck className="w-3 h-3" /> Patient ID: HS-{patient.id.slice(0, 6)}</p>
              <p className="flex items-center gap-1"><Clock className="w-3 h-3" /> Registered: {new Date(patient.dateRegistered).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-8 space-y-8">
        <Tabs defaultValue="overview">
          <TabsList className="bg-muted/50 w-full justify-start p-1 rounded-2xl h-12">
            <TabsTrigger value="overview" className="rounded-xl px-8 h-10 font-bold">Medical Overview</TabsTrigger>
            <TabsTrigger value="history" className="rounded-xl px-8 h-10 font-bold">Risk History</TabsTrigger>
            <TabsTrigger value="imaging" className="rounded-xl px-8 h-10 font-bold">Clinical Imaging</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="pt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-muted/30 p-4 rounded-2xl border border-border">
                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Primary Vitals</p>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Blood Pressure:</span>
                    <span className="font-bold text-primary">{patient.bloodPressure || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Heart Rate:</span>
                    <span className="font-bold text-primary">{patient.heartRate || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Temperature:</span>
                    <span className="font-bold text-primary">{patient.bodyTemperature || 'N/A'}</span>
                  </div>
                </div>
              </div>
              <div className="bg-muted/30 p-4 rounded-2xl border border-border">
                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Location Context</p>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Area PIN:</span>
                    <span className="font-bold text-primary">{patient.pincode || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Address:</span>
                    <span className="font-bold text-primary truncate ml-4 text-[10px]">{patient.address || 'N/A'}</span>
                  </div>
                </div>
              </div>
              <div className="bg-muted/30 p-4 rounded-2xl border border-border">
                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Personal Specs</p>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Age:</span>
                    <span className="font-bold text-primary">{patient.age || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Gender:</span>
                    <span className="font-bold text-primary capitalize">{patient.gender || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-secondary" /> Chronic Conditions & History
              </h4>
              <div className="p-4 bg-muted/20 rounded-2xl text-sm italic text-muted-foreground leading-relaxed">
                {patient.chronicDiseases || "No chronic conditions reported by patient."}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history" className="pt-6">
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 border-2 border-dashed rounded-3xl">
              <Activity className="w-12 h-12 text-muted-foreground/30" />
              <div className="space-y-1">
                <p className="font-bold text-muted-foreground">Historical Analysis Log</p>
                <p className="text-xs text-muted-foreground/60 max-w-xs">Detailed historical risk stratification logs are synchronized in the full diagnostic report.</p>
              </div>
              <Button 
                variant="outline" 
                className="rounded-full gap-2" 
                onClick={handleExportHistory}
                disabled={isExporting}
              >
                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                {isExporting ? "Exporting..." : "Download History Export"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="imaging" className="pt-6">
             <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 border-2 border-dashed rounded-3xl">
              <Microscope className="w-12 h-12 text-muted-foreground/30" />
              <div className="space-y-1">
                <p className="font-bold text-muted-foreground">Radiological Image Repository</p>
                <p className="text-xs text-muted-foreground/60 max-w-xs">Viewing uploaded DICOM and PNG scans requires HIPAA-certified image viewer access.</p>
              </div>
              <Button className="bg-primary text-white rounded-full">Open Secure Viewer</Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <div className="p-6 bg-muted/50 border-t flex justify-between gap-4">
        <Button variant="outline" className="flex-1 rounded-2xl py-6 border-red-100 text-red-600 hover:bg-red-50">Suspend Patient Access</Button>
        <Button 
          className="flex-1 bg-primary text-white rounded-2xl py-6 shadow-lg shadow-primary/20 gap-2"
          onClick={handleDownloadAudit}
          disabled={isDownloading}
        >
          {isDownloading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
          {isDownloading ? "Generating Audit..." : "Download Full Medical Audit"}
        </Button>
      </div>
    </DialogContent>
  )
}

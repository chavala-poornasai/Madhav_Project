
"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ShieldCheck, 
  Key, 
  Loader2, 
  ArrowRight, 
  RefreshCcw,
  AlertCircle,
  Lock
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { useFirebase, useDoc } from '@/firebase'
import { doc } from 'firebase/firestore'
import { useMemoFirebase } from '@/firebase/provider'

export default function VerifyPage() {
  const [code, setCode] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const { user, firestore, isUserLoading } = useFirebase()
  const { toast } = useToast()
  const router = useRouter()

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null
    return doc(firestore, 'users', user.uid)
  }, [firestore, user?.uid])

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth')
      return
    }

    if (!isUserLoading && !isProfileLoading && profile && !profile.isAdmin) {
      router.push('/')
      return
    }

    // Display prototype code to the user
    if (profile?.isAdmin) {
      const timer = setTimeout(() => {
        toast({
          title: "Prototype Security Key",
          description: "Your 2-Step Verification code is: 123456",
          duration: 15000
        })
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [user, profile, isUserLoading, isProfileLoading, router, toast])

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setVerifying(true)

    // Simulate clinical security layer verification
    await new Promise(resolve => setTimeout(resolve, 2000))

    if (code === '123456') {
      sessionStorage.setItem('admin_verified', 'true')
      sessionStorage.removeItem('admin_verification_pending')
      toast({ title: 'Identity Verified', description: 'Administrative privileges granted for this session.' })
      router.push('/admin')
    } else {
      toast({ 
        variant: 'destructive', 
        title: 'Verification Error', 
        description: 'The security code provided is invalid. Please try again or request a new one.' 
      })
    }
    setVerifying(false)
  }

  const handleResend = async () => {
    setResending(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    toast({ title: 'Security Code Dispatched', description: 'A fresh 2SV security code has been sent to your primary contact.' })
    setResending(false)
  }

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="bg-secondary p-4 rounded-3xl shadow-xl shadow-secondary/20">
              <Lock className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-primary">Secondary Verification</h1>
          <p className="text-sm text-muted-foreground font-medium">Elevated security required for administrative access.</p>
        </div>

        <Card className="border-none shadow-2xl bg-white rounded-3xl overflow-hidden">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl">Authentication Key</CardTitle>
            <CardDescription className="text-xs px-6">
              Enter the unique 6-digit code sent to your registered device for <span className="font-bold text-primary">{user?.email}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <form onSubmit={handleVerify} className="space-y-6">
              <div className="relative group">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <Input 
                  type="text" 
                  placeholder="0 0 0 0 0 0" 
                  className="pl-14 text-center text-3xl tracking-[0.4em] font-mono h-20 rounded-2xl border-2 focus:border-primary transition-all bg-muted/20"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>

              <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-2xl text-[11px] text-muted-foreground leading-relaxed border border-primary/10">
                <AlertCircle className="w-5 h-5 text-secondary shrink-0" />
                <p>Multi-factor authentication is mandatory for accounts with access to global patient data, clinical findings, and system-wide feedback reports.</p>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-secondary hover:bg-secondary/90 text-white py-8 rounded-2xl text-xl font-bold transition-all shadow-xl shadow-secondary/20"
                disabled={verifying || code.length !== 6}
              >
                {verifying ? (
                  <Loader2 className="w-7 h-7 animate-spin" />
                ) : (
                  <>
                    Confirm Identity
                    <ArrowRight className="w-6 h-6 ml-2" />
                  </>
                )}
              </Button>
            </form>

            <div className="flex flex-col items-center gap-4">
              <p className="text-xs text-muted-foreground font-medium">Issue receiving the security code?</p>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-primary font-bold hover:bg-primary/5 rounded-xl px-6 py-5"
                onClick={handleResend}
                disabled={resending}
              >
                {resending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCcw className="w-4 h-4 mr-2" />}
                Resend Code
              </Button>
            </div>
          </CardContent>
        </Card>

        <Button 
          variant="link" 
          className="w-full text-muted-foreground text-xs font-bold"
          onClick={() => router.push('/auth')}
        >
          Cancel & Return to Portal
        </Button>
      </div>
    </div>
  )
}

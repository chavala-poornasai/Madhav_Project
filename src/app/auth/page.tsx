
"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Heart, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Loader2, 
  ShieldCheck, 
  ShieldAlert,
  Key
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/hooks/use-toast'
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth'
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore'
import { useFirebase } from '@/firebase'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [isAdminRegistration, setIsAdminRegistration] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  
  const { auth, firestore } = useFirebase()
  const { toast } = useToast()
  const router = useRouter()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/)
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (!validateEmail(formData.email)) {
      toast({ variant: 'destructive', title: 'Invalid Email', description: 'Please enter a valid email address.' })
      setLoading(false)
      return
    }

    if (!isLogin) {
      if (formData.password.length < 8) {
        toast({ variant: 'destructive', title: 'Weak Password', description: 'Password must be at least 8 characters long.' })
        setLoading(false)
        return
      }
      if (formData.password !== formData.confirmPassword) {
        toast({ variant: 'destructive', title: 'Mismatch', description: 'Passwords do not match.' })
        setLoading(false)
        return
      }
    }

    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password)
        const user = userCredential.user

        // Update last login timestamp
        await updateDoc(doc(firestore, 'users', user.uid), {
          lastLogin: new Date().toISOString()
        }).catch(() => {
          // If updateDoc fails (e.g. user doc doesn't exist yet for some reason), try setDoc
          setDoc(doc(firestore, 'users', user.uid), { lastLogin: new Date().toISOString() }, { merge: true })
        })

        // Check if user is Admin for 2-Step Verification
        const userDoc = await getDoc(doc(firestore, 'users', user.uid))
        const profile = userDoc.data()

        if (profile?.isAdmin) {
          toast({ title: 'Admin Account Detected', description: 'Redirecting to secure 2-step verification...' })
          sessionStorage.setItem('admin_verification_pending', 'true')
          router.push('/auth/verify')
        } else {
          toast({ title: 'Welcome Back!', description: 'Accessing patient profile...' })
          router.push('/')
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password)
        const user = userCredential.user

        await updateProfile(user, { displayName: formData.username })

        await setDoc(doc(firestore, 'users', user.uid), {
          id: user.uid,
          firstName: formData.username,
          lastName: '',
          email: formData.email,
          username: formData.username,
          isAdmin: isAdminRegistration,
          dateRegistered: new Date().toISOString(),
          lastLogin: new Date().toISOString()
        })

        toast({ 
          title: isAdminRegistration ? 'Admin Account Created' : 'Account Created', 
          description: 'Your account is ready. Please log in.' 
        })
        setIsLogin(true)
        setIsAdminRegistration(false)
        setFormData({ ...formData, password: '', confirmPassword: '' })
      }
    } catch (error: any) {
      let message = error.message || 'An unexpected error occurred during authentication.'
      
      // Provide user-friendly hints for common Firebase Auth errors
      if (error.code === 'auth/email-already-in-use') {
        message = 'This email is already registered. If you already have an account, please click "Existing user? Sign in here" below.'
      } else if (error.code === 'auth/invalid-credential') {
        message = 'Invalid email or password. Please check your credentials and try again.'
      } else if (error.code === 'auth/too-many-requests') {
        message = 'Too many failed attempts. Access to this account has been temporarily disabled. Please try again later.'
      }

      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: message
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 md:p-8">
      <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="bg-primary p-3 rounded-2xl shadow-lg shadow-primary/20">
              <Heart className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">HealthSphere AI</h1>
          <p className="text-muted-foreground font-medium">Clinical Intelligence Platform</p>
        </div>

        <Card className="border-none shadow-2xl bg-white/95 backdrop-blur-md overflow-hidden rounded-3xl">
          <CardHeader className="space-y-1 pb-6 text-center">
            <CardTitle className="text-2xl font-bold">
              {isLogin ? 'Sign In' : 'Create Account'}
            </CardTitle>
            <CardDescription>
              {isLogin 
                ? 'Access your clinical dashboard and health records' 
                : 'Join the next generation of clinical decision support'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="username">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="username" 
                      name="username" 
                      placeholder="Jane Doe" 
                      className="pl-10 rounded-xl py-5"
                      value={formData.username}
                      onChange={handleInputChange}
                      required={!isLogin}
                    />
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    placeholder="name@clinical.com" 
                    className="pl-10 rounded-xl py-5"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password">Security Password</Label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="password" 
                    name="password" 
                    type="password" 
                    placeholder="••••••••" 
                    className="pl-10 rounded-xl py-5"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="confirmPassword" 
                        name="confirmPassword" 
                        type="password" 
                        placeholder="••••••••" 
                        className="pl-10 rounded-xl py-5"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        required={!isLogin}
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 py-3 px-4 bg-primary/5 border border-primary/10 rounded-2xl">
                    <Checkbox 
                      id="admin" 
                      checked={isAdminRegistration} 
                      onCheckedChange={(val) => setIsAdminRegistration(!!val)} 
                    />
                    <div className="grid gap-1 leading-none">
                      <label htmlFor="admin" className="text-xs font-bold text-primary cursor-pointer">
                        Administrator Registration
                      </label>
                      <p className="text-[10px] text-muted-foreground">
                        Enables global monitoring and 2-step verification requirements.
                      </p>
                    </div>
                  </div>
                </>
              )}

              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-white rounded-2xl py-7 text-lg font-bold transition-all shadow-xl shadow-primary/20"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    {isLogin ? 'Sign In to Portal' : 'Register Account'}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 pt-2">
            <div className="flex items-center gap-3 text-xs text-muted-foreground w-full">
              <div className="h-px flex-1 bg-border" />
              <span>SECURITY PORTAL</span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <Button 
              variant="ghost" 
              className="w-full rounded-2xl py-6 text-primary font-bold hover:bg-primary/5"
              onClick={() => {
                setIsLogin(!isLogin)
                setIsAdminRegistration(false)
              }}
            >
              {isLogin ? "New user? Create an account" : "Existing user? Sign in here"}
            </Button>
          </CardFooter>
        </Card>

        <div className="flex flex-col items-center justify-center gap-3 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>256-Bit Clinical Grade Encryption</span>
          </div>
        </div>
      </div>
    </div>
  )
}

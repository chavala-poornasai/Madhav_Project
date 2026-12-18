
"use client"

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Send, Loader2, User, Bot, AlertCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { aiHealthAssistantChat, type AiHealthAssistantChatOutput } from '@/ai/flows/ai-health-assistant-chat'
import { PlaceHolderImages } from '@/lib/placeholder-images'
import { useFirebase } from '@/firebase'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  data?: AiHealthAssistantChatOutput
}

export default function AssistantPage() {
  const { user, isUserLoading } = useFirebase()
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const doctorAvatar = PlaceHolderImages.find(img => img.id === 'avatar-doctor')!

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth')
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await aiHealthAssistantChat({ message: userMessage.content })
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.guidance,
        data: response
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (isUserLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>
  if (!user) return null

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col gap-6">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold text-primary">AI Health Assistant</h1>
        <p className="text-muted-foreground">Ask medical questions or describe symptoms for clinical guidance.</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-none shadow-lg">
        <CardHeader className="bg-primary text-white pb-4">
          <div className="flex items-center gap-4">
            <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-white/20">
              <Image
                src={doctorAvatar.imageUrl}
                alt="AI Assistant"
                fill
                className="object-cover"
                data-ai-hint={doctorAvatar.imageHint}
              />
            </div>
            <div>
              <CardTitle className="text-xl">Dr. Sphere</CardTitle>
              <CardDescription className="text-white/70 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400" /> AI Medical Expert Online
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-12">
              <div className="bg-primary/5 p-6 rounded-full">
                <Bot className="w-12 h-12 text-primary" />
              </div>
              <div className="max-w-xs space-y-2">
                <p className="font-bold text-primary">How can I help you today?</p>
                <p className="text-sm text-muted-foreground">
                  Try asking: "What are the common symptoms of high blood pressure?" or "I've been having chest pains, what should I do?"
                </p>
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`mt-1 p-2 rounded-full h-fit ${m.role === 'user' ? 'bg-secondary text-white' : 'bg-primary text-white'}`}>
                  {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className="space-y-4">
                  <div className={`p-4 rounded-2xl ${m.role === 'user' ? 'bg-secondary text-white rounded-tr-none' : 'bg-muted rounded-tl-none'}`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  </div>
                  
                  {m.data && (
                    <div className="space-y-3">
                      <div className="bg-white border border-border rounded-xl p-4 shadow-sm space-y-3">
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold uppercase text-primary">Potential Conditions</p>
                          <div className="flex flex-wrap gap-2">
                            {m.data.potentialConditions.map(c => (
                              <Badge key={c} variant="outline" className="border-primary/20 text-primary">{c}</Badge>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold uppercase text-primary">Specialist Suggestions</p>
                          <div className="flex flex-wrap gap-2">
                            {m.data.specialistSuggestions.map(s => (
                              <Badge key={s} className="bg-secondary/10 text-secondary border-none">{s}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 text-[10px] text-muted-foreground italic bg-muted/50 p-2 rounded-lg">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <p>{m.data.disclaimer}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex gap-3 items-center bg-muted p-4 rounded-2xl rounded-tl-none">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Analyzing symptoms...</span>
              </div>
            </div>
          )}
        </CardContent>

        <div className="p-4 border-t border-border bg-white">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input 
              placeholder="Describe your symptoms or ask a question..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="rounded-full py-6 px-6"
              disabled={loading}
            />
            <Button 
              type="submit" 
              className="rounded-full h-12 w-12 bg-primary hover:bg-primary/90 text-white"
              disabled={loading || !input.trim()}
            >
              <Send className="w-5 h-5" />
            </Button>
          </form>
          <div className="flex items-center justify-center gap-2 mt-2 text-[10px] text-muted-foreground">
            <Info className="w-3 h-3" />
            <span>HealthSphere AI assistant provides guidance, not professional diagnosis.</span>
          </div>
        </div>
      </Card>
    </div>
  )
}

'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Shield, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { chatbotService } from '@/services/chatbot.service';
import { useI18n } from '@/context/I18nContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  riskLevel?: string;
  blocked?: boolean;
}

export default function AIAssistantPage() {
  const { t } = useI18n();
  const SUGGESTIONS = [t('aiSuggest1'), t('aiSuggest2'), t('aiSuggest3'), t('aiSuggest4')];
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: t('aiWelcome') },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);

    try {
      const res = await chatbotService.chat(text);
      if (res.data.blocked) {
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: `${t('aiBlocked')} ${res.data.message}`,
          blocked: true,
        }]);
      } else {
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: res.data.data.response,
          riskLevel: res.data.data.riskLevel,
        }]);
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: error.response?.data?.message || t('aiError'),
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout title={t('aiAssistant')}>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl mx-auto"
        >
          <Card className="h-[calc(100vh-12rem)] hover:shadow-lg transition-shadow">
            <CardContent className="flex flex-col h-full pt-6">
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                    )}
                    <div className={`max-w-[80%] p-3 rounded-xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : msg.blocked
                        ? 'bg-destructive/10 border border-destructive/30 animate-shake'
                        : 'bg-secondary'
                    }`}>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      {msg.riskLevel && (
                        <Badge variant="info" className="mt-2">{t('riskLabel')}: {msg.riskLevel}</Badge>
                      )}
                    </div>
                    {msg.role === 'user' && (
                      <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </motion.div>
                ))}
                {loading && (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <Loader2 className="h-4 w-4 text-white animate-spin" />
                    </div>
                    <div className="bg-secondary p-3 rounded-xl text-sm text-muted-foreground">{t('aiAnalyzing')}</div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => sendMessage(s)}
                    className="text-xs px-3 py-1.5 rounded-full border border-border hover:border-primary/50 transition-colors">
                    {s}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <Input placeholder={t('aiPlaceholder')}
                  value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)} />
                <Button onClick={() => sendMessage(input)} disabled={loading}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>

                <p className="text-xs text-muted-foreground text-center mt-2 flex items-center justify-center gap-1">
                <Shield className="h-3 w-3" /> {t('aiGateway')}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Shield, Scan, Lock, Brain, FileCheck, Bot, ArrowRight,
  CheckCircle, Zap, Eye, Database,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const features = [
  { icon: Scan, title: 'Smart Data Scanner', desc: 'Detect PII in text, PDFs, CSV, and images with AI-powered recognition.' },
  { icon: Lock, title: 'Privacy Protection Engine', desc: 'Auto-mask, anonymize, and encrypt sensitive data before AI processing.' },
  { icon: Shield, title: 'Consent Management', desc: 'Granular consent controls with full audit trail and withdrawal support.' },
  { icon: Brain, title: 'AI Safety Gateway', desc: 'Verify consent, assess risk, and sanitize data before it reaches AI models.' },
  { icon: FileCheck, title: 'Compliance Checker', desc: 'GDPR, DPDP Act, and ISO 27001 compliance reports and recommendations.' },
  { icon: Bot, title: 'AI Privacy Assistant', desc: 'Ask questions about data safety, anonymization, and compliance.' },
];

const architectureSteps = [
  { step: '1', title: 'Data Upload', desc: 'Users upload documents or paste text' },
  { step: '2', title: 'PII Detection', desc: 'AI scans for sensitive information' },
  { step: '3', title: 'Classification', desc: 'Data classified by sensitivity level' },
  { step: '4', title: 'Consent Check', desc: 'Verify user consent for data types' },
  { step: '5', title: 'Anonymization', desc: 'Mask and encrypt sensitive fields' },
  { step: '6', title: 'AI Gateway', desc: 'Only safe data reaches AI models' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 hero-glow" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float animate-float-delayed" />

        <div className="container mx-auto px-4 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm mb-6">
              <Zap className="h-4 w-4 text-purple-400" />
              AI-Powered Privacy Governance Platform
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Protect Data.<br />
              <span className="gradient-text">Enable AI Safely.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              PrivacyGuard AI acts as a secure layer between your data and AI models — automatically detecting,
              classifying, anonymizing, and protecting personal information before any AI processing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register">
                <Button size="lg" className="text-base px-8">
                  Start Free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button variant="glass" size="lg" className="text-base px-8">
                  View Demo
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-3xl mx-auto"
          >
            {[
              { value: '9+', label: 'PII Types Detected' },
              { value: '3', label: 'Compliance Frameworks' },
              { value: '100%', label: 'Audit Coverage' },
              { value: 'AI', label: 'Safety Gateway' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card text-center py-4">
                <p className="text-2xl font-bold gradient-text">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">The Challenge</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Organizations want to leverage AI for innovation, but personal data exposure creates massive privacy risks.
              Without proper governance, sensitive information like Aadhaar numbers, bank details, and personal identifiers
              can reach AI models unchecked — violating GDPR, India&apos;s DPDP Act, and eroding user trust.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Powerful Privacy Features</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              End-to-end privacy governance from detection to AI-safe processing
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover:border-primary/30 transition-colors">
                  <CardContent className="pt-6">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-4">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section id="architecture" className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Privacy-First Architecture</h2>
            <p className="text-muted-foreground">Six-layer protection before data reaches AI</p>
          </div>
          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4">
            {architectureSteps.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass-card text-center relative"
              >
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold flex items-center justify-center mx-auto mb-3">
                  {step.step}
                </div>
                <h4 className="font-semibold text-sm mb-1">{step.title}</h4>
                <p className="text-xs text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About AI Privacy */}
      <section id="about" className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">About AI Privacy</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Privacy-preserving AI techniques ensure organizations can harness the power of machine learning
                without compromising personal data. Our platform implements data minimization, pseudonymization,
                differential privacy principles, and consent-based access controls.
              </p>
              <ul className="space-y-3">
                {[
                  'Automatic PII detection and classification',
                  'Before/after anonymization comparison',
                  'Real-time privacy risk scoring',
                  'AI-powered compliance recommendations',
                  'Complete audit trail for accountability',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass-card p-8">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Eye, label: 'Detect', color: 'from-blue-500 to-cyan-500' },
                  { icon: Lock, label: 'Protect', color: 'from-purple-500 to-pink-500' },
                  { icon: Database, label: 'Classify', color: 'from-green-500 to-emerald-500' },
                  { icon: Brain, label: 'Process Safely', color: 'from-orange-500 to-red-500' },
                ].map((item) => (
                  <div key={item.label} className="text-center p-4">
                    <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-2`}>
                      <item.icon className="h-7 w-7 text-white" />
                    </div>
                    <p className="font-medium text-sm">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="glass-card text-center py-16 px-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-blue-500/5" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Secure Your AI Pipeline?
              </h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Join organizations protecting personal data while unlocking AI&apos;s full potential.
              </p>
              <Link href="/auth/register">
                <Button size="lg" className="text-base px-10">
                  Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

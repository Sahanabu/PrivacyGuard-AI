'use client';

import { useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Upload, FileText, Loader2, X, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { scannerService } from '@/services/scanner.service';

const SAMPLE_TEXT = `Customer Record:
Name: Rajesh Kumar Sharma
Email: rajesh.sharma@email.com
Phone: +91 9876543210
Aadhaar: 2345 6789 0123
PAN: ABCDE1234F
Address: 42 MG Road, Bangalore, Karnataka
Bank Account: 1234567890123456
Credit Card: 4532-1234-5678-9010`;

function UploadContent() {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get('mode') === 'text' ? 'text' : 'file';

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const handleScan = async () => {
    setError('');
    setLoading(true);
    try {
      let scanId: string;
      if (file) {
        const res = await scannerService.uploadFile(file);
        scanId = res.data.data.scan._id;
      } else if (text.trim()) {
        const res = await scannerService.scanText(text);
        scanId = res.data.data._id;
      } else {
        setError('Please provide text or upload a file');
        setLoading(false);
        return;
      }
      router.push(`/privacy-scanner/results?id=${scanId}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Scan failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Upload & Scan">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href="/privacy-scanner" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Scanner
        </Link>
        <Tabs defaultValue={defaultTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="file"><Upload className="h-4 w-4 mr-2" />File Upload</TabsTrigger>
            <TabsTrigger value="text"><FileText className="h-4 w-4 mr-2" />Text Input</TabsTrigger>
          </TabsList>

          <TabsContent value="file">
            <Card>
              <CardContent className="pt-6">
                <div
                  className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  onClick={() => document.getElementById('file-input')?.click()}
                >
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="font-medium">Drop file here or click to browse</p>
                  <p className="text-sm text-muted-foreground mt-1">PDF, DOCX, CSV, TXT, JPEG, PNG (max 10MB)</p>
                  <input id="file-input" type="file" className="hidden" accept=".pdf,.docx,.csv,.txt,.jpg,.jpeg,.png,.webp"
                    onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </div>
                {file && (
                  <div className="flex items-center justify-between mt-4 p-3 rounded-lg bg-secondary">
                    <span className="text-sm">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                    <Button variant="ghost" size="icon" onClick={() => setFile(null)}><X className="h-4 w-4" /></Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="text">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Paste Text Content</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Paste text containing personal data..."
                  className="min-h-[200px] font-mono text-sm"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <Button variant="outline" size="sm" className="mt-2" onClick={() => setText(SAMPLE_TEXT)}>
                  Load Sample Data
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {error && <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}

        <Button className="w-full" size="lg" onClick={handleScan} disabled={loading}>
          {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Scanning...</> : 'Start Privacy Scan'}
        </Button>
      </div>
    </DashboardLayout>
  );
}

export default function UploadPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
        <UploadContent />
      </Suspense>
    </ProtectedRoute>
  );
}

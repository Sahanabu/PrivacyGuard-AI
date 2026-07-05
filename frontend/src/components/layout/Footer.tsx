import Link from 'next/link';
import { Shield } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/30 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold">PrivacyGuard AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              AI-powered Privacy Governance Platform protecting personal data in the AI era.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/privacy-scanner" className="hover:text-foreground">Privacy Scanner</Link></li>
              <li><Link href="/consent-management" className="hover:text-foreground">Consent Management</Link></li>
              <li><Link href="/compliance-center" className="hover:text-foreground">Compliance Center</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Compliance</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>GDPR</li>
              <li>DPDP Act (India)</li>
              <li>ISO 27001</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/docs" className="hover:text-foreground">Documentation</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-foreground">AI Assistant</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          © 2026 PrivacyGuard AI. All rights reserved. Built for Data Privacy in the AI Era.
        </div>
      </div>
    </footer>
  );
}

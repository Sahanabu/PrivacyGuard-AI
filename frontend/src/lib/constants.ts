export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const DATA_TYPES = [
  { value: 'name', label: 'Names' },
  { value: 'email', label: 'Email Addresses' },
  { value: 'phone', label: 'Phone Numbers' },
  { value: 'aadhaar', label: 'Aadhaar Numbers' },
  { value: 'pan', label: 'PAN Numbers' },
  { value: 'passport', label: 'Passport Numbers' },
  { value: 'bank_account', label: 'Bank Details' },
  { value: 'credit_card', label: 'Credit Card Numbers' },
  { value: 'address', label: 'Addresses' },
  { value: 'all', label: 'All Data Types' },
];

export const COMPLIANCE_FRAMEWORKS = [
  { value: 'gdpr', label: 'GDPR', description: 'EU General Data Protection Regulation' },
  { value: 'dpdp', label: 'DPDP Act', description: "India's Digital Personal Data Protection Act" },
  { value: 'iso27001', label: 'ISO 27001', description: 'Information Security Management' },
  { value: 'hipaa', label: 'HIPAA', description: 'US Health Insurance Portability and Accountability Act' },
];

export const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { href: '/privacy-scanner', label: 'Privacy Scanner', icon: 'Scan' },
  { href: '/consent-management', label: 'Consent', icon: 'ShieldCheck' },
  { href: '/compliance-center', label: 'Compliance', icon: 'FileCheck' },
  { href: '/ai-assistant', label: 'AI Assistant', icon: 'Bot' },
  { href: '/reports', label: 'Reports', icon: 'FileText' },
  { href: '/settings', label: 'Settings', icon: 'Settings' },
];

export const ADMIN_NAV = [
  { href: '/admin/users', label: 'Users', icon: 'Users' },
  { href: '/admin/analytics', label: 'Analytics', icon: 'BarChart3' },
  { href: '/admin/system-monitor', label: 'System Monitor', icon: 'Activity' },
];

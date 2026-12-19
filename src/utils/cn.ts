import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { RiskLevel } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function maskSensitiveInfo(text: string): string {
  return text
    // Mask 10-digit Indian phone numbers
    .replace(/(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g, '+91-XXXXX-XXXXX')
    // Mask 6-digit OTP-like codes near otp/code
    .replace(/\b(\d{4,6})\b/g, (m) => (m.length >= 6 ? 'XXXXXX' : m))
    // Mask UPI IDs
    .replace(/\b([a-zA-Z0-9._-]{2,})@([a-zA-Z]{2,})\b/g, (match, user: string, bank: string) => {
      if (/\./.test(bank)) return match; // keep domains/emails distinct below
      return `${user.slice(0, 2)}***@${bank}`;
    })
    // Mask account numbers XX1234 or long digit sequences
    .replace(/\b\d{9,18}\b/g, 'XXXXXXXXXX');
}

export function riskBadgeStyles(level: RiskLevel): string {
  switch (level) {
    case 'HIGH RISK':
      return 'bg-rose-500/15 text-rose-300 border-rose-400/30';
    case 'MEDIUM RISK':
      return 'bg-amber-500/15 text-amber-300 border-amber-400/30';
    case 'LOW RISK':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';
    case 'INCONCLUSIVE':
    default:
      return 'bg-slate-500/20 text-slate-300 border-slate-400/30';
  }
}

export function riskColorHex(level: RiskLevel): string {
  switch (level) {
    case 'HIGH RISK':
      return '#E879F9'; // luminous magenta-pink matching Orca donut
    case 'MEDIUM RISK':
      return '#A855F7'; // vibrant violet
    case 'LOW RISK':
      return '#34D399'; // crisp emerald
    case 'INCONCLUSIVE':
    default:
      return '#6366F1'; // electric indigo
  }
}

export function formatCurrencyInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFile(file: File, maxMb = 8): string | null {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!allowedTypes.includes(file.type) && !['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
    return 'Unsupported file type. Please upload JPG, JPEG, PNG, or WEBP images only.';
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `File exceeds the ${maxMb} MB safety limit.`;
  }
  return null;
}

export function validateTextDocFile(file: File, maxMb = 2): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!['txt', 'md', 'json', 'csv'].includes(ext) && !file.type.startsWith('text/')) {
    return 'For safe client-side parsing, upload .txt, .csv, .md, or .json offer documents.';
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `Document exceeds the ${maxMb} MB safety limit.`;
  }
  return null;
}

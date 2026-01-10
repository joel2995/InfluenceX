import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Format number with consistent locale to avoid hydration mismatch
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US')
}

// Format currency with consistent locale
export function formatCurrency(num: number): string {
  return `$${num.toLocaleString('en-US')}`
}

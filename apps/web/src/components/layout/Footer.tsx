import Link from 'next/link'
import { Terminal } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border mt-24 py-10">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
            <Terminal size={12} className="text-white" />
          </div>
          <span className="text-sm font-medium text-text-primary">CodeHive</span>
        </div>
        <p className="text-xs text-text-hint">© 2026 CodeHive. Учись программировать бесплатно.</p>
        <div className="flex gap-4 text-xs text-text-muted">
          <Link href="/courses" className="hover:text-text-primary transition-colors">Курсы</Link>
          <Link href="/premium" className="hover:text-text-primary transition-colors">Premium</Link>
        </div>
      </div>
    </footer>
  )
}

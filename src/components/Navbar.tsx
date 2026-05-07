import { useState, useEffect } from 'react';
import { Activity, ExternalLink, Menu, X } from 'lucide-react';
import { StatusDot } from './ui/StatusDot';
import { Button } from './ui/Button';

interface NavbarProps {
  onNav: (section: string) => void;
  activeSection: string;
}

const NAV_LINKS = [
  { label: 'Platform', section: 'upload' },
  { label: 'Models', section: 'models' },
  { label: 'Forecasts', section: 'forecasts' },
  { label: 'API Docs', section: 'api' },
  { label: 'Architecture', section: 'architecture' },
];

export function Navbar({ onNav, activeSection }: NavbarProps) {

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-slate-900/95 backdrop-blur-xl border-b border-slate-700/60 shadow-xl shadow-black/30' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => onNav('hero')}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-900/50">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              Forecast<span className="text-indigo-400">IQ</span>
            </span>
            <span className="hidden sm:inline-flex">
              <StatusDot status="healthy" />
            </span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <button
                key={link.section}
                onClick={() => onNav(link.section)}
                className={`px-3 py-2 text-sm transition-all duration-150 rounded-lg ${
                  activeSection === link.section
                    ? 'text-white bg-indigo-500/20 font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>


          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-white transition-colors text-sm font-medium"
            >
              GitHub
            </a>
            <Button
              size="sm"
              icon={<ExternalLink className="w-3.5 h-3.5" />}
              onClick={() => onNav('upload')}
            >
              Try Platform
            </Button>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-slate-400 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-slate-900/98 border-b border-slate-700/60 px-4 pb-4">
          {NAV_LINKS.map(link => (
            <button
              key={link.section}
              onClick={() => { onNav(link.section); setMobileOpen(false); }}
              className={`block w-full text-left px-3 py-2.5 text-sm transition-colors ${
                activeSection === link.section
                  ? 'text-indigo-400 bg-indigo-500/10 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {link.label}
            </button>
          ))}

        </div>
      )}
    </nav>
  );
}

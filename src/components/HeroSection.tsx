import { ArrowRight, Brain, Cpu, TrendingUp, Zap, Database, GitBranch } from 'lucide-react';
import { Button } from './ui/Button';

interface HeroSectionProps {
  onGetStarted: () => void;
  onViewDocs: () => void;
}

const FEATURE_PILLS = [
  { icon: Brain, label: '4 ML Models', color: 'text-violet-400' },
  { icon: Zap, label: 'Real-time Inference', color: 'text-amber-400' },
  { icon: Database, label: '10GB File Upload', color: 'text-cyan-400' },
  { icon: GitBranch, label: 'Auto Model Selection', color: 'text-emerald-400' },
  { icon: Cpu, label: 'Async Training', color: 'text-rose-400' },
  { icon: TrendingUp, label: '8-Week Forecast', color: 'text-indigo-400' },
];

const STATS = [
  { value: '4', label: 'ML Models', sub: 'SARIMA · Prophet · XGBoost · LSTM' },
  { value: '15', label: 'US States', sub: 'Per-state model selection' },
  { value: '8', label: 'Week Horizon', sub: 'Walk-forward validated' },
  { value: '10GB', label: 'Max Upload', sub: 'Chunked streaming' },
];

export function HeroSection({ onGetStarted, onViewDocs }: HeroSectionProps) {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/images/hero-bg.jpg)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/75 via-slate-900/60 to-slate-900" />

      {/* Animated grid overlay */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99,102,241,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.4) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 text-center">
        {/* Announcement badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/40 bg-indigo-500/10 text-indigo-300 text-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400" />
            </span>
            Enterprise ML Platform · v2.4.1 · Production Ready
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-none mb-6">
          Time Series
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
            Forecasting at Scale
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-lg text-slate-300 mb-8 leading-relaxed">
          Enterprise-grade ML platform that trains <strong className="text-white">SARIMA, Prophet, XGBoost, and LSTM</strong> models,
          auto-selects the best performer per region, and delivers production-ready 8-week sales forecasts via REST API.
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {FEATURE_PILLS.map(({ icon: Icon, label, color }) => (
            <span key={label} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/70 border border-slate-700/60 text-sm text-slate-300 backdrop-blur-sm">
              <Icon className={`w-3.5 h-3.5 ${color}`} />
              {label}
            </span>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Button size="lg" onClick={onGetStarted} icon={<ArrowRight className="w-4 h-4" />}>
            Launch Platform
          </Button>
          <Button size="lg" variant="outline" onClick={onViewDocs}>
            View API Docs
          </Button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {STATS.map(({ value, label, sub }) => (
            <div
              key={label}
              className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 backdrop-blur-sm hover:border-indigo-500/40 transition-colors duration-300"
            >
              <div className="text-3xl font-black text-white mb-0.5">{value}</div>
              <div className="text-sm font-semibold text-indigo-400 mb-1">{label}</div>
              <div className="text-xs text-slate-500">{sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-500 text-xs">
        <span>Scroll to explore</span>
        <div className="w-px h-10 bg-gradient-to-b from-slate-500 to-transparent animate-pulse" />
      </div>
    </section>
  );
}

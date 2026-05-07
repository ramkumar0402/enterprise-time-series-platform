
import { cn } from '../../utils/cn';

interface StatusDotProps {
  status: 'healthy' | 'degraded' | 'down' | 'running' | 'idle';
  label?: string;
  pulse?: boolean;
}

const colors = {
  healthy: 'bg-emerald-400',
  running: 'bg-emerald-400',
  degraded: 'bg-amber-400',
  down: 'bg-red-400',
  idle: 'bg-slate-400',
};

export function StatusDot({ status, label, pulse = true }: StatusDotProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative flex h-2.5 w-2.5">
        {pulse && (status === 'healthy' || status === 'running') && (
          <span className={cn('animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', colors[status])} />
        )}
        <span className={cn('relative inline-flex rounded-full h-2.5 w-2.5', colors[status])} />
      </span>
      {label && <span className="text-sm text-slate-300">{label}</span>}
    </span>
  );
}

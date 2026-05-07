import { CheckCircle, Circle, Loader2, XCircle, Clock } from 'lucide-react';
import { TrainingJob } from '../types';
import { Card, CardHeader, CardBody } from './ui/Card';
import { Badge } from './ui/Badge';

interface TrainingPanelProps {
  job: TrainingJob;
}

export function TrainingPanel({ job }: TrainingPanelProps) {
  const statusBadge = {
    queued: <Badge variant="default">Queued</Badge>,
    running: <Badge variant="info">Running</Badge>,
    complete: <Badge variant="success">Complete</Badge>,
    failed: <Badge variant="error">Failed</Badge>,
  }[job.status];

  return (
    <Card glow>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-white font-semibold text-sm">Training Pipeline</h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">{job.jobId}</p>
          </div>
          {statusBadge}
        </div>

        {/* Overall progress */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>{job.currentStep}</span>
            <span className="font-mono">{job.progress}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${
                job.status === 'complete'
                  ? 'bg-gradient-to-r from-emerald-500 to-green-400'
                  : 'bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500'
              }`}
              style={{ width: `${job.progress}%` }}
            />
          </div>
        </div>
      </CardHeader>

      <CardBody className="py-3">
        <div className="space-y-1">
          {job.steps.map((step, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                step.status === 'running' ? 'bg-indigo-500/10 border border-indigo-500/20' : ''
              }`}
            >
              <div className="flex-shrink-0">
                {step.status === 'complete' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                {step.status === 'running' && <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />}
                {step.status === 'pending' && <Circle className="w-4 h-4 text-slate-600" />}
                {step.status === 'failed' && <XCircle className="w-4 h-4 text-red-400" />}
              </div>
              <span className={`flex-1 text-sm ${
                step.status === 'complete' ? 'text-slate-400 line-through-none' :
                step.status === 'running' ? 'text-white font-medium' :
                'text-slate-500'
              }`}>
                {step.name}
              </span>
              {step.duration && (
                <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3" />
                  {step.duration}s
                </span>
              )}
            </div>
          ))}
        </div>

        {job.status === 'complete' && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
            <p className="text-emerald-400 font-medium text-sm">
              🎉 All models trained successfully!
            </p>
            <p className="text-slate-400 text-xs mt-0.5">
              Scroll down to view model comparison & forecasts
            </p>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

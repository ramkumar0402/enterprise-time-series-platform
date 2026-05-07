import { useState } from 'react';
import { Code2, Copy, CheckCheck, Terminal, Lock, Zap } from 'lucide-react';
import { Card, CardBody } from './ui/Card';
import { Badge } from './ui/Badge';
import { API_ENDPOINTS } from '../data/mockData';
import { APIEndpoint } from '../types';

const METHOD_STYLES = {
  GET: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  POST: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30',
  DELETE: 'bg-red-500/15 text-red-400 border border-red-500/30',
};

const TAG_COLORS: Record<string, string> = {
  Upload: 'purple',
  Training: 'info',
  Jobs: 'warning',
  Predictions: 'success',
  Models: 'info',
  System: 'default',
};

function CodeBlock({ code, language = 'json' }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <pre className="bg-slate-950/80 rounded-lg p-3 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed border border-slate-700/40">
        {code}
      </pre>
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 p-1.5 rounded-md bg-slate-700/60 text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-all"
      >
        {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}

function EndpointCard({ endpoint }: { endpoint: APIEndpoint }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="border border-slate-700/60 rounded-xl overflow-hidden bg-slate-800/30 hover:border-slate-600/80 transition-colors cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <span className={`text-xs font-bold px-2.5 py-1 rounded-md font-mono ${METHOD_STYLES[endpoint.method]}`}>
          {endpoint.method}
        </span>
        <code className="text-white font-mono text-sm flex-1">{endpoint.path}</code>
        <Badge variant={TAG_COLORS[endpoint.tag] as any}>{endpoint.tag}</Badge>
        <span className="text-slate-500 text-xs">{expanded ? '▲' : '▼'}</span>
      </div>

      <p className="px-4 pb-3 text-slate-400 text-sm">{endpoint.description}</p>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-slate-700/60 p-4 space-y-4 bg-slate-900/40">
          {endpoint.requestBody && (
            <div>
              <p className="text-xs text-slate-400 font-medium mb-2 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" />
                Request Body
              </p>
              <CodeBlock code={endpoint.requestBody} />
            </div>
          )}
          <div>
            <p className="text-xs text-slate-400 font-medium mb-2 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" />
              Response (200 OK)
            </p>
            <CodeBlock code={endpoint.response} />
          </div>
        </div>
      )}
    </div>
  );
}

export function ApiDocsSection() {
  const [activeTag, setActiveTag] = useState<string>('All');
  const tags = ['All', ...Array.from(new Set(API_ENDPOINTS.map(e => e.tag)))];
  const filtered = activeTag === 'All' ? API_ENDPOINTS : API_ENDPOINTS.filter(e => e.tag === activeTag);

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm mb-4">
            <Code2 className="w-3.5 h-3.5" />
            REST API Reference
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            API Documentation
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Production FastAPI backend with OpenAPI schema, JWT authentication, rate limiting, and full async support.
          </p>
        </div>

        {/* Base URL + Auth info */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 mb-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span className="text-white text-sm font-medium">Base URL</span>
              </div>
              <code className="text-cyan-400 text-sm font-mono bg-slate-900/60 px-3 py-2 rounded-lg block">
                https://api.forecastiq.io/v1
              </code>
              <p className="text-slate-500 text-xs mt-2">TLS 1.3 · HTTP/2 · Global CDN</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 mb-2">
                <Lock className="w-4 h-4 text-amber-400" />
                <span className="text-white text-sm font-medium">Authentication</span>
              </div>
              <code className="text-amber-400 text-sm font-mono bg-slate-900/60 px-3 py-2 rounded-lg block">
                Authorization: Bearer &lt;JWT&gt;
              </code>
              <p className="text-slate-500 text-xs mt-2">OAuth 2.0 · JWT RS256 · Scoped tokens</p>
            </CardBody>
          </Card>
        </div>

        {/* Rate limits */}
        <div className="flex flex-wrap gap-3 mb-8 p-4 rounded-xl bg-slate-800/40 border border-slate-700/60">
          <Zap className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-white font-medium mb-1">Rate Limits</p>
            <div className="flex flex-wrap gap-3 text-xs text-slate-400">
              <span>• Upload: <strong className="text-slate-300">100 GB/day</strong></span>
              <span>• Training: <strong className="text-slate-300">10 jobs/hour</strong></span>
              <span>• Predict: <strong className="text-slate-300">1000 req/min</strong></span>
              <span>• Models: <strong className="text-slate-300">500 req/min</strong></span>
            </div>
          </div>
        </div>

        {/* Tag filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map(tag => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                activeTag === tag
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700/60'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Endpoints */}
        <div className="space-y-3">
          {filtered.map(endpoint => (
            <EndpointCard key={endpoint.path} endpoint={endpoint} />
          ))}
        </div>

        {/* Quickstart */}
        <div className="mt-10">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-indigo-400" />
            Python SDK Quickstart
          </h3>
          <CodeBlock
            language="python"
            code={`import forecastiq

# Initialize client
client = forecastiq.Client(api_key="fiq_live_xxxx")

# Upload dataset (chunked — handles 10GB files)
upload = client.datasets.upload("sales_data.csv")
print(upload.id)  # upload_abc123

# Start training pipeline
job = client.training.start(
    upload_id=upload.id,
    config={
        "target_column": "sales",
        "date_column": "date",
        "group_column": "state",
        "forecast_horizon": 8,
    }
)

# Wait for completion
job.wait()  # streams progress to console

# Get 8-week forecast for California
forecast = client.predictions.get(
    state="California",
    job_id=job.id,
    confidence_level=0.95
)

for week in forecast.points:
    print(f"{week.date}: \${week.predicted:,.0f} [{week.lower:,.0f} - {week.upper:,.0f}]")`}
          />
        </div>
      </div>
    </section>
  );
}

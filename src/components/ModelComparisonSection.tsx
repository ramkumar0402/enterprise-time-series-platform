import { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Cell
} from 'recharts';
import { Trophy, BarChart2, Target, Zap, Award, TrendingDown } from 'lucide-react';
import { Card, CardBody } from './ui/Card';
import { ModelName, ModelMetrics, StateForecast } from '../types';


const MODEL_COLORS: Record<ModelName, string> = {
  SARIMA: '#6366f1',
  Prophet: '#8b5cf6',
  XGBoost: '#06b6d4',
  LSTM: '#10b981',
};

const MODEL_DESCRIPTIONS: Record<ModelName, string> = {
  SARIMA: 'Seasonal ARIMA — captures seasonality & autocorrelation in stationary series.',
  Prophet: 'Facebook Prophet — robust to missing data, holidays, trend changepoints.',
  XGBoost: 'Gradient boosting with lag/rolling features — excels on tabular time series.',
  LSTM: 'Long Short-Term Memory — deep learning for complex temporal dependencies.',
};

function computeModelSummary(forecasts: StateForecast[]) {
  const allMetrics = forecasts.flatMap(f => f.metrics);
  const models: ModelName[] = ['SARIMA', 'Prophet', 'XGBoost', 'LSTM'];
  const wins: Record<string, number> = {};

  forecasts.forEach(f => {
    const best = f.metrics.find(m => m.isBest);
    if (best) wins[best.model] = (wins[best.model] || 0) + 1;
  });

  return models.map(model => {
    const mMetrics = allMetrics.filter(m => m.model === model);
    const avgRmse = mMetrics.reduce((a, b) => a + b.rmse, 0) / mMetrics.length;
    const avgMae = mMetrics.reduce((a, b) => a + b.mae, 0) / mMetrics.length;
    const avgMape = mMetrics.reduce((a, b) => a + b.mape, 0) / mMetrics.length;
    const avgTime = mMetrics.reduce((a, b) => a + b.trainingTime, 0) / mMetrics.length;
    return {
      model,
      wins: wins[model] || 0,
      avgRmse: parseFloat(avgRmse.toFixed(0)),
      avgMae: parseFloat(avgMae.toFixed(0)),
      avgMape: parseFloat(avgMape.toFixed(2)),
      avgTime: parseFloat(avgTime.toFixed(1)),
    };
  });
}

const CUSTOM_TOOLTIP = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-600/60 rounded-xl p-3 shadow-xl text-sm">
        <p className="text-white font-semibold mb-2">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="flex justify-between gap-4">
            <span>{p.name}:</span>
            <span className="font-mono">{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

interface ModelComparisonSectionProps {
  forecasts: StateForecast[];
}

export function ModelComparisonSection({ forecasts }: ModelComparisonSectionProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'detail' | 'radar'>('overview');
  const summary = computeModelSummary(forecasts);
  const overallBest = summary.reduce((a, b) => a.avgRmse < b.avgRmse ? a : b);


  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-400 text-sm mb-4">
            <BarChart2 className="w-3.5 h-3.5" />
            Model Evaluation Engine
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Model Performance Comparison
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Walk-forward validated metrics across all 15 states. Best model auto-selected per state
            using weighted RMSE + MAPE scoring.
          </p>
        </div>

        {/* Winner card */}
        <div className="mb-8 p-4 rounded-2xl bg-gradient-to-r from-indigo-600/20 to-violet-600/20 border border-indigo-500/30 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-400 mb-0.5">Overall Best Performing Model (Avg. across all states)</p>
            <p className="text-white font-bold text-xl">{overallBest.model}</p>
            <p className="text-slate-400 text-sm">{MODEL_DESCRIPTIONS[overallBest.model as ModelName]}</p>
          </div>
          <div className="flex gap-4 text-center">
            <div>
              <p className="text-2xl font-black text-white">{overallBest.avgMape}%</p>
              <p className="text-xs text-slate-400">Avg MAPE</p>
            </div>
            <div>
              <p className="text-2xl font-black text-white">{overallBest.wins}</p>
              <p className="text-xs text-slate-400">State Wins</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 bg-slate-800/60 rounded-xl w-fit border border-slate-700/60">
          {[
            { id: 'overview', label: 'Error Metrics', icon: TrendingDown },
            { id: 'detail', label: 'Training Speed', icon: Zap },
            { id: 'radar', label: 'Spider Chart', icon: Target },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all duration-200 ${
                activeTab === id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Charts */}
        <Card>
          <CardBody>
            {activeTab === 'overview' && (
              <div>
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-cyan-400" />
                  Average RMSE & MAE by Model (lower is better)
                </h3>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={summary} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="model" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip content={<CUSTOM_TOOLTIP />} />
                    <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
                    <Bar dataKey="avgRmse" name="Avg RMSE" radius={[4, 4, 0, 0]}>
                      {summary.map(s => (
                        <Cell key={s.model} fill={MODEL_COLORS[s.model as ModelName]} />
                      ))}
                    </Bar>
                    <Bar dataKey="avgMae" name="Avg MAE" fill="#334155" radius={[4, 4, 0, 0]} opacity={0.7} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeTab === 'detail' && (
              <div>
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Average Training Time by Model (seconds)
                </h3>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={summary} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} unit="s" />
                    <YAxis dataKey="model" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }} width={70} />
                    <Tooltip content={<CUSTOM_TOOLTIP />} />
                    <Bar dataKey="avgTime" name="Avg Training Time (s)" radius={[0, 4, 4, 0]}>
                      {summary.map(s => (
                        <Cell key={s.model} fill={MODEL_COLORS[s.model as ModelName]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeTab === 'radar' && (
              <div>
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Target className="w-4 h-4 text-violet-400" />
                  Multi-Dimensional Model Comparison
                </h3>
                <ResponsiveContainer width="100%" height={360}>
                  <RadarChart data={[
                    { subject: 'Accuracy', SARIMA: 71, Prophet: 75, XGBoost: 88, LSTM: 82 },
                    { subject: 'Speed', SARIMA: 65, Prophet: 72, XGBoost: 95, LSTM: 40 },
                    { subject: 'Stability', SARIMA: 85, Prophet: 80, XGBoost: 88, LSTM: 72 },
                    { subject: 'Win Rate', SARIMA: 13, Prophet: 27, XGBoost: 40, LSTM: 20 },
                    { subject: 'Interpretability', SARIMA: 90, Prophet: 85, XGBoost: 70, LSTM: 30 },
                  ]}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 9 }} />
                    {(['SARIMA', 'Prophet', 'XGBoost', 'LSTM'] as ModelName[]).map(model => (
                      <Radar
                        key={model}
                        name={model}
                        dataKey={model}
                        stroke={MODEL_COLORS[model]}
                        fill={MODEL_COLORS[model]}
                        fillOpacity={0.12}
                        strokeWidth={2}
                      />
                    ))}
                    <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
                    <Tooltip content={<CUSTOM_TOOLTIP />} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Model cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {summary.map(s => (
            <Card key={s.model} hover>
              <CardBody>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: MODEL_COLORS[s.model as ModelName] }}
                  />
                  {s.model === overallBest.model && (
                    <Award className="w-4 h-4 text-amber-400" />
                  )}
                </div>
                <p className="text-white font-bold mb-1">{s.model}</p>
                <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                  {MODEL_DESCRIPTIONS[s.model as ModelName].split('—')[0].trim()}
                </p>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Avg RMSE</span>
                    <span className="text-slate-300 font-mono">{s.avgRmse.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Avg MAPE</span>
                    <span className="text-slate-300 font-mono">{s.avgMape}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Train Time</span>
                    <span className="text-slate-300 font-mono">{s.avgTime}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">State Wins</span>
                    <span className="font-bold" style={{ color: MODEL_COLORS[s.model as ModelName] }}>
                      {s.wins} / 15
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

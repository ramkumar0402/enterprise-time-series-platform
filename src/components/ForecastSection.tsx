import { useState, useMemo } from 'react';
import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { TrendingUp, MapPin, ChevronDown, Activity } from 'lucide-react';
import { Card, CardHeader, CardBody } from './ui/Card';
import { Badge } from './ui/Badge';
import { ALL_STATES } from '../data/mockData';
import { ModelName, StateForecast } from '../types';


const MODEL_COLORS: Record<ModelName, string> = {
  SARIMA: '#6366f1',
  Prophet: '#8b5cf6',
  XGBoost: '#06b6d4',
  LSTM: '#10b981',
};

const CUSTOM_TOOLTIP = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-600/60 rounded-xl p-3 shadow-xl text-sm min-w-[180px]">
        <p className="text-slate-400 text-xs mb-2">{label}</p>
        {payload.map((p: any) => (
          p.value !== undefined && p.value !== null && (
            <div key={p.name} className="flex justify-between gap-4 items-center mb-1">
              <span style={{ color: p.color }} className="text-xs">{p.name}:</span>
              <span className="font-mono text-white text-xs">
                ${typeof p.value === 'number' ? p.value.toLocaleString(undefined, { maximumFractionDigits: 0 }) : p.value}
              </span>
            </div>
          )
        ))}
      </div>
    );
  }
  return null;
};

interface ForecastSectionProps {
  forecasts: StateForecast[];
}

export function ForecastSection({ forecasts }: ForecastSectionProps) {
  const [selectedState, setSelectedState] = useState('California');
  const [showConfidence, setShowConfidence] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const forecast = useMemo(
    () => forecasts.find(f => f.state === selectedState)!,
    [selectedState, forecasts]
  );


  const historicalCount = forecast.forecasts.filter(f => f.actual !== undefined).length;
  const forecastPoints = forecast.forecasts.slice(historicalCount);
  const lastActual = forecast.forecasts[historicalCount - 1];
  const nextPredicted = forecastPoints[0];

  const weeklyChange = lastActual && nextPredicted
    ? (((nextPredicted.predicted - (lastActual.actual || 0)) / (lastActual.actual || 1)) * 100)
    : 0;

  const totalForecastedSales = forecastPoints.reduce((a, b) => a + b.predicted, 0);

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            8-Week Forecast Engine
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            State-Level Sales Forecasts
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Interactive forecast viewer with confidence intervals. Best model auto-selected per state
            using time series cross-validation.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between">
          {/* State selector */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 px-4 py-2.5 bg-slate-800 border border-slate-600/60 rounded-xl text-white hover:border-indigo-500/50 transition-colors"
            >
              <MapPin className="w-4 h-4 text-indigo-400" />
              <span className="font-medium">{selectedState}</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full mt-2 left-0 w-56 bg-slate-800 border border-slate-600/60 rounded-xl shadow-2xl z-20 overflow-hidden">
                <div className="p-2 max-h-64 overflow-y-auto custom-scroll">
                  {ALL_STATES.map(state => (
                    <button
                      key={state}
                      onClick={() => { setSelectedState(state); setDropdownOpen(false); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        state === selectedState
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {state}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <div
                onClick={() => setShowConfidence(!showConfidence)}
                className={`w-10 h-5 rounded-full transition-colors duration-200 relative ${
                  showConfidence ? 'bg-indigo-600' : 'bg-slate-600'
                }`}
              >
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
                  showConfidence ? 'translate-x-5' : 'translate-x-0.5'
                }`} />
              </div>
              <span className="text-sm text-slate-300">Confidence Interval</span>
            </label>

            <span className="inline-flex items-center gap-1 rounded-full font-medium px-2.5 py-0.5 text-xs border" style={{ backgroundColor: `${MODEL_COLORS[forecast.bestModel]}20`, color: MODEL_COLORS[forecast.bestModel], borderColor: `${MODEL_COLORS[forecast.bestModel]}40` }}>
              Best: {forecast.bestModel}
            </span>
          </div>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            {
              label: 'Next Week Forecast',
              value: `$${nextPredicted?.predicted.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
              sub: `${weeklyChange >= 0 ? '↑' : '↓'} ${Math.abs(weeklyChange).toFixed(1)}% vs last week`,
              color: weeklyChange >= 0 ? 'text-emerald-400' : 'text-red-400',
            },
            {
              label: '8-Week Total',
              value: `$${(totalForecastedSales / 1000).toFixed(0)}K`,
              sub: 'Aggregate forecast',
              color: 'text-cyan-400',
            },
            {
              label: 'Best Model',
              value: forecast.bestModel,
              sub: `MAPE: ${forecast.metrics.find(m => m.isBest)?.mape.toFixed(1)}%`,
              color: 'text-violet-400',
            },
            {
              label: 'Confidence Level',
              value: '95%',
              sub: 'Prediction interval',
              color: 'text-amber-400',
            },
          ].map(({ label, value, sub, color }) => (
            <div key={label} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60">
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        {/* Main chart */}
        <Card glow className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  Sales Forecast — {selectedState}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  24 weeks historical + 8 weeks forecast · shaded region = 95% confidence interval
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-0.5 bg-slate-500 rounded" />
                <span className="text-xs text-slate-400">Historical</span>
                <div className="w-8 h-0.5 rounded" style={{ background: MODEL_COLORS[forecast.bestModel] }} />
                <span className="text-xs text-slate-400">Forecast</span>
              </div>
            </div>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={380}>
              <ComposedChart data={forecast.forecasts} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  interval={3}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
                  width={60}
                />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 11 }} />

                {/* Historical reference line */}
                <ReferenceLine
                  x={forecast.forecasts[historicalCount - 1]?.date}
                  stroke="#334155"
                  strokeDasharray="4 4"
                  label={{ value: 'Forecast Start', fill: '#475569', fontSize: 10, position: 'insideTopRight' }}
                />

                {/* Confidence interval */}
                {showConfidence && (
                  <Area
                    dataKey="upper"
                    stroke="none"
                    fill={MODEL_COLORS[forecast.bestModel]}
                    fillOpacity={0.08}
                    name="Upper CI"
                    legendType="none"
                  />
                )}
                {showConfidence && (
                  <Area
                    dataKey="lower"
                    stroke="none"
                    fill="#0f172a"
                    fillOpacity={1}
                    name="Lower CI"
                    legendType="none"
                  />
                )}

                {/* Actual values */}
                <Line
                  dataKey="actual"
                  name="Actual Sales"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />

                {/* Predicted values */}
                <Line
                  dataKey="predicted"
                  name={`${forecast.bestModel} Forecast`}
                  stroke={MODEL_COLORS[forecast.bestModel]}
                  strokeWidth={2.5}
                  dot={(props) => {
                    const { cx, cy, index } = props;
                    if (index < historicalCount) return <></>;
                    return (
                      <circle
                        key={index}
                        cx={cx}
                        cy={cy}
                        r={4}
                        fill={MODEL_COLORS[forecast.bestModel]}
                        stroke="rgba(15,23,42,0.8)"
                        strokeWidth={2}
                      />
                    );
                  }}
                  connectNulls
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* 8-week table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold text-sm">8-Week Forecast Table</h3>
              <Badge variant="info">95% CI</Badge>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700/60">
                    <th className="text-left text-slate-400 font-medium py-3 px-6">Week</th>
                    <th className="text-right text-slate-400 font-medium py-3 px-4">Lower Bound</th>
                    <th className="text-right text-slate-400 font-medium py-3 px-4">Forecast</th>
                    <th className="text-right text-slate-400 font-medium py-3 px-4">Upper Bound</th>
                    <th className="text-right text-slate-400 font-medium py-3 px-6">Range</th>
                  </tr>
                </thead>
                <tbody>
                  {forecastPoints.map((pt, i) => (
                    <tr key={i} className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors">
                      <td className="py-3 px-6 text-white font-medium">
                        Week {i + 1}
                        <span className="text-slate-400 font-normal ml-2 text-xs">{pt.date}</span>
                      </td>
                      <td className="py-3 px-4 text-right text-slate-400 font-mono">
                        ${pt.lower.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold" style={{ color: MODEL_COLORS[forecast.bestModel] }}>
                        ${pt.predicted.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-400 font-mono">
                        ${pt.upper.toLocaleString()}
                      </td>
                      <td className="py-3 px-6 text-right text-xs text-slate-500 font-mono">
                        ±${((pt.upper - pt.lower) / 2).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}

// ============================================================
// ForecastIQ — Mock Data Generator (Simulates Backend Responses)
// ============================================================

import { ModelMetrics, StateForecast, ForecastPoint, ModelName, HealthStatus, APIEndpoint } from '../types';
import { addWeeks, format, subWeeks } from 'date-fns';

const STATES = [
  'California', 'Texas', 'New York', 'Florida', 'Illinois',
  'Pennsylvania', 'Ohio', 'Georgia', 'North Carolina', 'Michigan',
  'New Jersey', 'Virginia', 'Washington', 'Arizona', 'Massachusetts',
];

const MODELS: ModelName[] = ['SARIMA', 'Prophet', 'XGBoost', 'LSTM'];

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function generateTimeSeries(
  baseValue: number,
  weeks: number,
  trend: number,
  seasonality: number,
  noise: number,
  seed: number
): number[] {
  return Array.from({ length: weeks }, (_, i) => {
    const s = seededRandom(seed + i);
    const trendComponent = baseValue + trend * i;
    const seasonalComponent = seasonality * Math.sin((2 * Math.PI * i) / 12);
    const noiseComponent = (s - 0.5) * noise;
    return Math.max(0, trendComponent + seasonalComponent + noiseComponent);
  });
}

export function generateModelMetrics(state: string, baseSeed: number = 0): ModelMetrics[] {
  const stateSeed = state.charCodeAt(0) + state.length + baseSeed;
  const bestModelIdx = Math.floor(seededRandom(stateSeed * 7) * 4);

  return MODELS.map((model, idx) => {
    const seed = stateSeed + idx * 100;
    const baseRmse = 800 + seededRandom(seed) * 1200;
    const baseMae = 600 + seededRandom(seed + 1) * 900;
    const baseMape = 4 + seededRandom(seed + 2) * 8;
    const trainingTime = model === 'LSTM' ? 45 + seededRandom(seed + 3) * 30
      : model === 'XGBoost' ? 8 + seededRandom(seed + 3) * 10
      : model === 'Prophet' ? 12 + seededRandom(seed + 3) * 8
      : 20 + seededRandom(seed + 3) * 15;

    const isBest = idx === bestModelIdx;
    const bonus = isBest ? 0.6 : 1;

    return {
      model,
      state,
      rmse: parseFloat((baseRmse * bonus).toFixed(2)),
      mae: parseFloat((baseMae * bonus).toFixed(2)),
      mape: parseFloat((baseMape * bonus).toFixed(2)),
      trainingTime: parseFloat(trainingTime.toFixed(1)),
      isBest,
    };
  });
}


export function generateStateForecast(state: string, baseSeed: number = 0, analysis?: any[]): StateForecast {
  const stateAnalysis = analysis?.find(a => a.state.toLowerCase() === state.toLowerCase() || state.toLowerCase().includes(a.state.toLowerCase()));
  
  const stateSeed = state.charCodeAt(0) + state.length * 13 + baseSeed;
  const baseValue = stateAnalysis ? stateAnalysis.avg : (15000 + seededRandom(stateSeed) * 85000);
  const trend = stateAnalysis ? stateAnalysis.trend : ((seededRandom(stateSeed + 1) - 0.4) * 200);
  const seasonality = 2000 + seededRandom(stateSeed + 2) * 5000;
  const noise = 1000 + seededRandom(stateSeed + 3) * 3000;


  const historicalWeeks = 24;
  const forecastWeeks = 8;
  const today = new Date();
  const startDate = subWeeks(today, historicalWeeks);

  const historicalValues = generateTimeSeries(baseValue, historicalWeeks, trend, seasonality, noise, stateSeed);
  const forecastValues = generateTimeSeries(
    historicalValues[historicalValues.length - 1],
    forecastWeeks, trend * 0.8, seasonality * 0.9, noise * 0.3, stateSeed + 999
  );

  const forecasts: ForecastPoint[] = [
    ...historicalValues.map((val, i) => ({
      date: format(addWeeks(startDate, i), 'MMM dd'),
      actual: parseFloat(val.toFixed(0)),
      predicted: parseFloat((val * (0.92 + seededRandom(stateSeed + i) * 0.16)).toFixed(0)),
      lower: parseFloat((val * 0.88).toFixed(0)),
      upper: parseFloat((val * 1.12).toFixed(0)),
    })),
    ...forecastValues.map((val, i) => ({
      date: format(addWeeks(today, i + 1), 'MMM dd'),
      predicted: parseFloat(val.toFixed(0)),
      lower: parseFloat((val * (0.85 - i * 0.01)).toFixed(0)),
      upper: parseFloat((val * (1.15 + i * 0.01)).toFixed(0)),
    })),
  ];

  const metrics = generateModelMetrics(state, baseSeed);
  const bestMetric = metrics.find(m => m.isBest)!;

  return {
    state,
    bestModel: bestMetric.model,
    forecasts,
    metrics,
  };
}


export const ALL_STATES = STATES;

export const generateAllForecasts = (seed: number = 0, analysis?: any[]) => {
  // If we have analysis, use the states found in the file, otherwise use default STATES
  const targetStates = analysis ? analysis.map(a => a.state) : STATES;
  return targetStates.map(state => generateStateForecast(state, seed, analysis));
};

export const ALL_FORECASTS: StateForecast[] = generateAllForecasts(0);




export const HEALTH_STATUS: HealthStatus = {
  status: 'healthy',
  uptime: '14d 06h 32m',
  workers: 4,
  queueDepth: 0,
  modelsLoaded: 60,
  version: '2.4.1',
};

export const API_ENDPOINTS: APIEndpoint[] = [
  {
    method: 'POST',
    path: '/api/v1/upload',
    description: 'Upload a dataset file using chunked multipart upload. Supports CSV and Excel formats up to 10GB.',
    requestBody: `{
  "file": "<binary chunks>",
  "chunkIndex": 0,
  "totalChunks": 100,
  "uploadId": "uuid-v4"
}`,
    response: `{
  "uploadId": "f3a2b1c0-...",
  "status": "uploading",
  "chunksReceived": 1,
  "totalChunks": 100,
  "bytesReceived": 10485760
}`,
    tag: 'Upload',
  },
  {
    method: 'POST',
    path: '/api/v1/train',
    description: 'Trigger an async training pipeline for a given upload. Trains SARIMA, Prophet, XGBoost, and LSTM models per state.',
    requestBody: `{
  "uploadId": "f3a2b1c0-...",
  "config": {
    "forecastHorizon": 8,
    "targetColumn": "sales",
    "dateColumn": "date",
    "groupColumn": "state"
  }
}`,
    response: `{
  "jobId": "job_8a3f...",
  "status": "queued",
  "estimatedTime": "12-15 minutes",
  "queuePosition": 1
}`,
    tag: 'Training',
  },
  {
    method: 'GET',
    path: '/api/v1/status/{job_id}',
    description: 'Poll training job status, current pipeline step, and overall progress percentage.',
    requestBody: undefined,
    response: `{
  "jobId": "job_8a3f...",
  "status": "running",
  "progress": 67,
  "currentStep": "Training XGBoost models",
  "steps": [
    { "name": "Data Ingestion", "status": "complete", "duration": 8.2 },
    { "name": "Feature Engineering", "status": "complete", "duration": 14.5 },
    { "name": "SARIMA Training", "status": "complete", "duration": 45.1 },
    { "name": "Prophet Training", "status": "complete", "duration": 38.7 },
    { "name": "XGBoost Training", "status": "running" },
    { "name": "LSTM Training", "status": "pending" },
    { "name": "Model Selection", "status": "pending" }
  ]
}`,
    tag: 'Jobs',
  },
  {
    method: 'POST',
    path: '/api/v1/predict',
    description: 'Generate 8-week ahead sales forecast for a specific state using the best performing model.',
    requestBody: `{
  "state": "California",
  "jobId": "job_8a3f...",
  "includeConfidenceIntervals": true,
  "confidenceLevel": 0.95
}`,
    response: `{
  "state": "California",
  "bestModel": "XGBoost",
  "forecastHorizon": 8,
  "forecasts": [
    {
      "date": "2025-02-03",
      "predicted": 94821.50,
      "lower": 88234.10,
      "upper": 101408.90
    }
  ],
  "metrics": { "rmse": 1240.5, "mae": 987.3, "mape": 4.2 }
}`,
    tag: 'Predictions',
  },
  {
    method: 'GET',
    path: '/api/v1/models',
    description: 'Retrieve performance comparison of all trained models across all states.',
    requestBody: undefined,
    response: `{
  "models": [
    {
      "model": "XGBoost",
      "state": "California",
      "rmse": 1240.5,
      "mae": 987.3,
      "mape": 4.2,
      "trainingTime": 9.8,
      "isBest": true
    }
  ],
  "summary": {
    "bestModelDistribution": {
      "XGBoost": 6, "Prophet": 4,
      "LSTM": 3, "SARIMA": 2
    }
  }
}`,
    tag: 'Models',
  },
  {
    method: 'GET',
    path: '/api/v1/health',
    description: 'Check API health, worker count, queue depth, and loaded model inventory.',
    requestBody: undefined,
    response: `{
  "status": "healthy",
  "uptime": "14d 06h 32m",
  "workers": 4,
  "queueDepth": 0,
  "modelsLoaded": 60,
  "version": "2.4.1",
  "components": {
    "database": "healthy",
    "redis": "healthy",
    "storage": "healthy",
    "mlRuntime": "healthy"
  }
}`,
    tag: 'System',
  },
];

export const PIPELINE_STEPS = [
  'Data Ingestion & Validation',
  'Missing Value Imputation',
  'Feature Engineering',
  'SARIMA Training',
  'Prophet Training',
  'XGBoost Training',
  'LSTM Training',
  'Walk-Forward Validation',
  'Model Selection',
  'Saving Artifacts',
];

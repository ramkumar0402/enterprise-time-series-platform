// ============================================================
// ForecastIQ — Type Definitions
// ============================================================

export type UploadStatus = 'idle' | 'uploading' | 'processing' | 'complete' | 'error';
export type JobStatus = 'queued' | 'running' | 'complete' | 'failed';
export type ModelName = 'SARIMA' | 'Prophet' | 'XGBoost' | 'LSTM';

export interface UploadFile {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
  status: UploadStatus;
  progress: number;
}

export interface TrainingJob {
  jobId: string;
  uploadId: string;
  status: JobStatus;
  progress: number;
  currentStep: string;
  startedAt: string;
  completedAt?: string;
  error?: string;
  steps: TrainingStep[];
}

export interface TrainingStep {
  name: string;
  status: 'pending' | 'running' | 'complete' | 'failed';
  duration?: number;
}

export interface ModelMetrics {
  model: ModelName;
  state: string;
  rmse: number;
  mae: number;
  mape: number;
  trainingTime: number;
  isBest: boolean;
}

export interface ForecastPoint {
  date: string;
  actual?: number;
  predicted: number;
  lower: number;
  upper: number;
}

export interface StateForecast {
  state: string;
  bestModel: ModelName;
  forecasts: ForecastPoint[];
  metrics: ModelMetrics[];
}

export interface APIEndpoint {
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  description: string;
  requestBody?: string;
  response: string;
  tag: string;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'down';
  uptime: string;
  workers: number;
  queueDepth: number;
  modelsLoaded: number;
  version: string;
}

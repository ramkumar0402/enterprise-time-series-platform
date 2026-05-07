import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Upload, CheckCircle, AlertCircle, FileSpreadsheet,
  Loader2, Trash2, Play, HardDrive, Clock, Hash
} from 'lucide-react';
import { Card, CardHeader, CardBody } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { StatusDot } from './ui/StatusDot';

import { useUploadSimulator, useTrainingSimulator } from '../hooks/useSimulator';
import { TrainingPanel } from './TrainingPanel';
import { UploadFile } from '../types';


function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

const ARCHITECTURE_STEPS = [
  {
    step: '01',
    title: 'Chunked Upload',
    desc: 'File split into 5MB chunks. Each chunk POST to /upload with index & uploadId. Supports resume on failure.',
    color: 'border-indigo-500/40 bg-indigo-500/5',
  },
  {
    step: '02',
    title: 'Storage Layer',
    desc: 'Chunks assembled server-side. Written to S3/GCS or local disk. Metadata stored in PostgreSQL.',
    color: 'border-violet-500/40 bg-violet-500/5',
  },
  {
    step: '03',
    title: 'Async Pipeline',
    desc: 'Celery worker picks up job from Redis queue. Non-blocking training with real-time progress WebSocket.',
    color: 'border-cyan-500/40 bg-cyan-500/5',
  },
  {
    step: '04',
    title: 'Model Registry',
    desc: 'Best model per state serialized with joblib/pickle. Versioned in MLflow. Ready for inference.',
    color: 'border-emerald-500/40 bg-emerald-500/5',
  },
];

interface UploadSectionProps {
  onTrainingComplete?: (file: UploadFile, analysis?: any) => void;
}


export function UploadSection({ onTrainingComplete }: UploadSectionProps) {
  const { uploadFile, startUpload, resetUpload } = useUploadSimulator();
  const { job, startTraining, resetJob } = useTrainingSimulator();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);

  useEffect(() => {
    if (job?.status === 'complete' && onTrainingComplete && uploadFile) {
      const timer = setTimeout(() => onTrainingComplete(uploadFile, analysis), 1500);
      return () => clearTimeout(timer);
    }
  }, [job?.status, onTrainingComplete, uploadFile, analysis]);


  const analyzeFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(l => l.trim());
      if (lines.length < 2) return;

      const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
      const stateIdx = headers.findIndex(h => h.includes('state'));
      const salesIdx = headers.findIndex(h => h.includes('sales') || h.includes('target') || h.includes('value'));
      
      if (stateIdx === -1 || salesIdx === -1) {
        console.warn('Could not find state or sales columns. Using defaults.');
        return;
      }

      const stateData: Record<string, number[]> = {};
      lines.slice(1, 500).forEach(line => {
        const parts = line.split(',');
        const state = parts[stateIdx]?.trim();
        const sales = parseFloat(parts[salesIdx]?.trim());
        if (state && !isNaN(sales)) {
          if (!stateData[state]) stateData[state] = [];
          stateData[state].push(sales);
        }
      });

      const processed = Object.entries(stateData).map(([state, values]) => {
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        const trend = values.length > 10 ? (values[values.length - 1] - values[0]) / values.length : 0;
        return { state, avg, trend };
      });

      setAnalysis(processed);
    };
    // Read first 1MB for analysis
    reader.readAsText(file.slice(0, 1024 * 1024));
  };

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setUploadError(null);
    if (rejectedFiles.length > 0) {
      setUploadError('Invalid file type. Please upload a CSV or Excel file.');
      return;
    }
    if (acceptedFiles[0]) {
      const file = acceptedFiles[0];
      // In production: check file size ≤ 10GB
      if (file.size > 10 * 1024 * 1024 * 1024) {
        setUploadError('File exceeds 10GB limit.');
        return;
      }
      analyzeFile(file);
      startUpload(file);
    }
  }, [startUpload]);


  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    multiple: false,
    disabled: !!uploadFile,
  });

  const handleStartTraining = () => {
    if (uploadFile?.id) {
      startTraining(uploadFile.id);
    }
  };

  const handleReset = () => {
    resetUpload();
    resetJob();
    setUploadError(null);
  };

  const isUploadComplete = uploadFile?.status === 'complete';
  const isUploading = uploadFile?.status === 'uploading' || uploadFile?.status === 'processing';

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-sm mb-4">
            <Upload className="w-3.5 h-3.5" />
            Data Ingestion Layer
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Upload Your Dataset
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Production-grade chunked upload system supporting files up to 10GB.
            No full file load in memory — streamed directly to cloud storage.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload card */}
          <div className="space-y-4">
            <Card glow>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-semibold flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
                    Dataset Upload
                  </h3>
                  <Badge variant="info">CSV / XLSX</Badge>
                </div>
              </CardHeader>
              <CardBody>
                {!uploadFile ? (
                  <div
                    {...getRootProps()}
                    className={`
                      border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200
                      ${isDragActive
                        ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]'
                        : 'border-slate-600 hover:border-indigo-500/60 hover:bg-slate-700/30'
                      }
                    `}
                  >
                    <input {...getInputProps()} />
                    <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-600/30 to-violet-600/30 border border-indigo-500/40 flex items-center justify-center">
                      <Upload className="w-7 h-7 text-indigo-400" />
                    </div>
                    <p className="text-white font-medium mb-1">
                      {isDragActive ? 'Drop your file here...' : 'Drag & drop your dataset'}
                    </p>
                    <p className="text-slate-400 text-sm mb-4">or click to browse files</p>
                    <div className="flex justify-center gap-2 flex-wrap">
                      <Badge variant="default">.csv</Badge>
                      <Badge variant="default">.xlsx</Badge>
                      <Badge variant="default">.xls</Badge>
                      <Badge variant="warning">Max 10 GB</Badge>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* File info */}
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-700/40 border border-slate-600/40">
                      <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                        <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">{uploadFile.name}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <HardDrive className="w-3 h-3" />
                            {formatBytes(uploadFile.size)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(uploadFile.uploadedAt).toLocaleTimeString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Hash className="w-3 h-3" />
                            {uploadFile.id.slice(0, 12)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress */}
                    {(isUploading || uploadFile.status === 'complete') && (
                      <div>
                        <div className="flex justify-between items-center mb-1.5 text-sm">
                          <span className="text-slate-300 flex items-center gap-2">
                            {uploadFile.status === 'uploading' && (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                                Uploading chunks...
                              </>
                            )}
                            {uploadFile.status === 'processing' && (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                                Processing & validating...
                              </>
                            )}
                            {uploadFile.status === 'complete' && (
                              <>
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                Upload complete
                              </>
                            )}
                          </span>
                          <span className="text-slate-400 font-mono">{uploadFile.progress.toFixed(0)}%</span>
                        </div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              uploadFile.status === 'complete'
                                ? 'bg-gradient-to-r from-emerald-500 to-green-400'
                                : uploadFile.status === 'processing'
                                ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                                : 'bg-gradient-to-r from-indigo-500 to-violet-500'
                            }`}
                            style={{ width: `${uploadFile.progress}%` }}
                          />
                        </div>
                        {uploadFile.status === 'uploading' && (
                          <p className="text-xs text-slate-500 mt-1">
                            Chunk {Math.ceil((uploadFile.progress / 100) * Math.ceil(uploadFile.size / (5 * 1024 * 1024)))} of {Math.ceil(uploadFile.size / (5 * 1024 * 1024))} · 5 MB/chunk
                          </p>
                        )}
                      </div>
                    )}

                    {/* Status badge */}
                    <div className="flex items-center justify-between">
                      <StatusDot
                        status={isUploadComplete ? 'healthy' : 'running'}
                        label={
                          uploadFile.status === 'uploading' ? 'Uploading...' :
                          uploadFile.status === 'processing' ? 'Validating format...' :
                          'Ready for training'
                        }
                      />
                      <button
                        onClick={handleReset}
                        className="text-xs text-slate-500 hover:text-red-400 flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    </div>

                    {/* Start training button */}
                    {isUploadComplete && !job && (
                      <Button
                        className="w-full justify-center"
                        icon={<Play className="w-4 h-4" />}
                        onClick={handleStartTraining}
                      >
                        Start Training Pipeline
                      </Button>
                    )}
                  </div>
                )}

                {uploadError && (
                  <div className="mt-3 flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {uploadError}
                  </div>
                )}
              </CardBody>
            </Card>

            {/* System requirements */}
            <Card>
              <CardBody className="text-sm space-y-2">
                <p className="text-slate-400 font-medium mb-2">Expected CSV Format</p>
                <div className="font-mono text-xs bg-slate-900/60 rounded-lg p-3 text-slate-300 overflow-x-auto">
                  <p className="text-slate-500"># Required columns</p>
                  <p><span className="text-cyan-400">date</span>       YYYY-MM-DD or YYYY-WW</p>
                  <p><span className="text-cyan-400">state</span>      US state name or code</p>
                  <p><span className="text-cyan-400">sales</span>      numeric (target variable)</p>
                  <p className="mt-1 text-slate-500"># Optional columns</p>
                  <p><span className="text-slate-400">store_id</span>  store identifier</p>
                  <p><span className="text-slate-400">category</span>  product category</p>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Architecture steps + Training panel */}
          <div className="space-y-4">
            {job ? (
              <TrainingPanel job={job} />
            ) : (
              <div className="grid grid-cols-1 gap-3">
                  {ARCHITECTURE_STEPS.map(({ step, title, desc, color }) => (
                  <div key={step} className={`p-4 rounded-xl border ${color} flex gap-4`}>
                    <div className="text-2xl font-black text-slate-700">{step}</div>
                    <div>
                      <p className="text-white font-medium text-sm mb-1">{title}</p>
                      <p className="text-slate-400 text-xs leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

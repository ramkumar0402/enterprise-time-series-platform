// ============================================================
// ForecastIQ — Simulation Hook (Mimics Real Backend Behavior)
// ============================================================

import { useState, useCallback, useRef } from 'react';
import { UploadFile, TrainingJob } from '../types';
import { PIPELINE_STEPS } from '../data/mockData';

let uploadCounter = 0;
let jobCounter = 0;

export function useUploadSimulator() {
  const [uploadFile, setUploadFile] = useState<UploadFile | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startUpload = useCallback((file: File) => {
    uploadCounter++;
    const id = `upload_${Date.now()}_${uploadCounter}`;

    const newUpload: UploadFile = {
      id,
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      status: 'uploading',
      progress: 0,
    };

    setUploadFile(newUpload);

    // Simulate chunked upload progress
    // Real system: chunk file into 5MB pieces, POST each chunk
    let progress = 0;
    const totalChunks = Math.ceil(file.size / (5 * 1024 * 1024));
    const chunkInterval = Math.max(80, Math.min(400, 12000 / totalChunks));

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      progress += (100 / totalChunks) * (0.8 + Math.random() * 0.4);
      if (progress >= 100) {
        progress = 100;
        clearInterval(intervalRef.current!);
        setUploadFile(prev => prev ? { ...prev, progress: 100, status: 'processing' } : null);
        // Simulate server-side processing (validation + storage)
        setTimeout(() => {
          setUploadFile(prev => prev ? { ...prev, status: 'complete' } : null);
        }, 1800);
      } else {
        setUploadFile(prev => prev ? { ...prev, progress: Math.min(progress, 99) } : null);
      }
    }, chunkInterval);

    return id;
  }, []);

  const resetUpload = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setUploadFile(null);
  }, []);

  return { uploadFile, startUpload, resetUpload };
}

export function useTrainingSimulator() {
  const [job, setJob] = useState<TrainingJob | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startTraining = useCallback((uploadId: string) => {
    jobCounter++;
    const jobId = `job_${Date.now()}_${jobCounter}`;

    const initialSteps = PIPELINE_STEPS.map(name => ({
      name,
      status: 'pending' as const,
    }));

    const newJob: TrainingJob = {
      jobId,
      uploadId,
      status: 'queued',
      progress: 0,
      currentStep: 'Queued — waiting for worker',
      startedAt: new Date().toISOString(),
      steps: initialSteps,
    };

    setJob(newJob);

    // Simulate queue delay
    timeoutRef.current = setTimeout(() => {
      setJob(prev => prev ? { ...prev, status: 'running', currentStep: PIPELINE_STEPS[0] } : null);
      runSteps(jobId, 0);
    }, 1500);

    return jobId;
  }, []);

  const runSteps = useCallback((jobId: string, stepIndex: number) => {
    // Each step has a variable duration to mimic real training times
    const stepDurations = [1200, 1500, 2000, 2800, 2400, 2200, 3500, 2000, 1200, 800];
    const duration = stepDurations[stepIndex] || 1000;

    setJob(prev => {
      if (!prev) return null;
      const steps = prev.steps.map((s, i) =>
        i === stepIndex ? { ...s, status: 'running' as const }
        : i < stepIndex ? { ...s, status: 'complete' as const, duration: parseFloat((stepDurations[i] / 1000).toFixed(1)) }
        : s
      );
      return {
        ...prev,
        currentStep: PIPELINE_STEPS[stepIndex],
        progress: Math.round((stepIndex / PIPELINE_STEPS.length) * 100),
        steps,
      };
    });

    timeoutRef.current = setTimeout(() => {
      if (stepIndex + 1 < PIPELINE_STEPS.length) {
        runSteps(jobId, stepIndex + 1);
      } else {
        // Training complete
        setJob(prev => {
          if (!prev) return null;
          return {
            ...prev,
            status: 'complete',
            progress: 100,
            currentStep: 'Training complete — models saved',
            completedAt: new Date().toISOString(),
            steps: prev.steps.map((s, i) => ({
              ...s,
              status: 'complete' as const,
              duration: parseFloat((stepDurations[i] / 1000).toFixed(1)),
            })),
          };
        });
      }
    }, duration);
  }, []);

  const resetJob = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setJob(null);
  }, []);

  return { job, startTraining, resetJob };
}

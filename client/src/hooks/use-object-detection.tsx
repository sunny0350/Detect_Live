import { useState, useEffect, useRef, useCallback } from 'react';
import { detector, DetectionConfig, Detection } from '@/lib/tensorflow-detection';
import { DetectedObject, PerformanceMetrics } from '@shared/schema';

interface UseObjectDetectionReturn {
  isModelLoaded: boolean;
  isDetecting: boolean;
  detectedObjects: DetectedObject[];
  performanceMetrics: PerformanceMetrics;
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  startDetection: () => void;
  stopDetection: () => void;
  detectImage: (imageElement: HTMLImageElement) => Promise<DetectedObject[]>;
  clearDetections: () => void;
  config: DetectionConfig;
  updateConfig: (newConfig: Partial<DetectionConfig>) => void;
  error: string | null;
}

export function useObjectDetection(): UseObjectDetectionReturn {
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>([]);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics>({
    inferenceTime: 0,
    fps: 0,
    objectCount: 0,
    memoryUsage: 0
  });
  const [config, setConfig] = useState<DetectionConfig>({
    confidenceThreshold: 50,
    maxDetections: 20,
    iouThreshold: 0.45
  });
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const lastFrameTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const fpsCounterRef = useRef<number>(0);

  // Load the model on component mount
  useEffect(() => {
    const loadModel = async () => {
      try {
        setError(null);
        const loaded = await detector.loadModel();
        setIsModelLoaded(loaded);
        if (!loaded) {
          setError('Failed to load object detection model');
        }
      } catch (err) {
        setError('Error loading model: ' + (err as Error).message);
        setIsModelLoaded(false);
      }
    };

    loadModel();
  }, []);

  // FPS calculation
  useEffect(() => {
    const interval = setInterval(() => {
      const fps = frameCountRef.current;
      frameCountRef.current = 0;
      setPerformanceMetrics(prev => ({ ...prev, fps }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const updateConfig = useCallback((newConfig: Partial<DetectionConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  const detectFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !isModelLoaded) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) return;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    try {
      const startTime = performance.now();
      
      // Perform detection
      const detections: Detection[] = await detector.detect(video, config);
      
      const endTime = performance.now();
      const inferenceTime = endTime - startTime;

      // Convert detections to DetectedObject format
      const objects: DetectedObject[] = detections.map((detection, index) => ({
        id: `${Date.now()}-${index}`,
        class: detection.class,
        confidence: detection.confidence,
        bbox: {
          x: detection.bbox[0],
          y: detection.bbox[1],
          width: detection.bbox[2],
          height: detection.bbox[3]
        },
        timestamp: Date.now()
      }));

      setDetectedObjects(objects);
      frameCountRef.current++;

      // Update performance metrics
      setPerformanceMetrics(prev => ({
        ...prev,
        inferenceTime: Math.round(inferenceTime),
        objectCount: objects.length,
        memoryUsage: Math.round((performance as any).memory?.usedJSHeapSize / 1024 / 1024 || 0)
      }));

      // Clear canvas and draw bounding boxes
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'hsl(135, 100%, 45%)';
      ctx.lineWidth = 2;
      ctx.fillStyle = 'hsl(135, 100%, 45%)';
      ctx.font = '12px Inter, sans-serif';

      objects.forEach(obj => {
        const { x, y, width, height } = obj.bbox;
        
        // Draw bounding box
        ctx.strokeRect(x, y, width, height);
        
        // Draw label background
        const label = `${obj.class} ${Math.round(obj.confidence * 100)}%`;
        const textMetrics = ctx.measureText(label);
        const textWidth = textMetrics.width + 8;
        const textHeight = 16;
        
        ctx.fillRect(x - 1, y - textHeight - 2, textWidth, textHeight);
        
        // Draw label text
        ctx.fillStyle = 'white';
        ctx.fillText(label, x + 3, y - 6);
        ctx.fillStyle = 'hsl(135, 100%, 45%)';
      });

    } catch (err) {
      console.error('Detection error:', err);
      setError('Detection failed: ' + (err as Error).message);
    }
  }, [isModelLoaded, config]);

  const detectLoop = useCallback(() => {
    if (isDetecting) {
      detectFrame();
      animationFrameRef.current = requestAnimationFrame(detectLoop);
    }
  }, [isDetecting, detectFrame]);

  const startDetection = useCallback(() => {
    if (!isModelLoaded) {
      setError('Model not loaded yet');
      return;
    }
    setIsDetecting(true);
    setError(null);
  }, [isModelLoaded]);

  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  }, []);

  const detectImage = useCallback(async (imageElement: HTMLImageElement): Promise<DetectedObject[]> => {
    if (!isModelLoaded) {
      throw new Error('Model not loaded');
    }

    try {
      const detections = await detector.detect(imageElement, config);
      return detections.map((detection, index) => ({
        id: `img-${Date.now()}-${index}`,
        class: detection.class,
        confidence: detection.confidence,
        bbox: {
          x: detection.bbox[0],
          y: detection.bbox[1],
          width: detection.bbox[2],
          height: detection.bbox[3]
        },
        timestamp: Date.now()
      }));
    } catch (err) {
      setError('Image detection failed: ' + (err as Error).message);
      return [];
    }
  }, [isModelLoaded, config]);

  const clearDetections = useCallback(() => {
    setDetectedObjects([]);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  }, []);

  // Start/stop detection loop
  useEffect(() => {
    if (isDetecting) {
      detectLoop();
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [detectLoop]);

  return {
    isModelLoaded,
    isDetecting,
    detectedObjects,
    performanceMetrics,
    videoRef,
    canvasRef,
    startDetection,
    stopDetection,
    detectImage,
    clearDetections,
    config,
    updateConfig,
    error
  };
}

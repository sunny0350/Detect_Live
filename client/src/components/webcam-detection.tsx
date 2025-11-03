import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Pause, Play, Camera, Maximize, Upload } from 'lucide-react';
import { useObjectDetection } from '@/hooks/use-object-detection';
import { cn } from '@/lib/utils';

interface WebcamDetectionProps {
  onImageUpload?: (file: File) => void;
}

export function WebcamDetection({ onImageUpload }: WebcamDetectionProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [streamActive, setStreamActive] = useState(false);
  const [sourceMode, setSourceMode] = useState<'camera' | 'upload'>('camera');
  const [error, setError] = useState<string | null>(null);
  
  const {
    isModelLoaded,
    isDetecting,
    videoRef,
    canvasRef,
    startDetection,
    stopDetection,
    error: detectionError
  } = useObjectDetection();

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (streamActive) {
        stopCamera();
      }
    };
  }, [streamActive]);

  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
        setStreamActive(true);
      }
    } catch (err) {
      setError('Camera access denied or not available');
      console.error('Camera error:', err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setStreamActive(false);
    stopDetection();
  };

  const toggleDetection = () => {
    if (isDetecting) {
      stopDetection();
    } else {
      startDetection();
    }
  };

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
      
      // Create download link
      canvas.toBlob(blob => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `detection_${Date.now()}.png`;
          a.click();
          URL.revokeObjectURL(url);
        }
      });
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onImageUpload) {
      onImageUpload(file);
    }
  };

  const switchToCamera = () => {
    setSourceMode('camera');
    if (!cameraActive) {
      startCamera();
    }
  };

  const switchToUpload = () => {
    setSourceMode('upload');
    if (cameraActive) {
      stopCamera();
    }
  };

  return (
    <Card className="shadow-sm border">
      <CardContent className="p-6">
        {/* Source Controls */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Detection Source</h2>
          <div className="flex space-x-2">
            <Button
              onClick={switchToCamera}
              variant={sourceMode === 'camera' ? 'default' : 'outline'}
              className={cn(
                "transition-colors",
                sourceMode === 'camera' && "bg-primary hover:bg-blue-600 text-white"
              )}
            >
              <Camera className="h-4 w-4 mr-2" />
              Webcam
            </Button>
            <Button
              onClick={switchToUpload}
              variant={sourceMode === 'upload' ? 'default' : 'outline'}
              className={cn(
                "transition-colors",
                sourceMode === 'upload' && "bg-primary hover:bg-blue-600 text-white"
              )}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>
        </div>

        {/* Camera View */}
        {sourceMode === 'camera' && (
          <div className="video-container relative">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              muted
              playsInline
            />
            <canvas
              ref={canvasRef}
              className="canvas-overlay"
            />

            {/* Processing Indicator */}
            <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm font-medium">
              <div className={cn(
                "w-2 h-2 rounded-full mr-2 inline-block",
                isDetecting ? "bg-accent animate-pulse" : "bg-gray-400"
              )} />
              {isDetecting ? 'Processing' : 'Idle'}
            </div>

            {/* Camera Controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-3">
              {!cameraActive ? (
                <Button
                  onClick={startCamera}
                  className="bg-black/50 hover:bg-black/70 text-white p-3 rounded-full"
                  disabled={!isModelLoaded}
                >
                  <Play className="h-5 w-5" />
                </Button>
              ) : (
                <>
                  <Button
                    onClick={toggleDetection}
                    className="bg-black/50 hover:bg-black/70 text-white p-3 rounded-full"
                    disabled={!isModelLoaded}
                  >
                    {isDetecting ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  </Button>
                  <Button
                    onClick={captureImage}
                    className="bg-accent hover:bg-green-600 text-white p-3 rounded-full"
                  >
                    <Camera className="h-5 w-5" />
                  </Button>
                  <Button
                    onClick={toggleFullscreen}
                    className="bg-black/50 hover:bg-black/70 text-white p-3 rounded-full"
                  >
                    <Maximize className="h-5 w-5" />
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Upload Zone */}
        {sourceMode === 'upload' && (
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium text-gray-700 mb-2">Drop your image here</p>
            <p className="text-sm text-gray-500 mb-4">or click to browse files</p>
            <p className="text-xs text-gray-400">Supports JPG, PNG up to 10MB</p>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleFileUpload}
            />
          </div>
        )}

        {/* Error Display */}
        {(error || detectionError) && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error || detectionError}</p>
          </div>
        )}

        {/* Model Status */}
        {!isModelLoaded && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-600">Loading AI model...</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

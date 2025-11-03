import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Settings, HelpCircle, Download, FileJson, FileText, Image } from 'lucide-react';
import { WebcamDetection } from '@/components/webcam-detection';
import { DetectionSettings } from '@/components/detection-settings';
import { PerformanceMetrics } from '@/components/performance-metrics';
import { DetectedObjectsList } from '@/components/detected-objects-list';
import { useObjectDetection } from '@/hooks/use-object-detection';

export default function ObjectDetectionPage() {
  const {
    isModelLoaded,
    isDetecting,
    detectedObjects,
    performanceMetrics,
    config,
    updateConfig,
    clearDetections,
    detectImage
  } = useObjectDetection();

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleImageUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageUrl = e.target?.result as string;
      setUploadedImage(imageUrl);
      
      // Create image element for detection
      const img = new Image();
      img.onload = async () => {
        try {
          await detectImage(img);
        } catch (error) {
          console.error('Image detection failed:', error);
        }
      };
      img.src = imageUrl;
    };
    reader.readAsDataURL(file);
  };

  const exportAsJSON = () => {
    const data = {
      timestamp: new Date().toISOString(),
      detections: detectedObjects,
      metrics: performanceMetrics,
      config
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `detections_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAsCSV = () => {
    const headers = ['timestamp', 'class', 'confidence', 'x', 'y', 'width', 'height'];
    const rows = detectedObjects.map(obj => [
      new Date(obj.timestamp).toISOString(),
      obj.class,
      obj.confidence.toFixed(3),
      obj.bbox.x.toFixed(2),
      obj.bbox.y.toFixed(2),
      obj.bbox.width.toFixed(2),
      obj.bbox.height.toFixed(2)
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `detections_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-white p-2 rounded-lg">
                <Eye className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Object Detection</h1>
                <p className="text-sm text-gray-500">Real-time AI-powered detection</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className={`${
                isModelLoaded ? 'bg-accent/10 text-accent border-accent/20' : 'bg-warning/10 text-warning border-warning/20'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  isModelLoaded ? 'bg-accent animate-pulse' : 'bg-warning'
                }`} />
                {isModelLoaded ? 'COCO-SSD Ready' : 'Loading Model...'}
              </Badge>
              <Button variant="ghost" size="sm">
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Detection Panel */}
          <div className="lg:col-span-2 space-y-6">
            <WebcamDetection onImageUpload={handleImageUpload} />
            <DetectionSettings config={config} onConfigChange={updateConfig} />
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            <PerformanceMetrics metrics={performanceMetrics} isModelLoaded={isModelLoaded} />
            <DetectedObjectsList detectedObjects={detectedObjects} onClearDetections={clearDetections} />
            
            {/* Model Information */}
            <Card className="shadow-sm border">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Info</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Architecture</span>
                    <span className="text-sm font-medium text-gray-900">COCO-SSD</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Base Model</span>
                    <span className="text-sm font-medium text-gray-900">MobileNet v2</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Classes</span>
                    <span className="text-sm font-medium text-gray-900">80 COCO</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Backend</span>
                    <span className="text-sm font-medium text-gray-900">TensorFlow.js</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Export Options */}
            <Card className="shadow-sm border">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Results</h3>
                <div className="space-y-3">
                  <Button
                    onClick={exportAsJSON}
                    className="w-full bg-primary hover:bg-blue-600 text-white"
                    disabled={detectedObjects.length === 0}
                  >
                    <FileJson className="h-4 w-4 mr-2" />
                    Export as JSON
                  </Button>
                  <Button
                    onClick={exportAsCSV}
                    className="w-full bg-accent hover:bg-green-600 text-white"
                    disabled={detectedObjects.length === 0}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Export as CSV
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Status Bar */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  isDetecting ? 'bg-accent animate-pulse' : 'bg-gray-400'
                }`} />
                <span className="text-sm font-medium text-gray-900">
                  System Status: {isDetecting ? 'Active' : 'Idle'}
                </span>
              </div>
              <div className="text-sm text-gray-500">|</div>
              <span className="text-sm text-gray-600">
                Memory Usage: <span className="font-medium text-gray-900">
                  {performanceMetrics.memoryUsage} MB
                </span>
              </span>
              <div className="text-sm text-gray-500">|</div>
              <span className="text-sm text-gray-600">
                WebGL Acceleration: <span className="font-medium text-accent">Enabled</span>
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <HelpCircle className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

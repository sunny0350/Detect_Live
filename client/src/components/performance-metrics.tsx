import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PerformanceMetrics as MetricsType } from '@shared/schema';

interface PerformanceMetricsProps {
  metrics: MetricsType;
  isModelLoaded: boolean;
}

export function PerformanceMetrics({ metrics, isModelLoaded }: PerformanceMetricsProps) {
  const formatMemoryUsage = (mb: number) => {
    if (mb > 1024) {
      return `${(mb / 1024).toFixed(1)} GB`;
    }
    return `${mb} MB`;
  };

  return (
    <Card className="shadow-sm border">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance</h3>
        <div className="space-y-4">
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Inference Time</span>
            <span className="text-sm font-semibold text-gray-900">
              {metrics.inferenceTime}ms
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">FPS</span>
            <span className="text-sm font-semibold text-accent">
              {metrics.fps.toFixed(1)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Objects Detected</span>
            <span className="text-sm font-semibold text-primary">
              {metrics.objectCount}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Memory Usage</span>
            <span className="text-sm font-semibold text-gray-900">
              {formatMemoryUsage(metrics.memoryUsage)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Model Status</span>
            <span className={`text-sm font-semibold ${
              isModelLoaded ? 'text-accent' : 'text-warning'
            }`}>
              {isModelLoaded ? 'Ready' : 'Loading...'}
            </span>
          </div>

        </div>
      </CardContent>
    </Card>
  );
}

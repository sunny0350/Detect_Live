import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DetectedObject } from '@shared/schema';
import { User, Laptop, Car, Coffee, Camera, Package, Clock } from 'lucide-react';

interface DetectedObjectsListProps {
  detectedObjects: DetectedObject[];
  onClearDetections: () => void;
}

const getObjectIcon = (className: string) => {
  const iconMap: Record<string, React.ReactNode> = {
    'person': <User className="h-4 w-4" />,
    'laptop': <Laptop className="h-4 w-4" />,
    'car': <Car className="h-4 w-4" />,
    'cup': <Coffee className="h-4 w-4" />,
    'cell phone': <Camera className="h-4 w-4" />,
    'chair': <Package className="h-4 w-4" />,
  };
  
  return iconMap[className] || <Package className="h-4 w-4" />;
};

const getObjectColor = (className: string) => {
  const colorMap: Record<string, string> = {
    'person': 'bg-accent/20 text-accent',
    'laptop': 'bg-primary/20 text-primary',
    'car': 'bg-warning/20 text-warning',
    'cup': 'bg-purple-100 text-purple-600',
    'cell phone': 'bg-blue-100 text-blue-600',
    'chair': 'bg-gray-100 text-gray-600',
  };
  
  return colorMap[className] || 'bg-gray-100 text-gray-600';
};

const formatTimeAgo = (timestamp: number) => {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
};

export function DetectedObjectsList({ detectedObjects, onClearDetections }: DetectedObjectsListProps) {
  // Get the most recent unique detections
  const recentDetections = detectedObjects
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 10);

  return (
    <Card className="shadow-sm border">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Detected Objects</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearDetections}
            className="text-primary hover:text-blue-600 font-medium"
            disabled={detectedObjects.length === 0}
          >
            Clear
          </Button>
        </div>

        {recentDetections.length === 0 ? (
          <div className="text-center py-8">
            <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No objects detected yet</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {recentDetections.map((detection) => (
              <div key={detection.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getObjectColor(detection.class)}`}>
                    {getObjectIcon(detection.class)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 capitalize">
                      {detection.class}
                    </p>
                    <p className="text-xs text-gray-500">
                      {Math.round(detection.confidence * 100)}% confidence
                    </p>
                  </div>
                </div>
                <div className="flex items-center text-xs text-gray-400">
                  <Clock className="h-3 w-3 mr-1" />
                  {formatTimeAgo(detection.timestamp)}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

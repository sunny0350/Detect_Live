import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { DetectionConfig } from '@/lib/tensorflow-detection';

interface DetectionSettingsProps {
  config: DetectionConfig;
  onConfigChange: (newConfig: Partial<DetectionConfig>) => void;
}

export function DetectionSettings({ config, onConfigChange }: DetectionSettingsProps) {
  const handleConfidenceChange = (value: number[]) => {
    onConfigChange({ confidenceThreshold: value[0] });
  };

  const handleMaxDetectionsChange = (value: number[]) => {
    onConfigChange({ maxDetections: value[0] });
  };

  const handleIouChange = (value: number[]) => {
    onConfigChange({ iouThreshold: value[0] / 100 });
  };

  return (
    <Card className="shadow-sm border">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detection Settings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          {/* Confidence Threshold */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Confidence Threshold
            </Label>
            <div className="flex items-center space-x-3">
              <Slider
                value={[config.confidenceThreshold]}
                onValueChange={handleConfidenceChange}
                max={100}
                min={0}
                step={1}
                className="flex-1"
              />
              <span className="text-sm font-medium text-gray-900 w-12">
                {config.confidenceThreshold}%
              </span>
            </div>
          </div>

          {/* IoU Threshold */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              IoU Threshold
            </Label>
            <div className="flex items-center space-x-3">
              <Slider
                value={[Math.round(config.iouThreshold * 100)]}
                onValueChange={handleIouChange}
                max={100}
                min={0}
                step={1}
                className="flex-1"
              />
              <span className="text-sm font-medium text-gray-900 w-12">
                {Math.round(config.iouThreshold * 100)}%
              </span>
            </div>
          </div>

          {/* Max Detections */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Max Detections
            </Label>
            <div className="flex items-center space-x-3">
              <Slider
                value={[config.maxDetections]}
                onValueChange={handleMaxDetectionsChange}
                max={50}
                min={1}
                step={1}
                className="flex-1"
              />
              <span className="text-sm font-medium text-gray-900 w-12">
                {config.maxDetections}
              </span>
            </div>
          </div>

          {/* Detection Classes */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Detection Classes
            </Label>
            <Select defaultValue="all">
              <SelectTrigger>
                <SelectValue placeholder="Select classes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Objects (80 classes)</SelectItem>
                <SelectItem value="people">People & Animals</SelectItem>
                <SelectItem value="vehicles">Vehicles</SelectItem>
                <SelectItem value="electronics">Electronics</SelectItem>
                <SelectItem value="furniture">Furniture</SelectItem>
                <SelectItem value="food">Food & Kitchen</SelectItem>
              </SelectContent>
            </Select>
          </div>

        </div>
      </CardContent>
    </Card>
  );
}

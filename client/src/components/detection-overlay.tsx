import React from 'react';
import { DetectedObject } from '@shared/schema';
import { cn } from '@/lib/utils';

interface DetectionOverlayProps {
  detectedObjects: DetectedObject[];
  containerWidth: number;
  containerHeight: number;
  imageWidth?: number;
  imageHeight?: number;
  className?: string;
}

export function DetectionOverlay({
  detectedObjects,
  containerWidth,
  containerHeight,
  imageWidth = containerWidth,
  imageHeight = containerHeight,
  className
}: DetectionOverlayProps) {
  // Calculate scale factors to map bounding boxes to container dimensions
  const scaleX = containerWidth / imageWidth;
  const scaleY = containerHeight / imageHeight;

  return (
    <div className={cn("absolute inset-0 pointer-events-none z-10", className)}>
      {detectedObjects.map((object) => {
        const {
          bbox: { x, y, width, height },
          class: objectClass,
          confidence
        } = object;

        // Scale bounding box coordinates to container size
        const scaledX = x * scaleX;
        const scaledY = y * scaleY;
        const scaledWidth = width * scaleX;
        const scaledHeight = height * scaleY;

        // Ensure bounding box stays within container bounds
        const boundedX = Math.max(0, Math.min(scaledX, containerWidth - scaledWidth));
        const boundedY = Math.max(0, Math.min(scaledY, containerHeight - scaledHeight));
        const boundedWidth = Math.min(scaledWidth, containerWidth - boundedX);
        const boundedHeight = Math.min(scaledHeight, containerHeight - boundedY);

        const confidencePercentage = Math.round(confidence * 100);
        const label = `${objectClass} ${confidencePercentage}%`;

        return (
          <div
            key={object.id}
            className="detection-overlay"
            style={{
              left: `${boundedX}px`,
              top: `${boundedY}px`,
              width: `${boundedWidth}px`,
              height: `${boundedHeight}px`,
            }}
          >
            <span className="confidence-badge">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default DetectionOverlay;

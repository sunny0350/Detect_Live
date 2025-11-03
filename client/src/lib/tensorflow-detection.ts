import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';

export interface DetectionConfig {
  confidenceThreshold: number;
  maxDetections: number;
  iouThreshold: number;
}

export interface Detection {
  class: string;
  confidence: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
}

export class TensorFlowDetector {
  private model: any = null;
  private isModelLoaded = false;
  private classNames: string[] = [];

  constructor() {
    this.initializeBackend();
  }

  private async initializeBackend() {
    await tf.ready();
    console.log('TensorFlow.js backend:', tf.getBackend());
  }

  async loadModel(): Promise<boolean> {
    try {
      console.log('Loading COCO-SSD model...');
      // Dynamically import the model to avoid bundling issues
      const cocoSsd = await import('@tensorflow-models/coco-ssd');
      this.model = await cocoSsd.load({
        base: 'mobilenet_v2'
      });
      
      // COCO dataset class names
      this.classNames = [
        'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck',
        'boat', 'traffic light', 'fire hydrant', 'stop sign', 'parking meter', 'bench',
        'bird', 'cat', 'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra',
        'giraffe', 'backpack', 'umbrella', 'handbag', 'tie', 'suitcase', 'frisbee',
        'skis', 'snowboard', 'sports ball', 'kite', 'baseball bat', 'baseball glove',
        'skateboard', 'surfboard', 'tennis racket', 'bottle', 'wine glass', 'cup',
        'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple', 'sandwich', 'orange',
        'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair', 'couch',
        'potted plant', 'bed', 'dining table', 'toilet', 'tv', 'laptop', 'mouse',
        'remote', 'keyboard', 'cell phone', 'microwave', 'oven', 'toaster', 'sink',
        'refrigerator', 'book', 'clock', 'vase', 'scissors', 'teddy bear', 'hair drier',
        'toothbrush'
      ];
      
      this.isModelLoaded = true;
      console.log('Model loaded successfully');
      return true;
    } catch (error) {
      console.error('Error loading model:', error);
      this.isModelLoaded = false;
      return false;
    }
  }

  async detect(
    imageElement: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    config: DetectionConfig
  ): Promise<Detection[]> {
    if (!this.isModelLoaded || !this.model) {
      throw new Error('Model not loaded');
    }

    try {
      const predictions = await this.model.detect(imageElement, config.maxDetections);
      
      return predictions
        .filter((prediction: any) => prediction.score >= config.confidenceThreshold / 100)
        .map((prediction: any) => ({
          class: prediction.class,
          confidence: prediction.score,
          bbox: prediction.bbox
        }));
    } catch (error) {
      console.error('Error during detection:', error);
      return [];
    }
  }

  isLoaded(): boolean {
    return this.isModelLoaded;
  }

  getClassNames(): string[] {
    return this.classNames;
  }

  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
      this.isModelLoaded = false;
    }
  }
}

export const detector = new TensorFlowDetector();

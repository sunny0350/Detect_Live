# Object Detection Application

## Overview

This is a real-time object detection web application built with a React frontend and Express backend. The application uses TensorFlow.js with the COCO-SSD model to perform real-time object detection on webcam feeds and uploaded images. It features a modern UI built with shadcn/ui components and includes performance monitoring, detection history, and configurable detection parameters.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: React hooks with TanStack Query for server state
- **Machine Learning**: TensorFlow.js with COCO-SSD model for object detection

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Storage**: In-memory storage implementation with interface for future database integration
- **API**: RESTful endpoints for detection result management

### Build System
- **Frontend**: Vite with React plugin for fast development and optimized builds
- **Backend**: esbuild for production bundling
- **Development**: tsx for TypeScript execution in development
- **Database Migrations**: Drizzle Kit for schema management

## Key Components

### Object Detection Engine
- **TensorFlow.js Integration**: Uses COCO-SSD model for real-time object detection
- **WebGL Backend**: Optimized for browser GPU acceleration
- **Detection Configuration**: Adjustable confidence thresholds, max detections, and IoU thresholds
- **Performance Monitoring**: Real-time FPS tracking, inference time measurement, and memory usage monitoring

### User Interface Components
- **WebcamDetection**: Camera feed management and real-time detection overlay
- **DetectionOverlay**: Bounding box rendering with confidence scores
- **DetectionSettings**: Configuration panel for detection parameters
- **PerformanceMetrics**: Real-time performance monitoring display
- **DetectedObjectsList**: History of detected objects with filtering

### API Endpoints
- `POST /api/detections`: Save detection results
- `GET /api/detections`: Retrieve detection history with optional limit
- `DELETE /api/detections`: Clear all detection results
- `GET /api/health`: Health check endpoint

## Data Flow

1. **Real-time Detection**: Camera feed → TensorFlow.js model → Detection results → UI overlay
2. **Detection Storage**: Detection results → API endpoint → Database/Memory storage
3. **History Retrieval**: UI request → API endpoint → Storage → Detection list display
4. **Performance Monitoring**: Continuous metrics collection → Real-time UI updates

### Database Schema
- **Users Table**: User authentication (prepared for future use)
- **Detection Results Table**: Stores object class, confidence, bounding box, timestamp, and optional image data

## External Dependencies

### Frontend Dependencies
- **TensorFlow.js**: Machine learning model execution in browser
- **Radix UI**: Accessible component primitives
- **TanStack Query**: Server state management
- **Wouter**: Lightweight routing
- **date-fns**: Date manipulation utilities

### Backend Dependencies
- **Drizzle ORM**: Type-safe database operations
- **Neon Database**: Serverless PostgreSQL provider
- **Zod**: Runtime type validation for API endpoints

### Development Dependencies
- **Vite**: Fast build tool and dev server
- **Replit Plugins**: Development environment integration
- **ESBuild**: Production bundling for backend

## Deployment Strategy

### Development Environment
- **Frontend**: Vite dev server with HMR (Hot Module Replacement)
- **Backend**: tsx with nodemon-like reloading
- **Database**: Drizzle migrations for schema updates
- **Environment**: Replit-optimized with custom plugins

### Production Build
- **Frontend**: Static files generated in `dist/public`
- **Backend**: Single bundled file in `dist/index.js`
- **Database**: PostgreSQL with connection pooling
- **Serving**: Express serves both API and static frontend files

### Architecture Decisions

**Monorepo Structure**: Single repository with shared TypeScript types between frontend and backend for better type safety and code reuse.

**In-Memory Storage**: Current implementation uses in-memory storage with a storage interface that allows easy migration to persistent database storage.

**Real-time Processing**: Client-side object detection reduces server load and provides immediate feedback, with optional result persistence for history tracking.

**Component-Based UI**: Modular component architecture with shadcn/ui for consistent, accessible, and maintainable user interface.

**Type Safety**: Full TypeScript coverage with shared schemas and Zod validation ensures data consistency across the application stack.

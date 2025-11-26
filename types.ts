export interface ImageData {
  base64: string; // The raw base64 string without the prefix for API
  url: string;    // The full data URL for display
  mimeType: string;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface VisionRequest {
  image: ImageData;
  prompt: string;
}
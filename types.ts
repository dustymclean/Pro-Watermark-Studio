
export enum WatermarkPattern {
  CENTER = 'CENTER',
  TILED = 'TILED',
  DIAGONAL = 'DIAGONAL',
  TOP_LEFT = 'TOP_LEFT',
  TOP_RIGHT = 'TOP_RIGHT',
  BOTTOM_LEFT = 'BOTTOM_LEFT',
  BOTTOM_RIGHT = 'BOTTOM_RIGHT'
}

export interface WatermarkSettings {
  opacity: number;
  scale: number;
  rotation: number;
  spacing: number;
  pattern: WatermarkPattern;
}

export interface ImageFile {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
}

export const DEFAULT_SETTINGS: WatermarkSettings = {
  opacity: 0.5,
  scale: 0.2,
  rotation: 0,
  spacing: 50,
  pattern: WatermarkPattern.CENTER
};

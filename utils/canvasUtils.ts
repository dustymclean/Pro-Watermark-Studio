
import { WatermarkPattern, WatermarkSettings } from '../types';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';

export const loadImage = (url: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
};

export const applyWatermark = async (
  mainImg: HTMLImageElement,
  watermarkImg: HTMLImageElement,
  settings: WatermarkSettings
): Promise<string> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = mainImg.width;
  canvas.height = mainImg.height;

  // Draw main image
  ctx.drawImage(mainImg, 0, 0);

  // Configure watermark
  ctx.globalAlpha = settings.opacity;
  const wmBaseWidth = mainImg.width * settings.scale;
  const wmHeight = (watermarkImg.height / watermarkImg.width) * wmBaseWidth;
  const wmWidth = wmBaseWidth;

  const drawAt = (x: number, y: number) => {
    ctx.save();
    ctx.translate(x + wmWidth / 2, y + wmHeight / 2);
    ctx.rotate((settings.rotation * Math.PI) / 180);
    ctx.drawImage(watermarkImg, -wmWidth / 2, -wmHeight / 2, wmWidth, wmHeight);
    ctx.restore();
  };

  const pad = settings.spacing;

  switch (settings.pattern) {
    case WatermarkPattern.CENTER:
      drawAt((canvas.width - wmWidth) / 2, (canvas.height - wmHeight) / 2);
      break;
    case WatermarkPattern.TOP_LEFT:
      drawAt(20, 20);
      break;
    case WatermarkPattern.TOP_RIGHT:
      drawAt(canvas.width - wmWidth - 20, 20);
      break;
    case WatermarkPattern.BOTTOM_LEFT:
      drawAt(20, canvas.height - wmHeight - 20);
      break;
    case WatermarkPattern.BOTTOM_RIGHT:
      drawAt(canvas.width - wmWidth - 20, canvas.height - wmHeight - 20);
      break;
    case WatermarkPattern.TILED:
    case WatermarkPattern.DIAGONAL:
      const stepX = wmWidth + pad;
      const stepY = wmHeight + pad;
      for (let y = -wmHeight; y < canvas.height + wmHeight; y += stepY) {
        for (let x = -wmWidth; x < canvas.width + wmWidth; x += stepX) {
          const offsetX = settings.pattern === WatermarkPattern.DIAGONAL ? (y / stepY) * (stepX / 2) : 0;
          drawAt(x + (offsetX % stepX), y);
        }
      }
      break;
  }

  return canvas.toDataURL('image/png');
};

export const downloadAsPDF = async (dataUrl: string, filename: string) => {
  const img = await loadImage(dataUrl);
  const pdf = new jsPDF({
    orientation: img.width > img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height]
  });
  pdf.addImage(dataUrl, 'PNG', 0, 0, img.width, img.height);
  pdf.save(`${filename.split('.')[0]}.pdf`);
};

export const createBatchZip = async (
  images: { name: string; url: string }[]
): Promise<Blob> => {
  const zip = new JSZip();
  for (const img of images) {
    const response = await fetch(img.url);
    const blob = await response.blob();
    zip.file(`watermarked_${img.name}`, blob);
  }
  return await zip.generateAsync({ type: 'blob' });
};

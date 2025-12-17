
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Upload, Image as ImageIcon, Settings, Download, Trash2, HelpCircle, 
  Layers, Sliders, ChevronLeft, ChevronRight, FileDown, FolderArchive,
  AlertCircle
} from 'lucide-react';
import { 
  WatermarkPattern, 
  WatermarkSettings, 
  ImageFile, 
  DEFAULT_SETTINGS 
} from './types';
import { 
  loadImage, 
  applyWatermark, 
  downloadAsPDF, 
  createBatchZip 
} from './utils/canvasUtils';
import HelpModal from './components/HelpModal';

const App: React.FC = () => {
  // State
  const [images, setImages] = useState<ImageFile[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [watermark, setWatermark] = useState<string | null>(null);
  const [settings, setSettings] = useState<WatermarkSettings>(() => {
    const saved = localStorage.getItem('watermark_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [batchProgress, setBatchProgress] = useState<number | null>(null);

  const watermarkRef = useRef<HTMLImageElement | null>(null);
  const mainImageRef = useRef<HTMLImageElement | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('watermark_settings', JSON.stringify(settings));
  }, [settings]);

  // Preview logic
  const updatePreview = useCallback(async () => {
    if (!images[currentIndex] || !watermark) {
      setPreviewUrl(null);
      return;
    }

    try {
      setIsProcessing(true);
      const mainImg = await loadImage(images[currentIndex].previewUrl);
      const wmImg = await loadImage(watermark);
      const result = await applyWatermark(mainImg, wmImg, settings);
      setPreviewUrl(result);
    } catch (error) {
      console.error("Preview generation failed", error);
    } finally {
      setIsProcessing(false);
    }
  }, [images, currentIndex, watermark, settings]);

  useEffect(() => {
    updatePreview();
  }, [updatePreview]);

  // Handlers
  const handleMainImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Fix: Explicitly cast Array.from result to File[] to prevent 'unknown' type errors during mapping
    const files = Array.from(e.target.files || []) as File[];
    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      name: file.name,
      previewUrl: URL.createObjectURL(file)
    }));
    setImages(prev => [...prev, ...newImages]);
  };

  const handleWatermarkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setWatermark(url);
    }
  };

  const handleBatchDownload = async () => {
    if (!watermark || images.length === 0) return;
    
    try {
      setBatchProgress(0);
      const wmImg = await loadImage(watermark);
      const processed: { name: string; url: string }[] = [];
      
      for (let i = 0; i < images.length; i++) {
        const mainImg = await loadImage(images[i].previewUrl);
        const result = await applyWatermark(mainImg, wmImg, settings);
        processed.push({ name: images[i].name, url: result });
        setBatchProgress(Math.round(((i + 1) / images.length) * 100));
      }

      const zipBlob = await createBatchZip(processed);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(zipBlob);
      link.download = `watermarked_batch_${new Date().getTime()}.zip`;
      link.click();
    } catch (error) {
      alert("Batch processing failed. Please check your image sizes.");
    } finally {
      setBatchProgress(null);
    }
  };

  const handleDeleteAll = () => {
    if (window.confirm("Delete all images and reset settings? This will clear local database records.")) {
      setImages([]);
      setWatermark(null);
      setSettings(DEFAULT_SETTINGS);
      localStorage.removeItem('watermark_settings');
      setCurrentIndex(0);
    }
  };

  const currentImage = images[currentIndex];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <Layers className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Pro Watermark Studio</h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowHelp(true)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
            title="Knowledge Base"
          >
            <HelpCircle className="w-6 h-6" />
          </button>
          <button 
            onClick={handleDeleteAll}
            className="p-2 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"
            title="Reset Everything"
          >
            <Trash2 className="w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar Left: Image Manager */}
        <div className="w-full lg:w-80 bg-white border-r border-slate-200 overflow-y-auto p-6 space-y-6">
          <section>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <ImageIcon className="w-4 h-4" /> Source Images ({images.length})
            </h3>
            <div className="space-y-3">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-xl hover:bg-slate-50 hover:border-indigo-400 transition-all cursor-pointer group">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 text-slate-300 group-hover:text-indigo-500 transition-colors mb-2" />
                  <p className="text-xs text-slate-400">Batch Upload Images</p>
                </div>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleMainImagesUpload} />
              </label>

              <div className="grid grid-cols-2 gap-2 mt-4">
                {images.map((img, idx) => (
                  <button 
                    key={img.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      idx === currentIndex ? 'border-indigo-600 scale-95 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.previewUrl} alt={img.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4" /> Watermark
            </h3>
            <label className={`flex flex-col items-center justify-center w-full min-h-[120px] border-2 border-dashed rounded-xl transition-all cursor-pointer group overflow-hidden ${
              watermark ? 'border-indigo-100 bg-indigo-50' : 'border-slate-200 hover:border-indigo-400'
            }`}>
              {watermark ? (
                <div className="relative w-full h-full p-4 flex items-center justify-center">
                  <img src={watermark} alt="Watermark preview" className="max-h-24 object-contain" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <p className="text-white text-xs font-medium">Change Graphic</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4">
                  <Upload className="w-6 h-6 text-slate-300 group-hover:text-indigo-500 mb-1" />
                  <p className="text-xs text-slate-400">Upload Watermark</p>
                </div>
              )}
              <input type="file" accept="image/png,image/jpeg" className="hidden" onChange={handleWatermarkUpload} />
            </label>
          </section>
        </div>

        {/* Center: Preview Canvas */}
        <div className="flex-1 bg-slate-100 p-8 flex flex-col items-center justify-center min-h-[500px] relative">
          {images.length > 0 ? (
            <div className="w-full max-w-4xl flex flex-col items-center gap-6">
              {/* Main Preview Container */}
              <div className="relative w-full aspect-video bg-white rounded-2xl shadow-2xl shadow-slate-300 overflow-hidden flex items-center justify-center border border-white/50 group">
                {previewUrl ? (
                  <img 
                    src={previewUrl} 
                    className={`max-w-full max-h-full object-contain transition-opacity duration-300 ${isProcessing ? 'opacity-30' : 'opacity-100'}`} 
                    alt="Current preview" 
                  />
                ) : (
                  <div className="flex flex-col items-center gap-4 text-slate-400">
                    <ImageIcon className="w-16 h-16 opacity-20" />
                    <p className="font-medium">Generating preview...</p>
                  </div>
                )}

                {isProcessing && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[2px]">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}

                {/* Navigation Overlays */}
                <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                    className="p-3 bg-white/90 hover:bg-white rounded-full shadow-lg pointer-events-auto disabled:opacity-0 transition-all"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button 
                    disabled={currentIndex === images.length - 1}
                    onClick={() => setCurrentIndex(prev => Math.min(images.length - 1, prev + 1))}
                    className="p-3 bg-white/90 hover:bg-white rounded-full shadow-lg pointer-events-auto disabled:opacity-0 transition-all"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Stats & Tools */}
              <div className="flex items-center gap-6 w-full justify-between">
                <div className="text-sm font-medium text-slate-500">
                  Image {currentIndex + 1} of {images.length} <span className="mx-2">•</span> {images[currentIndex].name}
                </div>
                <div className="flex gap-2">
                  <button 
                    disabled={!previewUrl || isProcessing}
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = previewUrl!;
                      link.download = `watermarked_${images[currentIndex].name}`;
                      link.click();
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-indigo-50 text-slate-700 font-semibold rounded-lg shadow-sm border border-slate-200 transition-all disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" /> Download PNG
                  </button>
                  <button 
                    disabled={!previewUrl || isProcessing}
                    onClick={() => downloadAsPDF(previewUrl!, images[currentIndex].name)}
                    className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-rose-50 text-slate-700 font-semibold rounded-lg shadow-sm border border-slate-200 transition-all disabled:opacity-50"
                  >
                    <FileDown className="w-4 h-4 text-rose-500" /> Save PDF
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center p-12 bg-white rounded-3xl shadow-xl border border-slate-200 max-w-sm">
              <div className="bg-slate-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Upload className="w-10 h-10 text-indigo-300" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Ready to start?</h2>
              <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                Upload your source photos and a logo/watermark graphic to begin. All processing stays local.
              </p>
              <button 
                onClick={() => document.querySelector<HTMLInputElement>('input[multiple]')?.click()}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all"
              >
                Upload Images
              </button>
            </div>
          )}

          {/* Progress Overlay */}
          {batchProgress !== null && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-6">
              <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                    <FolderArchive className="text-indigo-600 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Packaging ZIP...</h3>
                    <p className="text-sm text-slate-500">Applying settings to all {images.length} images</p>
                  </div>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-4">
                  <div 
                    className="bg-indigo-600 h-full transition-all duration-300 ease-out"
                    style={{ width: `${batchProgress}%` }}
                  />
                </div>
                <div className="text-right text-sm font-bold text-indigo-600">
                  {batchProgress}% Complete
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Right: Controls */}
        <div className="w-full lg:w-96 bg-white border-l border-slate-200 overflow-y-auto p-8 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4" /> Adjustment Panel
            </h3>
            {images.length > 1 && (
              <button 
                disabled={!watermark}
                onClick={handleBatchDownload}
                className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors disabled:opacity-50"
              >
                Batch ZIP ({images.length})
              </button>
            )}
          </div>

          {!watermark && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
              <p className="text-xs text-amber-700">Please upload a watermark graphic to enable adjustments.</p>
            </div>
          )}

          <div className={`space-y-8 ${!watermark ? 'opacity-40 pointer-events-none' : ''}`}>
            {/* Pattern Presets */}
            <section>
              <label className="block text-sm font-bold text-slate-700 mb-4">Layout Pattern</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(WatermarkPattern).map((p) => (
                  <button
                    key={p}
                    onClick={() => setSettings(s => ({ ...s, pattern: p }))}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border-2 transition-all ${
                      settings.pattern === p 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    {p.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </section>

            {/* Opacity Slider */}
            <section>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-bold text-slate-700">Opacity</label>
                <span className="text-xs font-mono text-slate-400">{Math.round(settings.opacity * 100)}%</span>
              </div>
              <input 
                type="range" min="0" max="1" step="0.01" 
                value={settings.opacity} 
                onChange={(e) => setSettings(s => ({ ...s, opacity: parseFloat(e.target.value) }))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </section>

            {/* Scale Slider */}
            <section>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-bold text-slate-700">Scale</label>
                <span className="text-xs font-mono text-slate-400">{Math.round(settings.scale * 100)}%</span>
              </div>
              <input 
                type="range" min="0.05" max="1" step="0.01" 
                value={settings.scale} 
                onChange={(e) => setSettings(s => ({ ...s, scale: parseFloat(e.target.value) }))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </section>

            {/* Rotation Slider */}
            <section>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-bold text-slate-700">Rotation</label>
                <span className="text-xs font-mono text-slate-400">{settings.rotation}°</span>
              </div>
              <input 
                type="range" min="0" max="360" step="1" 
                value={settings.rotation} 
                onChange={(e) => setSettings(s => ({ ...s, rotation: parseInt(e.target.value) }))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </section>

            {/* Spacing (Only for Tiled/Diagonal) */}
            {(settings.pattern === WatermarkPattern.TILED || settings.pattern === WatermarkPattern.DIAGONAL) && (
              <section className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-bold text-slate-700">Tiling Spacing</label>
                  <span className="text-xs font-mono text-slate-400">{settings.spacing}px</span>
                </div>
                <input 
                  type="range" min="0" max="500" step="5" 
                  value={settings.spacing} 
                  onChange={(e) => setSettings(s => ({ ...s, spacing: parseInt(e.target.value) }))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <p className="text-[10px] text-slate-400 mt-2 italic">Adjust density for repeated patterns.</p>
              </section>
            )}
          </div>
        </div>
      </main>

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
    </div>
  );
};

export default App;

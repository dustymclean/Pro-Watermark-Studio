
import React from 'react';
import { X, BookOpen, Layers, Zap, Database, Download } from 'lucide-react';

interface HelpModalProps {
  onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-800">Knowledge Base</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>
        
        <div className="p-8 overflow-y-auto space-y-8">
          <section>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-3">
              <Zap className="w-5 h-5 text-amber-500" /> Getting Started
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Upload one or more source images and a watermark graphic (transparent PNG works best). 
              The settings you apply will automatically propagate to all images in your current batch.
            </p>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-3">
              <Layers className="w-5 h-5 text-indigo-500" /> Patterns & Layouts
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
              <li className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <strong>Presets:</strong> Quickly snap the watermark to corners or the center.
              </li>
              <li className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <strong>Tiled:</strong> Repeats the watermark across the entire image. Adjust "Spacing" to change density.
              </li>
              <li className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <strong>Diagonal:</strong> A repeating pattern with an offset for more dynamic coverage.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-3">
              <Download className="w-5 h-5 text-emerald-500" /> Export Options
            </h3>
            <p className="text-slate-600 leading-relaxed">
              You can download individual images as high-quality PNGs or PDFs. For multiple images, 
              use <strong>"Download Batch (ZIP)"</strong> to process and bundle all files at once.
            </p>
          </section>

          <section>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-3">
              <Database className="w-5 h-5 text-rose-500" /> Data Privacy
            </h3>
            <p className="text-slate-600 leading-relaxed italic">
              All processing happens 100% locally in your browser. No images are uploaded to any server. 
              Your settings are saved to LocalStorage so you can resume later.
            </p>
          </section>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-lg shadow-indigo-200 transition-all"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;

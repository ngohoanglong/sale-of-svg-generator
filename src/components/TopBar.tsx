import React from 'react';
import { Download } from 'lucide-react';

interface TopBarProps {
  activeOverlay: 'none' | 'presets' | 'import' | 'saved';
  savedCount: number;
  onOpenPresets: () => void;
  onOpenImport: () => void;
  onOpenSaved: () => void;
  onReset: () => void;
  onDownloadSvg: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeOverlay,
  savedCount,
  onOpenPresets,
  onOpenImport,
  onOpenSaved,
  onReset,
  onDownloadSvg,
}) => {
  return (
    <header className="w-full bg-white border-b border-[#E2E2DC]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-base sm:text-lg font-bold tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] rounded"
        >
          Badge SVG Foundry
        </a>

        {/* Zone 2: Concise single-line text nav actions */}
        <nav
          aria-label="Workspace actions"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C5C56]"
        >
          <button
            type="button"
            onClick={onOpenPresets}
            aria-expanded={activeOverlay === 'presets'}
            className={`py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              activeOverlay === 'presets'
                ? 'text-[#141413] border-[#1D4ED8]'
                : 'border-transparent hover:text-[#141413] hover:border-[#D4D4CE]'
            }`}
          >
            Presets
          </button>
          <button
            type="button"
            onClick={onOpenImport}
            aria-expanded={activeOverlay === 'import'}
            className={`py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              activeOverlay === 'import'
                ? 'text-[#141413] border-[#1D4ED8]'
                : 'border-transparent hover:text-[#141413] hover:border-[#D4D4CE]'
            }`}
          >
            Import SVG
          </button>
          <button
            type="button"
            onClick={onOpenSaved}
            aria-expanded={activeOverlay === 'saved'}
            className={`py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              activeOverlay === 'saved'
                ? 'text-[#141413] border-[#1D4ED8]'
                : 'border-transparent hover:text-[#141413] hover:border-[#D4D4CE]'
            }`}
          >
            Saved ({savedCount})
          </button>
          <button
            type="button"
            onClick={onReset}
            className="py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 border-transparent hover:text-[#141413] hover:border-[#D4D4CE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Reset
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadSvg}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export SVG</span>
          </button>
        </div>
      </div>
    </header>
  );
};

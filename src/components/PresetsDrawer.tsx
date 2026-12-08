import React from 'react';
import { X } from 'lucide-react';
import type { BadgeConfig, BadgePreset } from '../types/badge';
import { BADGE_PRESETS } from '../data/presets';
import { generateSvgMarkup } from '../utils/badgeMath';

interface PresetsDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectPreset: (config: BadgeConfig) => void;
}

export const PresetsDrawer: React.FC<PresetsDrawerProps> = ({
  open,
  onClose,
  onSelectPreset,
}) => {
  if (!open) return null;

  return (
    <div
      role="region"
      aria-label="Badge presets gallery"
      className="bg-white border-b border-[#E2E2DC]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#141413]">
              Promotional Presets
            </h2>
            <p className="text-xs text-[#5C5C56]">
              Select a starting template to customize its text, circle geometry, and SVG markup.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close presets panel"
            className="p-1.5 text-[#5C5C56] hover:text-[#141413] rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {BADGE_PRESETS.map((preset: BadgePreset) => {
            const thumbSvg = generateSvgMarkup(preset.config, 'standalone', {
              formatted: false,
              forPreview: true,
            });

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onSelectPreset(preset.config);
                  onClose();
                }}
                className="group flex items-center gap-3 p-3 text-left bg-[#FAFAF8] hover:bg-white border border-[#E2E2DC] hover:border-[#1D4ED8] rounded-xl transition-colors"
              >
                <div
                  className="w-16 h-16 shrink-0 flex items-center justify-center text-[#141413]"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: thumbSvg }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#141413] group-hover:text-[#1D4ED8] truncate">
                    {preset.name}
                  </p>
                  <p className="text-[11px] text-[#5C5C56] line-clamp-2 mt-0.5">
                    {preset.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

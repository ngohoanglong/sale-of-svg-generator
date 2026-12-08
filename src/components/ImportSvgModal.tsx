import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { BadgeConfig } from '../types/badge';
import { USER_ORIGINAL_SVG, parseSvgToBadgeConfig } from '../utils/badgeMath';

interface ImportSvgModalProps {
  open: boolean;
  currentConfig: BadgeConfig;
  onClose: () => void;
  onImport: (nextConfig: BadgeConfig) => void;
}

export const ImportSvgModal: React.FC<ImportSvgModalProps> = ({
  open,
  currentConfig,
  onClose,
  onImport,
}) => {
  const [svgInput, setSvgInput] = useState(USER_ORIGINAL_SVG);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleParse = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseSvgToBadgeConfig(svgInput, currentConfig);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setErrorMsg(null);
    onImport(res.config);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-svg-title"
        className="w-full max-w-xl bg-white border border-[#E2E2DC] rounded-xl shadow-lg overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#E2E2DC] flex items-center justify-between">
          <div>
            <h2
              id="import-svg-title"
              className="font-display text-base font-bold text-[#141413]"
            >
              Import SVG Badge Markup
            </h2>
            <p className="text-xs text-[#5C5C56] mt-0.5">
              Paste a circular badge SVG with &lt;circle&gt; and &lt;text&gt; elements to load it into the builder.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="p-1.5 text-[#5C5C56] hover:text-[#141413] rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleParse} className="p-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="svg-source-textarea"
                className="text-xs font-medium text-[#141413]"
              >
                SVG Source Code
              </label>
              <button
                type="button"
                onClick={() => {
                  setSvgInput(USER_ORIGINAL_SVG);
                  setErrorMsg(null);
                }}
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                Load Default 50% Off SVG
              </button>
            </div>
            <textarea
              id="svg-source-textarea"
              rows={7}
              value={svgInput}
              onChange={(e) => {
                setSvgInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="<svg viewBox='0 0 200 200'>...</svg>"
              className="w-full p-3 text-xs font-code text-[#141413] bg-[#FAFAF8] border border-[#E2E2DC] rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
            />
            {errorMsg && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#DC2626]">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#ECECE7]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#5C5C56] hover:text-[#141413] bg-white border border-[#E2E2DC] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg"
            >
              Load SVG into Builder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

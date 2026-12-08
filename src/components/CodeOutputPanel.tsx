import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Copy } from 'lucide-react';
import type { BadgeConfig, SvgFormatTab, SvgOutputMode } from '../types/badge';
import { generateSvgMarkup } from '../utils/badgeMath';

interface CodeOutputPanelProps {
  config: BadgeConfig;
  svgMode: SvgOutputMode;
  formatTab: SvgFormatTab;
  onSvgModeChange: (mode: SvgOutputMode) => void;
  onFormatTabChange: (tab: SvgFormatTab) => void;
  onSavePreset: () => void;
}

export const CodeOutputPanel: React.FC<CodeOutputPanelProps> = ({
  config,
  svgMode,
  formatTab,
  onSvgModeChange,
  onFormatTabChange,
  onSavePreset,
}) => {
  const [copied, setCopied] = useState(false);

  const svgCode = useMemo(
    () =>
      generateSvgMarkup(config, svgMode, {
        formatted: formatTab === 'formatted',
      }),
    [config, svgMode, formatTab]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(svgCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const area = document.createElement('textarea');
      area.value = svgCode;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section
      aria-label="Generated SVG markup"
      className="bg-white border border-[#E2E2DC] rounded-xl flex flex-col overflow-hidden min-h-0"
    >
      {/* Output Strategy Header */}
      <div className="p-3 border-b border-[#E2E2DC] bg-[#FAFAF8] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-[#141413]">
            SVG Markup Output
          </h2>
          <button
            type="button"
            onClick={onSavePreset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#141413] bg-white border border-[#E2E2DC] hover:border-[#C8C8C0] rounded-md transition-colors whitespace-nowrap"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#5C5C56]" aria-hidden="true" />
            <span>Save Badge</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="SVG output variant"
          className="grid grid-cols-2 gap-1 p-1 bg-[#ECECE7] rounded-lg"
        >
          {(
            [
              { id: 'standalone', label: 'Standalone SVG' },
              { id: 'template', label: 'Data-Fit Template' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSvgModeChange(m.id)}
              className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                svgMode === m.id
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#5C5C56] hover:text-[#141413]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Format Tabs + Copy */}
      <div className="px-3 py-2 border-b border-[#E2E2DC] flex items-center justify-between gap-2 bg-white">
        <div role="tablist" aria-label="SVG formatting" className="flex items-center gap-1">
          {(
            [
              { id: 'formatted', label: 'Formatted' },
              { id: 'minified', label: 'Minified' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={formatTab === t.id}
              onClick={() => onFormatTabChange(t.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                formatTab === t.id
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                  : 'text-[#5C5C56] hover:text-[#141413]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-white bg-[#141413] hover:bg-[#2C2C29] rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy SVG</span>
            </>
          )}
        </button>
      </div>

      {/* Code Block */}
      <div className="relative flex-1 min-h-0 bg-[#14161A] text-[#E6E8EC] overflow-auto max-h-[420px] lg:max-h-none">
        <pre
          data-testid="generated-svg-output"
          className={`p-4 text-[12px] leading-relaxed font-code ${
            formatTab === 'minified' ? 'whitespace-pre-wrap break-all' : 'whitespace-pre overflow-x-auto'
          }`}
        >
          <code>{svgCode}</code>
        </pre>
      </div>

      {/* Summary Footer */}
      <div className="px-3.5 py-2.5 border-t border-[#E2E2DC] bg-[#FAFAF8] text-xs text-[#5C5C56]">
        {svgMode === 'standalone' &&
          'Self-contained SVG with inline font-family, weight, and uppercase styles — opens directly in browsers or design tools.'}
        {svgMode === 'template' &&
          'Preserves font-button / font-heading classes and data-fit, data-base, data-ls, data-maxw attributes.'}
      </div>
    </section>
  );
};

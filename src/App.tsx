import { useEffect, useState } from 'react';
import type {
  BackdropMode,
  BadgeConfig,
  InspectorTab,
  SavedBadge,
  SvgFormatTab,
  SvgOutputMode,
} from './types/badge';
import {
  DEFAULT_BADGE_CONFIG,
  generateSvgMarkup,
  normalizeBadgeConfig,
  sanitizeSlug,
} from './utils/badgeMath';
import { TopBar } from './components/TopBar';
import { PresetsDrawer } from './components/PresetsDrawer';
import { ControlsPanel } from './components/ControlsPanel';
import { PreviewStage } from './components/PreviewStage';
import { CodeOutputPanel } from './components/CodeOutputPanel';
import { ImportSvgModal } from './components/ImportSvgModal';
import { SavedBadgesDrawer } from './components/SavedBadgesDrawer';

const STORAGE_KEY = 'badge-svg-foundry:saved-v1';

function loadSavedFromStorage(): SavedBadge[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      config: normalizeBadgeConfig(item?.config),
    }));
  } catch {
    return [];
  }
}

export default function App() {
  const [config, setConfig] = useState<BadgeConfig>(DEFAULT_BADGE_CONFIG);
  const [selectedLineId, setSelectedLineId] = useState<string | null>(
    DEFAULT_BADGE_CONFIG.lines[0]?.id ?? null
  );
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('content');
  const [svgMode, setSvgMode] = useState<SvgOutputMode>('standalone');
  const [formatTab, setFormatTab] = useState<SvgFormatTab>('formatted');
  const [backdrop, setBackdrop] = useState<BackdropMode>('studio-light');

  const [presetsOpen, setPresetsOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [savedBadges, setSavedBadges] = useState<SavedBadge[]>(() =>
    loadSavedFromStorage()
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedBadges));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [savedBadges]);

  const handleSaveBadge = (name: string) => {
    const nextItem: SavedBadge = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      updatedAt: new Date().toISOString(),
      config,
    };
    setSavedBadges((prev) => [nextItem, ...prev]);
  };

  const handleDeleteBadge = (id: string) => {
    setSavedBadges((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDownloadSvg = () => {
    const slug = sanitizeSlug(config.className);
    const svgContent = generateSvgMarkup(config, svgMode, {
      formatted: formatTab === 'formatted',
    });

    const blob = new Blob([svgContent], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeOverlay = importOpen
    ? 'import'
    : savedOpen
      ? 'saved'
      : presetsOpen
        ? 'presets'
        : 'none';

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F6F3] text-[#141413]">
      <TopBar
        activeOverlay={activeOverlay}
        savedCount={savedBadges.length}
        onOpenPresets={() => setPresetsOpen((v) => !v)}
        onOpenImport={() => setImportOpen(true)}
        onOpenSaved={() => setSavedOpen(true)}
        onReset={() => {
          setConfig(DEFAULT_BADGE_CONFIG);
          setSelectedLineId(DEFAULT_BADGE_CONFIG.lines[0]?.id ?? null);
        }}
        onDownloadSvg={handleDownloadSvg}
      />

      <PresetsDrawer
        open={presetsOpen}
        onClose={() => setPresetsOpen(false)}
        onSelectPreset={(presetConfig) => {
          setConfig(presetConfig);
          setSelectedLineId(presetConfig.lines[0]?.id ?? null);
        }}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col gap-4">
        {/* Clean Editorial Intro Strip */}
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#141413]">
              Circular Promo SVG Builder
            </h1>
            <p className="text-sm text-[#5C5C56] mt-0.5">
              Add lines, drag them anywhere inside the ring, and export pure standalone SVG.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#5C5C56]">
            <span>200×200 viewBox</span>
            <span aria-hidden="true">·</span>
            <span>Pure SVG output</span>
          </div>
        </div>

        {/* Mobile Workspace Action Row */}
        <div className="grid grid-cols-4 gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setPresetsOpen((v) => !v)}
            className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              presetsOpen
                ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                : 'bg-white border-[#E2E2DC] text-[#141413]'
            }`}
          >
            Presets
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="py-2 px-2 text-xs font-semibold rounded-lg border bg-white border-[#E2E2DC] text-[#141413] whitespace-nowrap"
          >
            Import SVG
          </button>
          <button
            type="button"
            onClick={() => setSavedOpen(true)}
            className="py-2 px-2 text-xs font-semibold rounded-lg border bg-white border-[#E2E2DC] text-[#141413] tabular-nums whitespace-nowrap"
          >
            Saved ({savedBadges.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setConfig(DEFAULT_BADGE_CONFIG);
              setSelectedLineId(DEFAULT_BADGE_CONFIG.lines[0]?.id ?? null);
            }}
            className="py-2 px-2 text-xs font-semibold rounded-lg border bg-white border-[#E2E2DC] text-[#5C5C56] whitespace-nowrap"
          >
            Reset
          </button>
        </div>

        {/* 3-Column Studio Workbench */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)_420px] gap-4 items-stretch lg:h-[calc(100vh-152px)] lg:min-h-[560px] lg:max-h-[740px]">
          <ControlsPanel
            config={config}
            activeTab={inspectorTab}
            selectedLineId={selectedLineId}
            onSelectLine={setSelectedLineId}
            onTabChange={setInspectorTab}
            onChange={setConfig}
          />

          <PreviewStage
            config={config}
            backdrop={backdrop}
            selectedLineId={selectedLineId}
            onSelectLine={setSelectedLineId}
            onChange={setConfig}
            onBackdropChange={setBackdrop}
          />

          <CodeOutputPanel
            config={config}
            svgMode={svgMode}
            formatTab={formatTab}
            onSvgModeChange={setSvgMode}
            onFormatTabChange={setFormatTab}
            onSavePreset={() => setSavedOpen(true)}
          />
        </div>
      </main>

      <ImportSvgModal
        open={importOpen}
        currentConfig={config}
        onClose={() => setImportOpen(false)}
        onImport={(nextConfig) => {
          setConfig(nextConfig);
          setSelectedLineId(nextConfig.lines[0]?.id ?? null);
        }}
      />

      <SavedBadgesDrawer
        open={savedOpen}
        savedBadges={savedBadges}
        currentConfig={config}
        onClose={() => setSavedOpen(false)}
        onSaveNew={handleSaveBadge}
        onLoadBadge={(loaded) => {
          const normalized = normalizeBadgeConfig(loaded);
          setConfig(normalized);
          setSelectedLineId(normalized.lines[0]?.id ?? null);
        }}
        onDeleteBadge={handleDeleteBadge}
      />
    </div>
  );
}

import React, { useState } from 'react';
import {
  AlignCenterHorizontal,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  BadgeConfig,
  BadgeLineConfig,
  BorderStyleOption,
  InspectorTab,
  LineVariant,
} from '../types/badge';
import {
  FONT_OPTIONS,
  clampCoord,
  computeFittedLineMetrics,
  createNewLine,
  reorderLinesAndPositions,
  sanitizeSlug,
} from '../utils/badgeMath';

interface ControlsPanelProps {
  config: BadgeConfig;
  activeTab: InspectorTab;
  selectedLineId: string | null;
  onSelectLine: (id: string | null) => void;
  onTabChange: (tab: InspectorTab) => void;
  onChange: (next: BadgeConfig) => void;
}

const SWATCH_COLORS = [
  { label: 'Charcoal Ink', hex: '#141413' },
  { label: 'Cobalt Blue', hex: '#1D4ED8' },
  { label: 'Crimson Red', hex: '#B91C1C' },
  { label: 'Forest Green', hex: '#15803D' },
  { label: 'Amber Gold', hex: '#B45309' },
  { label: 'Pure White', hex: '#FFFFFF' },
];

const BG_SWATCHES = [
  { label: 'None (transparent)', hex: 'transparent' },
  { label: 'Paper White', hex: '#FFFFFF' },
  { label: 'Warm Cream', hex: '#FEF3C7' },
  { label: 'Soft Rose', hex: '#FEF2F2' },
  { label: 'Deep Slate', hex: '#0F172A' },
];

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  config,
  activeTab,
  selectedLineId,
  onSelectLine,
  onTabChange,
  onChange,
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  const updateLine = (id: string, patch: Partial<BadgeLineConfig>) => {
    onChange({
      ...config,
      lines: config.lines.map((line) =>
        line.id === id ? { ...line, ...patch } : line
      ),
    });
  };

  const handleAddLine = () => {
    const newLine = createNewLine(config.lines, config.ringInset);
    onChange({
      ...config,
      lines: [...config.lines, newLine],
    });
    onSelectLine(newLine.id);
  };

  const handleDeleteLine = (id: string) => {
    if (config.lines.length <= 1) return;
    const nextLines = config.lines.filter((l) => l.id !== id);
    onChange({
      ...config,
      lines: nextLines,
    });
    if (selectedLineId === id) {
      onSelectLine(nextLines[0]?.id ?? null);
    }
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    onChange({
      ...config,
      lines: reorderLinesAndPositions(config.lines, fromIndex, toIndex),
    });
  };

  return (
    <aside
      aria-label="Badge customization controls"
      className="bg-white border border-[#E2E2DC] rounded-xl flex flex-col overflow-hidden min-h-0"
    >
      {/* Segmented Inspector Tabs */}
      <div className="p-3 border-b border-[#E2E2DC] bg-[#FAFAF8]">
        <div
          role="tablist"
          aria-label="Inspector sections"
          className="grid grid-cols-3 gap-1 p-1 bg-[#ECECE7] rounded-lg"
        >
          {(
            [
              { id: 'content', label: 'Content' },
              { id: 'typography', label: 'Type' },
              { id: 'ring', label: 'Circle & Ink' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`px-2.5 py-2 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] ${
                activeTab === tab.id
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#5C5C56] hover:text-[#141413]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-4 overflow-y-auto flex-1">
        {activeTab === 'content' && (
          <div className="space-y-3">
            {/* Add Line Header */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#ECECE7]">
              <span className="text-xs font-semibold text-[#5C5C56] tabular-nums">
                {config.lines.length} {config.lines.length === 1 ? 'line' : 'lines'} · Drag to reorder
              </span>
              <button
                type="button"
                onClick={handleAddLine}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Line</span>
              </button>
            </div>

            <div className="divide-y divide-[#ECECE7]">
              {config.lines.map((line, index) => {
                const fitted = computeFittedLineMetrics(line);
                const isSelected = selectedLineId === line.id;
                const isDropTarget =
                  dropTargetIndex === index &&
                  draggedIndex !== null &&
                  draggedIndex !== index;

                return (
                  <section
                    key={line.id}
                    draggable
                    onDragStart={(e) => {
                      setDraggedIndex(index);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', line.id);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dropTargetIndex !== index) {
                        setDropTargetIndex(index);
                      }
                    }}
                    onDragLeave={() => {
                      if (dropTargetIndex === index) {
                        setDropTargetIndex(null);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggedIndex !== null) {
                        handleReorder(draggedIndex, index);
                      }
                      setDraggedIndex(null);
                      setDropTargetIndex(null);
                    }}
                    onDragEnd={() => {
                      setDraggedIndex(null);
                      setDropTargetIndex(null);
                    }}
                    onFocus={() => onSelectLine(line.id)}
                    className={`py-3.5 first:pt-2 transition-colors rounded-lg ${
                      isDropTarget ? 'bg-[#EFF6FF] ring-1 ring-[#1D4ED8] px-2 -mx-2' : ''
                    } ${isSelected && !isDropTarget ? 'bg-[#FAFAF8] px-2 -mx-2' : ''}`}
                  >
                    {/* Line Header Row */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="cursor-grab active:cursor-grabbing text-[#8A8A82] hover:text-[#141413] p-0.5"
                          title="Drag to reorder line"
                        >
                          <GripVertical className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <label
                          htmlFor={`line-${line.id}-text`}
                          className="text-sm font-semibold text-[#141413] truncate"
                        >
                          Line {index + 1}
                        </label>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleReorder(index, index - 1)}
                          disabled={index === 0}
                          aria-label={`Move Line ${index + 1} up`}
                          className="p-1 text-[#5C5C56] hover:text-[#141413] disabled:opacity-30 rounded"
                        >
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReorder(index, index + 1)}
                          disabled={index === config.lines.length - 1}
                          aria-label={`Move Line ${index + 1} down`}
                          className="p-1 text-[#5C5C56] hover:text-[#141413] disabled:opacity-30 rounded"
                        >
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <label className="inline-flex items-center gap-1.5 text-xs text-[#5C5C56] cursor-pointer select-none mx-1">
                          <input
                            type="checkbox"
                            checked={line.enabled}
                            onChange={(e) =>
                              updateLine(line.id, { enabled: e.target.checked })
                            }
                            className="w-3.5 h-3.5 accent-[#1D4ED8] rounded"
                            aria-label={`Show Line ${index + 1}`}
                          />
                          <span>Show</span>
                        </label>

                        {config.lines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteLine(line.id)}
                            aria-label={`Delete Line ${index + 1}`}
                            className="p-1 text-[#5C5C56] hover:text-[#DC2626] rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {line.enabled && (
                      <div className="space-y-2.5">
                        <input
                          id={`line-${line.id}-text`}
                          type="text"
                          value={line.text}
                          onChange={(e) =>
                            updateLine(line.id, { text: e.target.value })
                          }
                          placeholder="Enter badge text"
                          className="w-full px-3 py-2 text-sm text-[#141413] bg-white border border-[#E2E2DC] rounded-lg focus:outline-none focus:border-[#1D4ED8] transition-colors"
                        />

                        <div>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <label
                              htmlFor={`line-${line.id}-size`}
                              className="text-[#5C5C56]"
                            >
                              Base Size
                            </label>
                            <span className="font-code tabular-nums text-[#141413]">
                              {fitted.wasScaled ? (
                                <>
                                  <span className="line-through text-[#8A8A82] mr-1.5">
                                    {line.fontSize}px
                                  </span>
                                  <span className="text-[#1D4ED8] font-semibold">
                                    {fitted.fontSize}px (fit)
                                  </span>
                                </>
                              ) : (
                                `${line.fontSize}px`
                              )}
                            </span>
                          </div>
                          <input
                            id={`line-${line.id}-size`}
                            type="range"
                            min={12}
                            max={104}
                            step={1}
                            value={line.fontSize}
                            onChange={(e) =>
                              updateLine(line.id, {
                                fontSize: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#1D4ED8] h-1.5 cursor-pointer"
                          />
                        </div>

                        {/* X / Y Coordinates & Center Snap */}
                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          <div className="flex items-center justify-between gap-1.5 bg-white border border-[#E2E2DC] rounded-md px-2 py-1">
                            <label
                              htmlFor={`line-${line.id}-x`}
                              className="text-[11px] font-medium text-[#5C5C56]"
                            >
                              X
                            </label>
                            <div className="flex items-center gap-1">
                              <input
                                id={`line-${line.id}-x`}
                                type="number"
                                min={12}
                                max={188}
                                step={1}
                                value={line.x}
                                onChange={(e) =>
                                  updateLine(line.id, {
                                    x: clampCoord(Number(e.target.value) || 100, 12, 188),
                                  })
                                }
                                className="w-14 text-xs font-code tabular-nums text-right text-[#141413] focus:outline-none"
                              />
                              {line.x !== 100 && (
                                <button
                                  type="button"
                                  onClick={() => updateLine(line.id, { x: 100 })}
                                  aria-label={`Center Line ${index + 1} horizontally`}
                                  title="Center X (100)"
                                  className="p-0.5 text-[#1D4ED8] hover:bg-[#EFF6FF] rounded"
                                >
                                  <AlignCenterHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-1.5 bg-white border border-[#E2E2DC] rounded-md px-2 py-1">
                            <label
                              htmlFor={`line-${line.id}-y`}
                              className="text-[11px] font-medium text-[#5C5C56]"
                            >
                              Y
                            </label>
                            <input
                              id={`line-${line.id}-y`}
                              type="number"
                              min={20}
                              max={190}
                              step={1}
                              value={line.y}
                              onChange={(e) =>
                                updateLine(line.id, {
                                  y: clampCoord(Number(e.target.value) || 100, 20, 190),
                                })
                              }
                              className="w-14 text-xs font-code tabular-nums text-right text-[#141413] focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Auto-fit & Max Width */}
                        <div className="flex items-center justify-between gap-3 pt-0.5">
                          <label className="inline-flex items-center gap-2 text-xs text-[#5C5C56] cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={line.autoFit}
                              onChange={(e) =>
                                updateLine(line.id, { autoFit: e.target.checked })
                              }
                              className="w-3.5 h-3.5 accent-[#1D4ED8] rounded"
                            />
                            <span>Auto-fit (data-fit)</span>
                          </label>

                          {line.autoFit && (
                            <div className="flex items-center gap-1.5">
                              <label
                                htmlFor={`line-${line.id}-maxw`}
                                className="text-xs text-[#5C5C56]"
                              >
                                Max W
                              </label>
                              <input
                                id={`line-${line.id}-maxw`}
                                type="number"
                                min={40}
                                max={190}
                                value={line.maxWidth}
                                onChange={(e) =>
                                  updateLine(line.id, {
                                    maxWidth: clampCoord(
                                      Number(e.target.value) || 120,
                                      40,
                                      190
                                    ),
                                  })
                                }
                                className="w-16 px-2 py-1 text-xs font-code tabular-nums text-right bg-white border border-[#E2E2DC] rounded focus:outline-none focus:border-[#1D4ED8]"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'typography' && (
          <div className="divide-y divide-[#ECECE7]">
            {config.lines.map((line, index) => (
              <section
                key={line.id}
                className="py-4 first:pt-1 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#141413] truncate">
                    Line {index + 1}: {line.text || '(empty)'}
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#5C5C56] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={line.uppercase}
                      onChange={(e) =>
                        updateLine(line.id, { uppercase: e.target.checked })
                      }
                      className="w-3.5 h-3.5 accent-[#1D4ED8] rounded"
                    />
                    <span>Uppercase</span>
                  </label>
                </div>

                {!line.enabled ? (
                  <p className="text-xs text-[#767670]">
                    Hidden in Content tab.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label
                          htmlFor={`type-${line.id}-font`}
                          className="block text-xs text-[#5C5C56] mb-1"
                        >
                          Font Family
                        </label>
                        <select
                          id={`type-${line.id}-font`}
                          value={line.fontFamily}
                          onChange={(e) =>
                            updateLine(line.id, { fontFamily: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 text-xs text-[#141413] bg-[#FAFAF8] border border-[#E2E2DC] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                        >
                          {FONT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor={`type-${line.id}-weight`}
                          className="block text-xs text-[#5C5C56] mb-1"
                        >
                          Weight
                        </label>
                        <select
                          id={`type-${line.id}-weight`}
                          value={line.fontWeight}
                          onChange={(e) =>
                            updateLine(line.id, {
                              fontWeight: Number(e.target.value),
                            })
                          }
                          className="w-full px-2 py-1.5 text-xs font-code tabular-nums text-[#141413] bg-[#FAFAF8] border border-[#E2E2DC] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                        >
                          <option value={500}>500</option>
                          <option value={600}>600</option>
                          <option value={700}>700</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label
                            htmlFor={`type-${line.id}-ls`}
                            className="text-[#5C5C56]"
                          >
                            letter-spacing
                          </label>
                          <span className="font-code tabular-nums text-[#141413]">
                            {line.letterSpacing}
                          </span>
                        </div>
                        <input
                          id={`type-${line.id}-ls`}
                          type="range"
                          min={-4}
                          max={10}
                          step={0.5}
                          value={line.letterSpacing}
                          onChange={(e) =>
                            updateLine(line.id, {
                              letterSpacing: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[#1D4ED8] h-1.5 cursor-pointer"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`type-${line.id}-variant`}
                          className="block text-xs text-[#5C5C56] mb-1"
                        >
                          Template Class
                        </label>
                        <select
                          id={`type-${line.id}-variant`}
                          value={line.variant}
                          onChange={(e) =>
                            updateLine(line.id, {
                              variant: e.target.value as LineVariant,
                            })
                          }
                          className="w-full px-2 py-1 text-xs font-code text-[#141413] bg-[#FAFAF8] border border-[#E2E2DC] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
                        >
                          <option value="button">font-button</option>
                          <option value="heading">font-heading</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}
              </section>
            ))}
          </div>
        )}

        {activeTab === 'ring' && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="badge-file-slug"
                className="block text-xs font-medium text-[#5C5C56] mb-1"
              >
                Export Filename
              </label>
              <input
                id="badge-file-slug"
                type="text"
                value={config.className}
                onChange={(e) =>
                  onChange({ ...config, className: e.target.value })
                }
                onBlur={(e) =>
                  onChange({
                    ...config,
                    className: sanitizeSlug(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-xs font-code text-[#141413] bg-[#FAFAF8] border border-[#E2E2DC] rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="badge-size" className="text-[#5C5C56]">
                  SVG Width / Height
                </label>
                <span className="font-code tabular-nums text-[#141413]">
                  {config.size}px
                </span>
              </div>
              <input
                id="badge-size"
                type="range"
                min={96}
                max={320}
                step={4}
                value={config.size}
                onChange={(e) =>
                  onChange({ ...config, size: Number(e.target.value) })
                }
                className="w-full accent-[#1D4ED8] h-1.5 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="badge-stroke" className="text-[#5C5C56]">
                  stroke-width
                </label>
                <span className="font-code tabular-nums text-[#141413]">
                  {config.strokeWidth}
                </span>
              </div>
              <input
                id="badge-stroke"
                type="range"
                min={1}
                max={14}
                step={0.5}
                value={config.strokeWidth}
                onChange={(e) =>
                  onChange({ ...config, strokeWidth: Number(e.target.value) })
                }
                className="w-full accent-[#1D4ED8] h-1.5 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="badge-radius" className="text-[#5C5C56]">
                  Circle Radius (r)
                </label>
                <span className="font-code tabular-nums text-[#141413]">
                  r={100 - config.ringInset}
                </span>
              </div>
              <input
                id="badge-radius"
                type="range"
                min={84}
                max={99}
                step={0.5}
                value={100 - config.ringInset}
                onChange={(e) =>
                  onChange({ ...config, ringInset: 100 - Number(e.target.value) })
                }
                className="w-full accent-[#1D4ED8] h-1.5 cursor-pointer"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#5C5C56] mb-1.5">
                Stroke Style
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['solid', 'dashed', 'dotted'] as BorderStyleOption[]).map(
                  (style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => onChange({ ...config, borderStyle: style })}
                      className={`py-1.5 text-xs font-medium capitalize rounded-md border transition-colors ${
                        config.borderStyle === style
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'border-[#E2E2DC] bg-white text-[#5C5C56] hover:text-[#141413]'
                      }`}
                    >
                      {style}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[#ECECE7]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#5C5C56]">
                  Stroke &amp; Text Fill
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs text-[#5C5C56] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.useCurrentColor}
                    onChange={(e) =>
                      onChange({
                        ...config,
                        useCurrentColor: e.target.checked,
                      })
                    }
                    className="w-3.5 h-3.5 accent-[#1D4ED8] rounded"
                  />
                  <span className="font-code">currentColor</span>
                </label>
              </div>

              {!config.useCurrentColor && (
                <div className="flex items-center gap-2">
                  {SWATCH_COLORS.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      aria-label={`Set ink color ${swatch.label}`}
                      onClick={() =>
                        onChange({ ...config, color: swatch.hex })
                      }
                      className={`w-7 h-7 rounded-full border transition-transform ${
                        config.color.toUpperCase() === swatch.hex
                          ? 'ring-2 ring-offset-2 ring-[#1D4ED8] scale-105'
                          : 'border-[#D4D4CE]'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom stroke and text color"
                    value={config.color}
                    onChange={(e) =>
                      onChange({ ...config, color: e.target.value })
                    }
                    className="w-8 h-7 p-0 border border-[#E2E2DC] rounded cursor-pointer bg-transparent"
                  />
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#ECECE7]">
              <span className="block text-xs font-medium text-[#5C5C56] mb-2">
                Circle Fill
              </span>
              <div className="flex items-center gap-2">
                {BG_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={`Set circle fill ${swatch.label}`}
                    onClick={() =>
                      onChange({ ...config, backgroundColor: swatch.hex })
                    }
                    className={`w-7 h-7 rounded-full border transition-transform ${
                      config.backgroundColor.toLowerCase() ===
                      swatch.hex.toLowerCase()
                        ? 'ring-2 ring-offset-2 ring-[#1D4ED8] scale-105'
                        : 'border-[#D4D4CE]'
                    } ${swatch.hex === 'transparent' ? 'preview-checkerboard' : ''}`}
                    style={
                      swatch.hex === 'transparent'
                        ? undefined
                        : { backgroundColor: swatch.hex }
                    }
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom circle fill"
                  value={
                    config.backgroundColor === 'transparent'
                      ? '#ffffff'
                      : config.backgroundColor
                  }
                  onChange={(e) =>
                    onChange({ ...config, backgroundColor: e.target.value })
                  }
                  className="w-8 h-7 p-0 border border-[#E2E2DC] rounded cursor-pointer bg-transparent"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

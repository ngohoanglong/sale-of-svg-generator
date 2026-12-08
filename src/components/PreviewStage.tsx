import React, { useEffect, useRef, useState } from 'react';
import type { BackdropMode, BadgeConfig } from '../types/badge';
import {
  computeFittedLineMetrics,
  generateBadgeAriaLabel,
  moveLinePosition,
  roundCoord,
  snapToCenterX,
} from '../utils/badgeMath';

interface PreviewStageProps {
  config: BadgeConfig;
  backdrop: BackdropMode;
  selectedLineId: string | null;
  onSelectLine: (id: string | null) => void;
  onChange: (next: BadgeConfig) => void;
  onBackdropChange: (mode: BackdropMode) => void;
}

interface DragState {
  lineId: string;
  startClientX: number;
  startClientY: number;
  startLineX: number;
  startLineY: number;
  snappedX: boolean;
}

export const PreviewStage: React.FC<PreviewStageProps> = ({
  config,
  backdrop,
  selectedLineId,
  onSelectLine,
  onChange,
  onBackdropChange,
}) => {
  const [previewWidth, setPreviewWidth] = useState<number>(200);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Keep latest config & callbacks in refs so window drag listeners never go stale
  const configRef = useRef(config);
  configRef.current = config;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!dragState) return;

    const handleMove = (clientX: number, clientY: number) => {
      const svgEl = svgRef.current;
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dx = ((clientX - dragState.startClientX) / rect.width) * 200;
      const dy = ((clientY - dragState.startClientY) / rect.height) * 200;

      const { x: snappedXVal, snapped } = snapToCenterX(
        dragState.startLineX + dx,
        4
      );
      const nextY = roundCoord(dragState.startLineY + dy, 1);

      setDragState((prev) => (prev ? { ...prev, snappedX: snapped } : null));
      onChangeRef.current({
        ...configRef.current,
        lines: moveLinePosition(
          configRef.current.lines,
          dragState.lineId,
          snappedXVal,
          nextY
        ),
      });
    };

    const onPointerMove = (e: PointerEvent) => handleMove(e.clientX, e.clientY);
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onEnd = () => setDragState(null);

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('pointercancel', onEnd);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [dragState?.lineId, dragState?.startClientX, dragState?.startClientY]);

  const stageBgClass =
    backdrop === 'dark-slate'
      ? 'bg-[#14161A] text-white'
      : backdrop === 'checkerboard'
        ? 'preview-checkerboard text-[#141413]'
        : 'bg-[#FBFBFA] text-[#141413]';

  const r = roundCoord(100 - config.ringInset, 2);
  const strokeColor = config.useCurrentColor ? 'currentColor' : config.color;
  const fillBg =
    config.backgroundColor === 'transparent' ? 'none' : config.backgroundColor;
  const dashArray =
    config.borderStyle === 'dashed'
      ? '10 7'
      : config.borderStyle === 'dotted'
        ? '3.5 6'
        : undefined;
  const lineCap = config.borderStyle === 'dotted' ? 'round' : undefined;
  const ariaLabel = generateBadgeAriaLabel(config);

  const selectedLine =
    config.lines.find((l) => l.id === selectedLineId) ?? null;

  const handleKeyNudge = (
    e: React.KeyboardEvent<SVGTextElement>,
    lineId: string,
    x: number,
    y: number
  ) => {
    const step = e.shiftKey ? 5 : 1;
    let nx = x;
    let ny = y;
    if (e.key === 'ArrowUp') ny -= step;
    else if (e.key === 'ArrowDown') ny += step;
    else if (e.key === 'ArrowLeft') nx -= step;
    else if (e.key === 'ArrowRight') nx += step;
    else return;

    e.preventDefault();
    onChange({
      ...config,
      lines: moveLinePosition(config.lines, lineId, nx, ny),
    });
  };

  const renderInteractiveSvg = (diameter: number, interactive: boolean) => (
    <div
      data-testid={interactive ? 'live-svg-badge-host' : undefined}
      style={{
        width: `${diameter}px`,
        height: `${diameter}px`,
      }}
      className="shrink-0 select-none"
    >
      <svg
        ref={interactive ? svgRef : undefined}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMinYMin meet"
        viewBox="0 0 200 200"
        width="100%"
        height="100%"
        role="img"
        aria-label={ariaLabel}
        style={{ touchAction: 'none', overflow: 'visible' }}
        onPointerDown={(e) => {
          if (interactive && e.target === e.currentTarget) {
            onSelectLine(null);
          }
        }}
      >
        <circle
          cx="100"
          cy="100"
          r={r}
          fill={fillBg}
          stroke={strokeColor}
          strokeWidth={config.strokeWidth}
          strokeDasharray={dashArray}
          strokeLinecap={lineCap}
          id="background"
          onPointerDown={() => interactive && onSelectLine(null)}
        />

        {/* Center snap guide shown only while dragging near x=100 */}
        {interactive && dragState?.snappedX && (
          <line
            x1="100"
            y1="4"
            x2="100"
            y2="196"
            stroke="#1D4ED8"
            strokeWidth="1"
            strokeDasharray="3 3"
            pointerEvents="none"
          />
        )}

        {config.lines.map((line, idx) => {
          if (!line.enabled) return null;
          const fitted = computeFittedLineMetrics(line);
          const isSelected = interactive && selectedLineId === line.id;
          const isDraggingThis = interactive && dragState?.lineId === line.id;

          return (
            <g key={line.id}>
              {isSelected && (
                <line
                  x1={Math.max(12, line.x - 36)}
                  y1={line.y + 3}
                  x2={Math.min(188, line.x + 36)}
                  y2={line.y + 3}
                  stroke="#1D4ED8"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                  pointerEvents="none"
                />
              )}
              <text
                data-line-id={line.id}
                tabIndex={interactive ? 0 : undefined}
                aria-label={
                  interactive
                    ? `Drag or arrow-nudge Line ${idx + 1}: ${line.text}`
                    : undefined
                }
                fill={strokeColor}
                fontFamily={line.fontFamily}
                fontWeight={line.fontWeight}
                fontSize={`${fitted.fontSize}px`}
                letterSpacing={
                  fitted.letterSpacing !== 0 ? fitted.letterSpacing : undefined
                }
                x={line.x}
                y={line.y}
                textAnchor="middle"
                style={{
                  fontSize: `${fitted.fontSize}px`,
                  textTransform: line.uppercase ? 'uppercase' : undefined,
                  outline: 'none',
                  cursor: interactive
                    ? isDraggingThis
                      ? 'grabbing'
                      : 'grab'
                    : undefined,
                }}
                onPointerDown={(e) => {
                  if (!interactive) return;
                  e.stopPropagation();
                  onSelectLine(line.id);
                  setDragState({
                    lineId: line.id,
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    startLineX: line.x,
                    startLineY: line.y,
                    snappedX: line.x === 100,
                  });
                }}
                onKeyDown={(e) => {
                  if (!interactive) return;
                  handleKeyNudge(e, line.id, line.x, line.y);
                }}
              >
                {line.text}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );

  return (
    <section
      aria-label="Live SVG badge preview"
      className="bg-white border border-[#E2E2DC] rounded-xl flex flex-col overflow-hidden min-h-0"
    >
      {/* Stage Toolbar */}
      <div className="px-4 py-3 border-b border-[#E2E2DC] bg-[#FAFAF8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#141413]">
            Live SVG Preview
          </span>
          <span className="text-xs text-[#767670]">· Drag text to move</span>
        </div>

        <div
          role="group"
          aria-label="Preview backdrop"
          className="flex items-center gap-1 p-1 bg-[#ECECE7] rounded-lg"
        >
          {(
            [
              { id: 'studio-light', label: 'Light' },
              { id: 'dark-slate', label: 'Dark' },
              { id: 'product-card', label: 'Card' },
              { id: 'checkerboard', label: 'Grid' },
            ] as const
          ).map((bg) => (
            <button
              key={bg.id}
              type="button"
              onClick={() => onBackdropChange(bg.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                backdrop === bg.id
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#5C5C56] hover:text-[#141413]'
              }`}
            >
              {bg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Canvas Area */}
      <div
        className={`relative flex-1 min-h-[340px] sm:min-h-[400px] p-6 sm:p-8 flex flex-col items-center justify-center transition-colors duration-200 ${stageBgClass}`}
      >
        {backdrop === 'product-card' ? (
          <div className="w-full max-w-[340px] bg-white border border-[#E2E2DC] rounded-xl overflow-hidden shadow-xs text-[#141413]">
            <div className="relative h-56 bg-[#EFECE6] flex items-center justify-center p-6">
              <div className="text-center">
                <p className="font-display text-xl font-bold tracking-tight text-[#141413]">
                  Merino Knit Overshirt
                </p>
                <p className="text-xs text-[#5C5C56] mt-1">
                  Seasonal Archive · Batch 04
                </p>
              </div>
              <div className="absolute top-4 right-4">
                {renderInteractiveSvg(104, false)}
              </div>
            </div>
            <div className="p-4 flex items-center justify-between border-t border-[#ECECE7]">
              <div>
                <p className="text-sm font-semibold text-[#141413]">
                  Archive Price
                </p>
                <p className="text-xs text-[#5C5C56] tabular-nums">
                  $92.00 <span className="line-through ml-1">$184.00</span>
                </p>
              </div>
              <span className="text-xs font-semibold text-[#1D4ED8]">
                In Stock
              </span>
            </div>
          </div>
        ) : (
          renderInteractiveSvg(previewWidth, true)
        )}
      </div>

      {/* Stage Footer Controls & Metadata */}
      <div className="px-4 py-3 border-t border-[#E2E2DC] bg-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-[#5C5C56] font-code tabular-nums">
          {selectedLine ? (
            <>
              <span className="text-[#141413] font-medium truncate max-w-[120px]">
                {selectedLine.text || 'Line'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                x={selectedLine.x}, y={selectedLine.y}
              </span>
              {selectedLine.x !== 100 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...config,
                      lines: moveLinePosition(
                        config.lines,
                        selectedLine.id,
                        100,
                        selectedLine.y
                      ),
                    })
                  }
                  className="text-[#1D4ED8] hover:underline font-sans font-medium ml-1"
                >
                  Center X
                </button>
              )}
            </>
          ) : (
            <>
              <span>viewBox 0 0 200 200</span>
              <span aria-hidden="true">·</span>
              <span>r={100 - config.ringInset}</span>
              <span aria-hidden="true">·</span>
              <span>
                {config.lines.filter((l) => l.enabled).length} lines
              </span>
            </>
          )}
        </div>

        {backdrop !== 'product-card' && (
          <div className="flex items-center gap-2.5">
            <label
              htmlFor="svg-preview-scale"
              className="text-xs text-[#5C5C56] whitespace-nowrap"
            >
              Preview Size
            </label>
            <input
              id="svg-preview-scale"
              type="range"
              min={96}
              max={280}
              step={4}
              value={previewWidth}
              onChange={(e) => setPreviewWidth(Number(e.target.value))}
              className="w-28 accent-[#1D4ED8] h-1.5 cursor-pointer"
            />
            <span className="text-xs font-code tabular-nums text-[#141413] w-11 text-right">
              {previewWidth}px
            </span>
          </div>
        )}
      </div>
    </section>
  );
};

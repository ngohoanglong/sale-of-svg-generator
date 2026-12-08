import type { BadgeConfig, BadgeLineConfig, SvgOutputMode } from '../types/badge';

export const USER_ORIGINAL_SVG = `<svg class="absolute inset-0 h-full w-full rounded-full " xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMin meet" viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-width="3.5" id="background"></circle><text class="font-button uppercase" fill="currentColor" font-size="44px" letter-spacing="0" x="100" y="60" text-anchor="middle" data-fit="true" data-base="44" data-ls="0" data-maxw="156" style="font-size: 44px;">Up to</text><text class="font-heading" fill="currentColor" font-size="80px" x="100" y="125" text-anchor="middle">50%</text><text class="font-button uppercase" fill="currentColor" font-size="48px" letter-spacing="2" x="100" y="174" text-anchor="middle" data-fit="true" data-base="48" data-ls="2" data-maxw="107" style="font-size: 48px;">Off</text></svg>`;

export const FONT_OPTIONS = [
  { label: 'Oswald (Condensed)', value: "'Oswald', sans-serif" },
  { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'DM Sans', value: "'DM Sans', sans-serif" },
  { label: 'Playfair Display', value: "'Playfair Display', serif" },
  { label: 'JetBrains Mono', value: "'JetBrains Mono', monospace" },
  { label: 'System Sans', value: 'system-ui, -apple-system, sans-serif' },
];

export const DEFAULT_BADGE_CONFIG: BadgeConfig = {
  className: 'promo-badge',
  size: 200,
  strokeWidth: 3.5,
  ringInset: 4,
  borderStyle: 'solid',
  useCurrentColor: true,
  color: '#141413',
  backgroundColor: 'transparent',
  lines: [
    {
      id: 'line-top',
      variant: 'button',
      text: 'Up to',
      enabled: true,
      fontSize: 44,
      letterSpacing: 0,
      uppercase: true,
      autoFit: true,
      maxWidth: 156,
      x: 100,
      y: 60,
      fontFamily: "'Oswald', sans-serif",
      fontWeight: 600,
    },
    {
      id: 'line-hero',
      variant: 'heading',
      text: '50%',
      enabled: true,
      fontSize: 80,
      letterSpacing: 0,
      uppercase: false,
      autoFit: true,
      maxWidth: 176,
      x: 100,
      y: 125,
      fontFamily: "'Oswald', sans-serif",
      fontWeight: 700,
    },
    {
      id: 'line-bottom',
      variant: 'button',
      text: 'Off',
      enabled: true,
      fontSize: 48,
      letterSpacing: 2,
      uppercase: true,
      autoFit: true,
      maxWidth: 107,
      x: 100,
      y: 174,
      fontFamily: "'Oswald', sans-serif",
      fontWeight: 600,
    },
  ],
};

export function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'promo-badge';
}

export function roundCoord(val: number, decimals = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export function clampCoord(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function snapToCenterX(x: number, threshold = 4): { x: number; snapped: boolean } {
  const clamped = roundCoord(clampCoord(x, 12, 188), 1);
  if (Math.abs(clamped - 100) <= threshold) {
    return { x: 100, snapped: true };
  }
  return { x: clamped, snapped: false };
}

/**
 * Migrates legacy configs (from localStorage) that used topLine/heroLine/bottomLine
 * into the dynamic `lines` array shape.
 */
export function normalizeBadgeConfig(raw: unknown): BadgeConfig {
  if (!raw || typeof raw !== 'object') return DEFAULT_BADGE_CONFIG;
  const obj = raw as Record<string, unknown>;
  if (Array.isArray(obj.lines)) {
    return {
      ...DEFAULT_BADGE_CONFIG,
      ...(obj as Partial<BadgeConfig>),
      lines: obj.lines.map((l, idx) => {
        const line = l as Record<string, unknown>;
        return {
          ...DEFAULT_BADGE_CONFIG.lines[Math.min(idx, 2)],
          ...(line as Partial<BadgeLineConfig>),
          id: typeof line.id === 'string' && line.id ? line.id : `line-${idx + 1}`,
          x: typeof line.x === 'number' ? line.x : 100,
          y:
            typeof line.y === 'number'
              ? line.y
              : typeof line.yCenter === 'number'
                ? line.yCenter
                : 100,
        };
      }),
    };
  }

  // Legacy migration
  const migratedLines: BadgeLineConfig[] = [];
  const legacyKeys: Array<{ key: string; id: string; variant: 'button' | 'heading'; fallbackY: number }> = [
    { key: 'topLine', id: 'line-top', variant: 'button', fallbackY: 60 },
    { key: 'heroLine', id: 'line-hero', variant: 'heading', fallbackY: 125 },
    { key: 'bottomLine', id: 'line-bottom', variant: 'button', fallbackY: 174 },
  ];
  for (const item of legacyKeys) {
    const legacy = obj[item.key] as Record<string, unknown> | undefined;
    if (legacy && typeof legacy === 'object') {
      migratedLines.push({
        id: item.id,
        variant: item.variant,
        text: typeof legacy.text === 'string' ? legacy.text : '',
        enabled: typeof legacy.enabled === 'boolean' ? legacy.enabled : true,
        fontSize: typeof legacy.fontSize === 'number' ? legacy.fontSize : 40,
        letterSpacing: typeof legacy.letterSpacing === 'number' ? legacy.letterSpacing : 0,
        uppercase: typeof legacy.uppercase === 'boolean' ? legacy.uppercase : false,
        autoFit: typeof legacy.autoFit === 'boolean' ? legacy.autoFit : true,
        maxWidth: typeof legacy.maxWidth === 'number' ? legacy.maxWidth : 150,
        x: 100,
        y: typeof legacy.yCenter === 'number' ? legacy.yCenter : item.fallbackY,
        fontFamily:
          typeof legacy.fontFamily === 'string'
            ? legacy.fontFamily
            : "'Oswald', sans-serif",
        fontWeight: typeof legacy.fontWeight === 'number' ? legacy.fontWeight : 600,
      });
    }
  }

  return {
    ...DEFAULT_BADGE_CONFIG,
    ...(obj as Partial<BadgeConfig>),
    lines: migratedLines.length > 0 ? migratedLines : DEFAULT_BADGE_CONFIG.lines,
  };
}

/**
 * Computes the horizontal chord width inside a circle of radius `r`
 * at vertical distance `dy` from the center (both in 200x200 viewBox units).
 */
export function computeCircleChordWidth(radius: number, dy: number): number {
  const absDy = Math.abs(dy);
  if (absDy >= radius) return 0;
  return Math.round(2 * Math.sqrt(radius * radius - absDy * absDy) * 10) / 10;
}

export function getGlyphWidthFactor(fontFamily: string, uppercase: boolean): number {
  const lower = fontFamily.toLowerCase();
  let base = 0.58;
  if (lower.includes('oswald')) {
    base = 0.45;
  } else if (lower.includes('mono')) {
    base = 0.62;
  } else if (lower.includes('playfair')) {
    base = 0.6;
  }
  return uppercase ? base * 1.05 : base;
}

export function estimateTextWidth(
  text: string,
  fontSize: number,
  letterSpacing: number,
  fontFamily: string,
  uppercase: boolean
): number {
  const display = uppercase ? text.toUpperCase() : text;
  if (!display.length) return 0;
  const factor = getGlyphWidthFactor(fontFamily, uppercase);

  let width = 0;
  for (let i = 0; i < display.length; i++) {
    const ch = display[i];
    if (ch === ' ') {
      width += fontSize * 0.26;
    } else if (ch === 'I' || ch === 'i' || ch === 'l' || ch === '1' || ch === '.' || ch === ',') {
      width += fontSize * (factor * 0.56);
    } else if (ch === 'M' || ch === 'W' || ch === '%' || ch === '@' || ch === '&') {
      width += fontSize * (factor * 1.38);
    } else {
      width += fontSize * factor;
    }
  }
  width += Math.max(0, display.length - 1) * letterSpacing;
  return width;
}

export function computeFittedLineMetrics(line: BadgeLineConfig): {
  fontSize: number;
  letterSpacing: number;
  wasScaled: boolean;
} {
  if (!line.autoFit || !line.text.trim() || line.maxWidth <= 0) {
    return {
      fontSize: line.fontSize,
      letterSpacing: line.letterSpacing,
      wasScaled: false,
    };
  }

  const estimated = estimateTextWidth(
    line.text,
    line.fontSize,
    line.letterSpacing,
    line.fontFamily,
    line.uppercase
  );

  if (estimated <= line.maxWidth || estimated <= 0) {
    return {
      fontSize: line.fontSize,
      letterSpacing: line.letterSpacing,
      wasScaled: false,
    };
  }

  const ratio = line.maxWidth / estimated;
  const scaledFont = Math.max(10, Math.round(line.fontSize * ratio * 10) / 10);
  const scaledLs = Math.round(line.letterSpacing * ratio * 10) / 10;

  return {
    fontSize: scaledFont,
    letterSpacing: scaledLs,
    wasScaled: scaledFont < line.fontSize,
  };
}

/**
 * Creates a new line positioned in the largest open vertical gap inside the circle,
 * with chord-aware maxWidth.
 */
export function createNewLine(
  existingLines: BadgeLineConfig[],
  ringInset = 4
): BadgeLineConfig {
  const spans = existingLines
    .filter((l) => l.enabled)
    .map((l) => {
      const fitted = computeFittedLineMetrics(l);
      return {
        top: l.y - fitted.fontSize * 0.72,
        bottom: l.y + fitted.fontSize * 0.08,
      };
    })
    .sort((a, b) => a.top - b.top);

  const newFontSize = 20;
  let chosenY = 100;

  if (spans.length > 0) {
    const intervals: Array<{ start: number; end: number }> = [
      { start: 18, end: 18 },
      ...spans.map((s) => ({ start: s.top, end: s.bottom })),
      { start: 192, end: 192 },
    ];
    let bestGap = -1;
    for (let i = 0; i < intervals.length - 1; i++) {
      const gap = intervals[i + 1].start - intervals[i].end;
      if (gap > bestGap) {
        bestGap = gap;
        const mid = (intervals[i].end + intervals[i + 1].start) / 2;
        chosenY = Math.round(mid + newFontSize * 0.36);
      }
    }
  }

  chosenY = clampCoord(chosenY, 28, 186);
  const radius = Math.max(40, 100 - ringInset - 6);
  const chord = computeCircleChordWidth(radius, Math.abs(chosenY - 108));
  const maxWidth = Math.max(70, Math.min(176, Math.round(chord || 130)));

  return {
    id: `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    variant: 'button',
    text: 'New Line',
    enabled: true,
    fontSize: newFontSize,
    letterSpacing: 1,
    uppercase: true,
    autoFit: true,
    maxWidth,
    x: 100,
    y: chosenY,
    fontFamily: "'Oswald', sans-serif",
    fontWeight: 600,
  };
}

/**
 * Reorders lines in the list AND reassigns their sorted vertical y slots
 * so dragging a line above/below another in the list moves its visual position in the SVG.
 */
export function reorderLinesAndPositions(
  lines: BadgeLineConfig[],
  fromIndex: number,
  toIndex: number
): BadgeLineConfig[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= lines.length ||
    toIndex >= lines.length
  ) {
    return lines;
  }

  const next = [...lines];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);

  const sortedYSlots = [...lines.map((l) => l.y)].sort((a, b) => a - b);
  return next.map((line, index) => ({
    ...line,
    y: sortedYSlots[index],
  }));
}

export function moveLinePosition(
  lines: BadgeLineConfig[],
  id: string,
  nextX: number,
  nextY: number
): BadgeLineConfig[] {
  const clampedX = roundCoord(clampCoord(nextX, 12, 188), 1);
  const clampedY = roundCoord(clampCoord(nextY, 20, 190), 1);
  return lines.map((line) =>
    line.id === id ? { ...line, x: clampedX, y: clampedY } : line
  );
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateBadgeAriaLabel(config: BadgeConfig): string {
  const parts = config.lines
    .filter((l) => l.enabled && l.text.trim().length > 0)
    .map((l) => l.text.trim());
  return parts.join(' ') || 'Promotional badge';
}

export interface GenerateSvgOptions {
  formatted?: boolean;
  forPreview?: boolean;
}

function getStrokeDasharrayAttr(style: BadgeConfig['borderStyle']): string {
  if (style === 'dashed') return ' stroke-dasharray="10 7"';
  if (style === 'dotted') return ' stroke-dasharray="3.5 6" stroke-linecap="round"';
  return '';
}

export function generateSvgMarkup(
  config: BadgeConfig,
  mode: SvgOutputMode = 'standalone',
  options: GenerateSvgOptions = {}
): string {
  const { formatted = true, forPreview = false } = options;
  const r = roundCoord(100 - config.ringInset, 2);
  const strokeColor = config.useCurrentColor ? 'currentColor' : config.color;
  const fillBg = config.backgroundColor === 'transparent' ? 'none' : config.backgroundColor;
  const dashAttr = getStrokeDasharrayAttr(config.borderStyle);
  const ariaLabel = escapeXml(generateBadgeAriaLabel(config));

  const circleEl = `<circle cx="100" cy="100" r="${r}" fill="${fillBg}" stroke="${strokeColor}" stroke-width="${config.strokeWidth}"${dashAttr} id="background"></circle>`;

  const textEls: string[] = [];

  for (const line of config.lines) {
    if (!line.enabled) continue;
    const fitted = computeFittedLineMetrics(line);
    const content = escapeXml(line.text);

    if (mode === 'template' && !forPreview) {
      const baseCls = line.variant === 'heading' ? 'font-heading' : 'font-button';
      const cls = line.uppercase ? `${baseCls} uppercase` : baseCls;
      const lsAttr =
        line.variant !== 'heading' || line.letterSpacing !== 0
          ? ` letter-spacing="${fitted.letterSpacing}"`
          : '';
      const dataFitAttrs = line.autoFit
        ? ` data-fit="true" data-base="${line.fontSize}" data-ls="${line.letterSpacing}" data-maxw="${line.maxWidth}"`
        : '';
      const styleAttr =
        line.variant !== 'heading' || fitted.wasScaled
          ? ` style="font-size: ${fitted.fontSize}px;"`
          : '';

      textEls.push(
        `<text class="${cls}" fill="${strokeColor}" font-size="${fitted.fontSize}px"${lsAttr} x="${line.x}" y="${line.y}" text-anchor="middle"${dataFitAttrs}${styleAttr}>${content}</text>`
      );
    } else {
      const fontFamilyAttr = line.fontFamily.replace(/"/g, "'");
      const lsAttr =
        fitted.letterSpacing !== 0 ? ` letter-spacing="${fitted.letterSpacing}"` : '';
      const styleParts = [`font-size: ${fitted.fontSize}px`];
      if (line.uppercase) {
        styleParts.push('text-transform: uppercase');
      }
      const dataFitAttrs = line.autoFit
        ? ` data-fit="true" data-base="${line.fontSize}" data-ls="${line.letterSpacing}" data-maxw="${line.maxWidth}"`
        : '';

      textEls.push(
        `<text fill="${strokeColor}" font-family="${fontFamilyAttr}" font-weight="${line.fontWeight}" font-size="${fitted.fontSize}px"${lsAttr} x="${line.x}" y="${line.y}" text-anchor="middle"${dataFitAttrs} style="${styleParts.join('; ')};">${content}</text>`
      );
    }
  }

  const rootOpen =
    mode === 'template' && !forPreview
      ? `<svg class="${escapeXml(config.className === 'promo-badge' ? 'absolute inset-0 h-full w-full rounded-full' : config.className)}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMin meet" viewBox="0 0 200 200" role="img" aria-label="${ariaLabel}">`
      : forPreview
        ? `<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMin meet" viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label="${ariaLabel}">`
        : `<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMin meet" viewBox="0 0 200 200" width="${config.size}" height="${config.size}" role="img" aria-label="${ariaLabel}">`;

  if (!formatted) {
    return `${rootOpen}${circleEl}${textEls.join('')}</svg>`;
  }

  const body = [circleEl, ...textEls].map((el) => `  ${el}`).join('\n');
  return `${rootOpen}\n${body}\n</svg>`;
}

export interface ParseSvgResult {
  ok: true;
  config: BadgeConfig;
}

export interface ParseSvgError {
  ok: false;
  error: string;
}

function getAttr(attrString: string, name: string): string | null {
  const regex = new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const match = attrString.match(regex);
  return match ? (match[1] ?? match[2] ?? '') : null;
}

function parseNumericAttr(attrString: string, name: string, fallback: number): number {
  const val = getAttr(attrString, name);
  if (!val) return fallback;
  const num = parseFloat(val);
  return Number.isFinite(num) ? num : fallback;
}

export function parseSvgToBadgeConfig(
  svgInput: string,
  baseConfig: BadgeConfig = DEFAULT_BADGE_CONFIG
): ParseSvgResult | ParseSvgError {
  const trimmed = svgInput.trim();
  if (!trimmed || !/<svg[\s>]/i.test(trimmed)) {
    return {
      ok: false,
      error: 'Please paste valid SVG markup starting with an <svg> element.',
    };
  }

  const viewBoxMatch = trimmed.match(/viewBox\s*=\s*["']([^"']+)["']/i);
  let vbSize = 200;
  if (viewBoxMatch) {
    const parts = viewBoxMatch[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && Number.isFinite(parts[2]) && parts[2] > 0) {
      vbSize = parts[2];
    }
  }
  const norm = 200 / vbSize;

  const circleMatch = trimmed.match(/<circle\b([^>]*)>/i);
  let strokeWidth = baseConfig.strokeWidth;
  let ringInset = baseConfig.ringInset;
  let color = baseConfig.color;
  let useCurrentColor = baseConfig.useCurrentColor;
  let backgroundColor = baseConfig.backgroundColor;
  let borderStyle = baseConfig.borderStyle;

  if (circleMatch) {
    const attrs = circleMatch[1];
    const rawR = parseNumericAttr(attrs, 'r', 96 / norm);
    const rawStrokeW = parseNumericAttr(attrs, 'stroke-width', 3.5 / norm);
    ringInset = Math.max(0, roundCoord(100 - rawR * norm, 2));
    strokeWidth = Math.max(0.5, roundCoord(rawStrokeW * norm, 2));

    const strokeAttr = getAttr(attrs, 'stroke');
    if (strokeAttr && strokeAttr !== 'none') {
      if (strokeAttr === 'currentColor') {
        useCurrentColor = true;
      } else {
        useCurrentColor = false;
        color = strokeAttr;
      }
    }

    const fillAttr = getAttr(attrs, 'fill');
    if (fillAttr) {
      backgroundColor = fillAttr === 'none' ? 'transparent' : fillAttr;
    }

    const dashAttr = getAttr(attrs, 'stroke-dasharray');
    if (dashAttr) {
      const firstDash = parseFloat(dashAttr.trim().split(/[\s,]+/)[0] || '0');
      borderStyle = firstDash > 0 && firstDash <= 4 ? 'dotted' : 'dashed';
    } else {
      borderStyle = 'solid';
    }
  }

  const textRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
  const parsedLines: BadgeLineConfig[] = [];

  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = textRegex.exec(trimmed)) !== null) {
    const attrs = m[1];
    const content = m[2].replace(/<[^>]+>/g, '').trim();
    const rawX = parseNumericAttr(attrs, 'x', 100 / norm);
    const rawY = parseNumericAttr(attrs, 'y', 100 / norm);
    const rawBase = getAttr(attrs, 'data-base');
    const rawFontSize = rawBase
      ? parseFloat(rawBase)
      : parseNumericAttr(attrs, 'font-size', 40 / norm);
    const rawLsAttr = getAttr(attrs, 'data-ls') ?? getAttr(attrs, 'letter-spacing');
    const ls = rawLsAttr ? parseFloat(rawLsAttr) : 0;
    const rawMaxW = parseNumericAttr(attrs, 'data-maxw', 150 / norm);
    const clsAttr = getAttr(attrs, 'class') ?? '';
    const styleAttr = getAttr(attrs, 'style') ?? '';
    const uppercase =
      /\buppercase\b/i.test(clsAttr) || /text-transform\s*:\s*uppercase/i.test(styleAttr);
    const autoFit = getAttr(attrs, 'data-fit') === 'true' || getAttr(attrs, 'data-maxw') !== null;
    const isHeading = /\bfont-heading\b/i.test(clsAttr) || rawFontSize >= 60;

    parsedLines.push({
      id: `imported-${idx + 1}`,
      variant: isHeading ? 'heading' : 'button',
      text: content,
      enabled: true,
      x: roundCoord(rawX * norm, 1),
      y: roundCoord(rawY * norm, 1),
      fontSize: roundCoord((Number.isFinite(rawFontSize) ? rawFontSize : 40) * norm, 1),
      letterSpacing: roundCoord((Number.isFinite(ls) ? ls : 0) * norm, 1),
      uppercase,
      autoFit,
      maxWidth: roundCoord(rawMaxW * norm, 1),
      fontFamily: "'Oswald', sans-serif",
      fontWeight: isHeading ? 700 : 600,
    });
    idx++;
  }

  if (!circleMatch && parsedLines.length === 0) {
    return {
      ok: false,
      error: 'No <circle> or <text> elements found in the SVG snippet.',
    };
  }

  parsedLines.sort((a, b) => a.y - b.y);

  return {
    ok: true,
    config: {
      ...baseConfig,
      strokeWidth,
      ringInset,
      borderStyle,
      color,
      useCurrentColor,
      backgroundColor,
      lines: parsedLines.length > 0 ? parsedLines : baseConfig.lines,
    },
  };
}

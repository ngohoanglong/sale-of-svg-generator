export type SvgOutputMode = 'standalone' | 'template';

export type SvgFormatTab = 'formatted' | 'minified';

export type BorderStyleOption = 'solid' | 'dashed' | 'dotted';

export type BackdropMode = 'studio-light' | 'dark-slate' | 'product-card' | 'checkerboard';

export type InspectorTab = 'content' | 'typography' | 'ring';

export type LineVariant = 'button' | 'heading';

export interface BadgeLineConfig {
  id: string;
  variant: LineVariant;
  text: string;
  enabled: boolean;
  fontSize: number; // Base font size in 200x200 viewBox units
  letterSpacing: number; // px in 200x200 viewBox
  uppercase: boolean;
  autoFit: boolean;
  maxWidth: number; // data-maxw in 200x200 viewBox
  x: number; // Horizontal x in 200x200 viewBox (default 100)
  y: number; // Baseline y in 200x200 viewBox
  fontFamily: string;
  fontWeight: number;
}

export interface BadgeConfig {
  className: string; // Export filename slug / optional class attribute
  size: number; // Exported width & height in px (e.g. 200)
  strokeWidth: number; // SVG stroke-width in 200x200 units (default 3.5)
  ringInset: number; // 100 - r in 200x200 units (default 4 => r=96)
  borderStyle: BorderStyleOption;
  useCurrentColor: boolean;
  color: string;
  backgroundColor: string; // 'transparent' (renders fill="none") or hex
  lines: BadgeLineConfig[];
}

export interface BadgePreset {
  id: string;
  name: string;
  summary: string;
  config: BadgeConfig;
}

export interface SavedBadge {
  id: string;
  name: string;
  updatedAt: string;
  config: BadgeConfig;
}

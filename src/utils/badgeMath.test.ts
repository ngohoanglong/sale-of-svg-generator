import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BADGE_CONFIG,
  USER_ORIGINAL_SVG,
  computeCircleChordWidth,
  computeFittedLineMetrics,
  createNewLine,
  generateBadgeAriaLabel,
  generateSvgMarkup,
  moveLinePosition,
  normalizeBadgeConfig,
  parseSvgToBadgeConfig,
  reorderLinesAndPositions,
  sanitizeSlug,
  snapToCenterX,
} from './badgeMath';

test('sanitizeSlug normalizes badge filenames cleanly', () => {
  assert.equal(sanitizeSlug('Promo Badge!'), 'promo-badge');
  assert.equal(sanitizeSlug('   '), 'promo-badge');
});

test('computeCircleChordWidth computes chord inside r=96 circle', () => {
  assert.equal(computeCircleChordWidth(96, 0), 192);
  assert.equal(computeCircleChordWidth(96, 96), 0);
  const at55 = computeCircleChordWidth(96, 55);
  assert.ok(at55 > 155 && at55 < 160);
});

test('computeFittedLineMetrics preserves short text at base size and shrinks long text', () => {
  const shortFit = computeFittedLineMetrics(DEFAULT_BADGE_CONFIG.lines[0]);
  assert.equal(shortFit.fontSize, 44);
  assert.equal(shortFit.wasScaled, false);

  const longFit = computeFittedLineMetrics({
    ...DEFAULT_BADGE_CONFIG.lines[0],
    text: 'EXTENDED SEASONAL CLEARANCE',
  });
  assert.ok(longFit.fontSize < 44);
  assert.equal(longFit.wasScaled, true);
});

test('createNewLine adds a line inside circle bounds with chord-aware maxWidth', () => {
  const added = createNewLine(DEFAULT_BADGE_CONFIG.lines, 4);
  assert.ok(added.y >= 28 && added.y <= 186);
  assert.equal(added.x, 100);
  assert.ok(added.maxWidth >= 70 && added.maxWidth <= 176);
  assert.equal(added.enabled, true);
});

test('reorderLinesAndPositions swaps y slots when reordering lines', () => {
  const reordered = reorderLinesAndPositions(DEFAULT_BADGE_CONFIG.lines, 2, 0);
  assert.equal(reordered[0].text, 'Off');
  assert.equal(reordered[0].y, 60);
  assert.equal(reordered[1].text, 'Up to');
  assert.equal(reordered[1].y, 125);
  assert.equal(reordered[2].text, '50%');
  assert.equal(reordered[2].y, 174);
});

test('snapToCenterX snaps near 100 and keeps intentional offset', () => {
  assert.deepEqual(snapToCenterX(97.5), { x: 100, snapped: true });
  assert.deepEqual(snapToCenterX(103.2), { x: 100, snapped: true });
  assert.deepEqual(snapToCenterX(124.4), { x: 124.4, snapped: false });
});

test('moveLinePosition updates and clamps line x/y coordinates', () => {
  const moved = moveLinePosition(DEFAULT_BADGE_CONFIG.lines, 'line-hero', 118.4, 140.2);
  assert.equal(moved[1].x, 118.4);
  assert.equal(moved[1].y, 140.2);

  const clamped = moveLinePosition(DEFAULT_BADGE_CONFIG.lines, 'line-top', 5, 220);
  assert.equal(clamped[0].x, 12);
  assert.equal(clamped[0].y, 190);
});

test('generateSvgMarkup renders dynamic lines including newly added 4th line', () => {
  const fourLines = {
    ...DEFAULT_BADGE_CONFIG,
    lines: [
      ...DEFAULT_BADGE_CONFIG.lines,
      {
        ...DEFAULT_BADGE_CONFIG.lines[0],
        id: 'line-4',
        text: 'VIP ONLY',
        x: 112,
        y: 92,
        fontSize: 20,
      },
    ],
  };
  const svg = generateSvgMarkup(fourLines, 'standalone', { formatted: true });
  assert.match(svg, /x="112" y="92"/);
  assert.match(svg, />VIP ONLY<\/text>/);
  assert.equal(generateBadgeAriaLabel(fourLines), 'Up to 50% Off VIP ONLY');
});

test('generateSvgMarkup template mode preserves data-fit and font-button/font-heading classes', () => {
  const svg = generateSvgMarkup(DEFAULT_BADGE_CONFIG, 'template', { formatted: false });
  assert.equal(svg.includes('\n'), false);
  assert.match(svg, /class="font-button uppercase"/);
  assert.match(svg, /class="font-heading"/);
  assert.match(svg, /data-fit="true" data-base="44" data-ls="0" data-maxw="156"/);
});

test('parseSvgToBadgeConfig parses 4 text elements with custom x and y', () => {
  const fourSvg = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" stroke="currentColor" stroke-width="3.5" fill="none"/><text x="100" y="45" font-size="24">EXTRA</text><text x="100" y="95" font-size="60">30%</text><text x="88" y="135" font-size="22">OFF</text><text x="100" y="172" font-size="20">TODAY</text></svg>`;
  const res = parseSvgToBadgeConfig(fourSvg);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.config.lines.length, 4);
  assert.equal(res.config.lines[2].x, 88);
  assert.equal(res.config.lines[3].text, 'TODAY');
});

test('parseSvgToBadgeConfig parses the exact user SVG accurately', () => {
  const res = parseSvgToBadgeConfig(USER_ORIGINAL_SVG);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.config.lines.length, 3);
  assert.equal(res.config.lines[0].text, 'Up to');
  assert.equal(res.config.lines[0].fontSize, 44);
  assert.equal(res.config.lines[1].text, '50%');
  assert.equal(res.config.lines[2].text, 'Off');
  assert.equal(res.config.lines[2].letterSpacing, 2);
});

test('normalizeBadgeConfig migrates legacy topLine/heroLine/bottomLine objects', () => {
  const migrated = normalizeBadgeConfig({
    className: 'legacy-badge',
    size: 200,
    topLine: { text: 'NEW', enabled: true, fontSize: 32, yCenter: 58 },
    heroLine: { text: '2026', enabled: true, fontSize: 64, yCenter: 120 },
    bottomLine: { text: 'DROP', enabled: true, fontSize: 30, yCenter: 170 },
  });
  assert.equal(migrated.lines.length, 3);
  assert.equal(migrated.lines[0].text, 'NEW');
  assert.equal(migrated.lines[1].y, 120);
  assert.equal(migrated.lines[2].text, 'DROP');
});

import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { ARTS_DIR } from '../utils/paths.js';
import { logger } from '../utils/logger.js';
import { format } from 'date-fns';

/**
 * Bee News Renderer — "Chromatic Signal" Design Philosophy
 *
 * Comunicação de urgência e autoridade através de campos cromáticos e peso tipográfico.
 * Gradiente azul-lavanda → amarelo-âmbar, formas geométricas angulares,
 * headline monumental em preto, highlights âmbar em dados-chave,
 * subtítulo sussurrado, logo com autoridade silenciosa.
 *
 * Fontes: BricolageGrotesque (headline) + InstrumentSans (body)
 * da skill canvas-design (Anthropic)
 */

// ─── Font Registration ──────────────────────────────────────────────
const SKILL_FONTS = 'C:/Users/lucas/.claude/skills/canvas-design/canvas-fonts';
const BEE_FONTS = 'C:/Users/lucas/Downloads/bee identidade visual/Fonte';

function registerFonts() {
  const fonts = [
    // Headline: BricolageGrotesque — modern grotesque, full Latin support
    { path: join(SKILL_FONTS, 'BricolageGrotesque-Bold.ttf'), family: 'Bricolage' },
    { path: join(SKILL_FONTS, 'BricolageGrotesque-Regular.ttf'), family: 'Bricolage' },
    // Body: InstrumentSans — clean, readable, full Latin support
    { path: join(SKILL_FONTS, 'InstrumentSans-Bold.ttf'), family: 'Instrument' },
    { path: join(SKILL_FONTS, 'InstrumentSans-Regular.ttf'), family: 'Instrument' },
    // Badge: BigShoulders — condensed, impactful for labels
    { path: join(SKILL_FONTS, 'BigShoulders-Bold.ttf'), family: 'BigShoulders' },
    // Accent: WorkSans — versatile, for small text
    { path: join(SKILL_FONTS, 'WorkSans-Regular.ttf'), family: 'WorkSans' },
    { path: join(SKILL_FONTS, 'WorkSans-Bold.ttf'), family: 'WorkSans' },
  ];

  let count = 0;
  for (const f of fonts) {
    if (existsSync(f.path)) {
      GlobalFonts.registerFromPath(f.path, f.family);
      count++;
    }
  }
  logger.info(`${count} fontes registradas (canvas-design skill)`);
  return count > 0;
}

registerFonts();

// ─── Design Tokens (Chromatic Signal palette) ───────────────────────
const COLORS = {
  // Gradient stops
  gradientBlue: '#A0B8DB',
  gradientBlueMid: '#BFD0E8',
  gradientTransition: '#DDD8A8',
  gradientYellow: '#F2C63D',
  gradientAmber: '#E8A42A',

  // Geometric shape
  shapeAmber: 'rgba(242, 198, 61, 0.55)',
  shapeAmberDeep: 'rgba(232, 164, 42, 0.28)',

  // Text
  textBlack: '#0A0A0A',
  textDark: '#2A2A2A',
  textMuted: '#505050',

  // Highlight
  highlightBg: '#F2C63D',
  highlightBgAlt: '#EDBE35',

  // Badge
  badgeBorder: '#E8B82A',
  badgeFill: 'rgba(242, 198, 61, 0.12)',

  // Subtle
  subtleLine: 'rgba(0, 0, 0, 0.06)',
};

const FONTS = {
  headline: 'Bricolage',
  body: 'Instrument',
  badge: 'BigShoulders',
  small: 'WorkSans',
};

// ─── Renderer ───────────────────────────────────────────────────────
export class BeeRenderer {
  constructor() {
    this.W = 1080;
    this.H = 1350;
    this.logoPath = 'C:/Users/lucas/Downloads/bee identidade visual/Logo/PNG/Bee On Crypto - Logo - Preto.png';
    this.logoImage = null;
  }

  async loadLogo() {
    if (!this.logoImage && existsSync(this.logoPath)) {
      this.logoImage = await loadImage(this.logoPath);
    }
  }

  async render(newsData) {
    await this.loadLogo();

    const { W, H } = this;
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');

    // Layer 1: Gradient field
    this.drawGradientField(ctx);

    // Layer 2: Geometric tension
    this.drawGeometricPlanes(ctx);

    // Layer 3: Subtle texture (fine horizontal lines)
    this.drawSubtleTexture(ctx);

    // Layer 4: Badge — editorial identity
    this.drawBadge(ctx);

    // Layer 5: Monumental headline with chromatic highlights
    this.drawHeadline(ctx, newsData.arte.headline, newsData.highlights || []);

    // Layer 6: Whispered subtitle
    this.drawSubtitle(ctx, newsData.arte.subheadline);

    // Layer 7: Brand mark — quiet authority
    this.drawLogo(ctx);

    // Save
    const filename = this.generateFilename(newsData);
    const outputPath = join(ARTS_DIR, filename);
    mkdirSync(ARTS_DIR, { recursive: true });

    writeFileSync(outputPath, canvas.toBuffer('image/png'));
    logger.info(`Arte Bee gerada: ${outputPath}`);
    return { path: outputPath, filename };
  }

  // ─── Layer 1: Gradient Field ────────────────────────────────────
  drawGradientField(ctx) {
    const { W, H } = this;

    // Primary diagonal gradient: blue-lavender → yellow-amber
    const grad = ctx.createLinearGradient(0, H * 0.9, W * 0.9, 0);
    grad.addColorStop(0, COLORS.gradientBlue);
    grad.addColorStop(0.3, COLORS.gradientBlueMid);
    grad.addColorStop(0.52, COLORS.gradientTransition);
    grad.addColorStop(0.72, COLORS.gradientYellow);
    grad.addColorStop(1, COLORS.gradientAmber);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Soft radial glow in center for warmth
    const radial = ctx.createRadialGradient(W * 0.6, H * 0.35, 0, W * 0.6, H * 0.35, W * 0.7);
    radial.addColorStop(0, 'rgba(245, 210, 80, 0.12)');
    radial.addColorStop(1, 'rgba(245, 210, 80, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, W, H);
  }

  // ─── Layer 2: Geometric Planes ──────────────────────────────────
  drawGeometricPlanes(ctx) {
    const { W, H } = this;

    // Primary angular plane — sharp diagonal from upper-right
    ctx.fillStyle = COLORS.shapeAmber;
    ctx.beginPath();
    ctx.moveTo(W * 0.28, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H * 0.62);
    ctx.lineTo(W * 0.48, H * 0.38);
    ctx.closePath();
    ctx.fill();

    // Secondary deeper plane — layered behind
    ctx.fillStyle = COLORS.shapeAmberDeep;
    ctx.beginPath();
    ctx.moveTo(W * 0.52, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H * 0.42);
    ctx.closePath();
    ctx.fill();

    // Tertiary subtle plane — bottom-left cool zone
    ctx.fillStyle = 'rgba(160, 184, 219, 0.15)';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.65);
    ctx.lineTo(0, H);
    ctx.lineTo(W * 0.45, H);
    ctx.closePath();
    ctx.fill();
  }

  // ─── Layer 3: Subtle Texture ────────────────────────────────────
  drawSubtleTexture(ctx) {
    const { W, H } = this;

    // Very fine horizontal lines for texture (like paper grain)
    ctx.strokeStyle = COLORS.subtleLine;
    ctx.lineWidth = 0.5;
    for (let y = 0; y < H; y += 6) {
      ctx.globalAlpha = 0.3 + Math.random() * 0.15;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ─── Layer 4: Badge ─────────────────────────────────────────────
  drawBadge(ctx) {
    const { W } = this;

    const text = 'BEE NEWS';
    const fontSize = 26;
    ctx.font = `bold ${fontSize}px ${FONTS.badge}`;

    const textW = ctx.measureText(text).width;
    const padX = 24;
    const padY = 12;
    const badgeW = textW + padX * 2;
    const badgeH = fontSize + padY * 2;
    const badgeX = (W - badgeW) / 2;
    const badgeY = 55;

    // Badge background — subtle fill + defined border
    ctx.fillStyle = COLORS.badgeFill;
    ctx.strokeStyle = COLORS.badgeBorder;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.rect(badgeX, badgeY, badgeW, badgeH);
    ctx.fill();
    ctx.stroke();

    // Badge text
    ctx.fillStyle = COLORS.textBlack;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = `bold ${fontSize}px ${FONTS.badge}`;
    ctx.fillText(text, W / 2, badgeY + badgeH / 2 + 1);

    ctx.textAlign = 'left';
  }

  // ─── Layer 5: Monumental Headline ───────────────────────────────
  drawHeadline(ctx, text, highlights) {
    if (!text) return;

    const { W, H } = this;
    const marginX = 62;
    const maxWidth = W - marginX * 2;
    const startY = H * 0.16;

    // Adaptive font size
    const fontSize = this.calcHeadlineFontSize(ctx, text, maxWidth, 68, 44);
    const lineHeight = fontSize * 1.2;

    ctx.font = `bold ${fontSize}px ${FONTS.headline}`;
    ctx.textBaseline = 'top';

    const lines = this.wrapText(ctx, text.replace(/\n/g, ' '), maxWidth);

    for (let i = 0; i < lines.length; i++) {
      const lineY = startY + i * lineHeight;
      this.drawHeadlineLine(ctx, lines[i], marginX, lineY, fontSize, highlights);
    }
  }

  drawHeadlineLine(ctx, line, x, y, fontSize, highlights) {
    if (highlights.length === 0) {
      ctx.fillStyle = COLORS.textBlack;
      ctx.font = `bold ${fontSize}px ${FONTS.headline}`;
      ctx.fillText(line, x, y);
      return;
    }

    const words = line.split(' ');
    let currentX = x;

    ctx.font = `bold ${fontSize}px ${FONTS.headline}`;
    ctx.textBaseline = 'top';

    for (let w = 0; w < words.length; w++) {
      const word = words[w];
      const space = w < words.length - 1 ? ' ' : '';
      const wordW = ctx.measureText(word).width;
      const spaceW = ctx.measureText(space).width;

      const shouldHighlight = highlights.some(h =>
        word.toLowerCase().includes(h.toLowerCase()) ||
        h.toLowerCase().includes(word.toLowerCase())
      );

      if (shouldHighlight) {
        // Chromatic highlight — amber field behind word
        const pad = 5;
        ctx.fillStyle = COLORS.highlightBg;
        ctx.fillRect(
          currentX - pad,
          y + fontSize * 0.05,
          wordW + pad * 2,
          fontSize * 1.02
        );
      }

      // Text
      ctx.fillStyle = COLORS.textBlack;
      ctx.font = `bold ${fontSize}px ${FONTS.headline}`;
      ctx.fillText(word + space, currentX, y);
      currentX += wordW + spaceW;
    }
  }

  // ─── Layer 6: Whispered Subtitle ────────────────────────────────
  drawSubtitle(ctx, text) {
    if (!text) return;

    const { W, H } = this;
    const marginX = 62;
    const maxWidth = W - marginX * 2 - 120; // leave room for logo
    const fontSize = 24;
    const lineHeight = fontSize * 1.5;
    const startY = H * 0.77;

    ctx.font = `400 ${fontSize}px ${FONTS.body}`;
    ctx.fillStyle = COLORS.textMuted;
    ctx.textBaseline = 'top';

    // Subtle italic feel via prefix
    const cleanText = text.replace(/\n/g, ' ');
    const lines = this.wrapText(ctx, cleanText, maxWidth);

    for (let i = 0; i < Math.min(lines.length, 3); i++) {
      ctx.fillText(lines[i], marginX, startY + i * lineHeight);
    }
  }

  // ─── Layer 7: Brand Mark ────────────────────────────────────────
  drawLogo(ctx) {
    if (!this.logoImage) return;

    const { W, H } = this;
    const logoSize = 80;
    const margin = 52;

    // Semi-transparent to not overpower
    ctx.globalAlpha = 0.85;
    ctx.drawImage(
      this.logoImage,
      W - logoSize - margin,
      H - logoSize - margin,
      logoSize,
      logoSize
    );
    ctx.globalAlpha = 1;
  }

  // ─── Utilities ──────────────────────────────────────────────────

  calcHeadlineFontSize(ctx, text, maxWidth, maxSize, minSize) {
    for (let size = maxSize; size >= minSize; size -= 2) {
      ctx.font = `bold ${size}px ${FONTS.headline}`;
      const lines = this.wrapText(ctx, text.replace(/\n/g, ' '), maxWidth);
      // Target: 4-6 lines for optimal visual weight
      if (lines.length <= 6) return size;
    }
    return minSize;
  }

  wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let current = '';

    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  generateFilename(newsData) {
    const date = format(new Date(), 'yyyy-MM-dd');
    const slug = (newsData.headline_curta || newsData.titulo_principal || 'news')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 40);
    return `bee_${date}_${slug}.png`;
  }
}

import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { ARTS_DIR } from '../utils/paths.js';
import { logger } from '../utils/logger.js';
import { format } from 'date-fns';

/**
 * Motor de renderização visual.
 * Gera artes a partir de dados estruturados + configuração de projeto.
 */

export class VisualRenderer {
  constructor(projectConfig) {
    this.config = projectConfig;
    this.visual = projectConfig.identidade_visual;
    this.cores = this.visual.paleta_de_cores;
    this.fontes = this.visual.tipografia;
  }

  /**
   * Gera arte para uma notícia estruturada
   */
  async render(newsData, formatConfig = { largura: 1080, altura: 1080 }) {
    const { largura: W, altura: H } = formatConfig;
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');

    // 1. Fundo
    this.drawBackground(ctx, W, H);

    // 2. Overlay gradiente
    this.drawOverlay(ctx, W, H);

    // 3. Selo de categoria
    if (this.visual.selo_editoria) {
      this.drawCategoryBadge(ctx, newsData.arte.categoria_display, W);
    }

    // 4. Headline principal
    this.drawHeadline(ctx, newsData.arte.headline, W, H);

    // 5. Subheadline
    this.drawSubheadline(ctx, newsData.arte.subheadline, W, H);

    // 6. Fonte
    this.drawSource(ctx, newsData.arte.fonte_display, W, H);

    // 7. Marca / Logo
    this.drawBranding(ctx, W, H);

    // 8. Linha decorativa de destaque
    this.drawAccentLine(ctx, W, H);

    // 9. Data
    this.drawDate(ctx, newsData.data_publicacao, W, H);

    // Salvar
    const filename = this.generateFilename(newsData);
    const outputPath = join(ARTS_DIR, filename);
    mkdirSync(ARTS_DIR, { recursive: true });

    const pngData = canvas.toBuffer('image/png');
    writeFileSync(outputPath, pngData);

    logger.info(`Arte gerada: ${outputPath}`);
    return { path: outputPath, filename };
  }

  // --- Elementos visuais ---

  drawBackground(ctx, W, H) {
    // Gradiente de fundo
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, this.cores.fundo_principal);
    gradient.addColorStop(1, this.cores.fundo_secundario);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Grid sutil
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  drawOverlay(ctx, W, H) {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(0.4, 'rgba(0,0,0,0.3)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.7)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
  }

  drawCategoryBadge(ctx, category, W) {
    const padding = 16;
    const x = 60;
    const y = 120;

    ctx.font = `bold 22px ${this.fontes.corpo}`;
    const textWidth = ctx.measureText(category).width;

    // Badge background
    ctx.fillStyle = this.cores.destaque;
    this.roundRect(ctx, x, y, textWidth + padding * 2, 40, 6);
    ctx.fill();

    // Badge text
    ctx.fillStyle = this.cores.fundo_principal;
    ctx.textBaseline = 'middle';
    ctx.fillText(category, x + padding, y + 20);
  }

  drawHeadline(ctx, text, W, H) {
    if (!text) return;

    const maxWidth = W - 120;
    const fontSize = this.calculateFontSize(ctx, text, maxWidth, 52, 28);

    ctx.font = `${this.fontes.peso_headline} ${fontSize}px ${this.fontes.headline}`;
    ctx.fillStyle = this.cores.texto_principal;
    ctx.textBaseline = 'top';

    const lines = this.wrapText(ctx, text, maxWidth);
    const lineHeight = fontSize * 1.2;
    const startY = H * 0.38;

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 60, startY + i * lineHeight);
    }
  }

  drawSubheadline(ctx, text, W, H) {
    if (!text) return;

    const maxWidth = W - 120;
    const fontSize = 22;

    ctx.font = `${this.fontes.peso_corpo} ${fontSize}px ${this.fontes.corpo}`;
    ctx.fillStyle = this.cores.texto_secundario;
    ctx.textBaseline = 'top';

    const lines = this.wrapText(ctx, text, maxWidth);
    const lineHeight = fontSize * 1.4;
    const startY = H * 0.65;

    for (let i = 0; i < Math.min(lines.length, 3); i++) {
      ctx.fillText(lines[i], 60, startY + i * lineHeight);
    }
  }

  drawSource(ctx, text, W, H) {
    if (!text) return;

    ctx.font = `16px ${this.fontes.corpo}`;
    ctx.fillStyle = this.cores.texto_secundario;
    ctx.textBaseline = 'bottom';
    ctx.fillText(text, 60, H - 50);
  }

  drawBranding(ctx, W, H) {
    const nome = this.config.nome_exibido_na_arte;
    const assinatura = this.config.assinatura_da_marca;

    // Nome do projeto
    ctx.font = `bold 18px ${this.fontes.headline}`;
    ctx.fillStyle = this.cores.destaque;
    ctx.textBaseline = 'top';
    ctx.fillText(nome, 60, 60);

    // Assinatura (se houver)
    if (assinatura) {
      ctx.font = `14px ${this.fontes.corpo}`;
      ctx.fillStyle = this.cores.texto_secundario;
      ctx.fillText(assinatura, 60, 85);
    }
  }

  drawAccentLine(ctx, W, H) {
    const y = H * 0.35;
    ctx.strokeStyle = this.cores.destaque;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(200, y);
    ctx.stroke();
  }

  drawDate(ctx, dateStr, W, H) {
    try {
      const formatted = format(new Date(dateStr), 'dd/MM/yyyy');
      ctx.font = `14px ${this.fontes.corpo}`;
      ctx.fillStyle = this.cores.texto_secundario;
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'right';
      ctx.fillText(formatted, W - 60, H - 50);
      ctx.textAlign = 'left'; // reset
    } catch { /* ignore date errors */ }
  }

  // --- Utilitários ---

  calculateFontSize(ctx, text, maxWidth, maxSize, minSize) {
    for (let size = maxSize; size >= minSize; size -= 2) {
      ctx.font = `${this.fontes.peso_headline} ${size}px ${this.fontes.headline}`;
      const lines = this.wrapText(ctx, text, maxWidth);
      if (lines.length <= 4) return size;
    }
    return minSize;
  }

  wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.arcTo(x + width, y, x + width, y + radius, radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    ctx.lineTo(x + radius, y + height);
    ctx.arcTo(x, y + height, x, y + height - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();
  }

  generateFilename(newsData) {
    const date = format(new Date(), 'yyyy-MM-dd');
    const slug = (newsData.headline_curta || newsData.titulo_principal || 'news')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 40);
    return `${date}_${slug}.png`;
  }
}

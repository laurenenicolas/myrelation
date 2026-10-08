import type { Locale } from '../i18n';

/**
 * Image de partage 1080 × 1920 dessinée côté client (canvas) : logo
 * MyLoveLab, nom du jeu, résultat, prénoms. Partagée via l'API Web Share
 * quand elle accepte les fichiers (iPhone, Android), sinon téléchargée.
 * Les cartes du niveau Coquin ne doivent jamais être passées ici.
 */
export type ShareCard = {
  game: string;
  headline: string;
  sub?: string;
  names: string;
  /** Quelques lignes en plus (max 4), ex. trois accords drôles. */
  lines?: string[];
  tint?: string;
  deep?: string;
  locale: Locale;
};

const W = 1080;
const H = 1920;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderShareImage(card: ShareCard): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const tint = card.tint ?? '#FBECF1';
  const deep = card.deep ?? '#E63E5C';
  const display = "'Manrope', 'Roboto', system-ui, sans-serif";
  const body = "'Roboto', system-ui, sans-serif";

  // Fond crème + halo coloré
  ctx.fillStyle = '#FFF8F0';
  ctx.fillRect(0, 0, W, H);
  const grad = ctx.createRadialGradient(W / 2, 300, 50, W / 2, 300, 900);
  grad.addColorStop(0, tint);
  grad.addColorStop(1, 'rgba(255,248,240,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Logo + marque
  const logo = await loadImage('/logo.png');
  if (logo) ctx.drawImage(logo, W / 2 - 60, 150, 120, 120);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2A2A2A';
  ctx.font = `800 54px ${display}`;
  ctx.fillText('my', W / 2 - 92, 340);
  ctx.fillStyle = '#E63E5C';
  ctx.fillText('lovelab', W / 2 + 62, 340);

  // Nom du jeu
  ctx.fillStyle = deep;
  ctx.font = `700 40px ${body}`;
  ctx.fillText(card.game.toUpperCase(), W / 2, 520);

  // Carte blanche
  roundRect(ctx, 90, 600, W - 180, 760, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(42,42,42,0.12)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 20;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Résultat principal
  ctx.fillStyle = '#2A2A2A';
  ctx.font = `800 96px ${display}`;
  const headLines = wrap(ctx, card.headline, W - 300);
  let y = 760;
  headLines.slice(0, 3).forEach((l) => {
    ctx.fillText(l, W / 2, y);
    y += 110;
  });
  if (card.sub) {
    ctx.fillStyle = '#5A5A5A';
    ctx.font = `400 40px ${body}`;
    wrap(ctx, card.sub, W - 300)
      .slice(0, 3)
      .forEach((l) => {
        ctx.fillText(l, W / 2, y);
        y += 54;
      });
  }
  if (card.lines && card.lines.length) {
    y += 20;
    ctx.fillStyle = '#2A2A2A';
    ctx.font = `500 36px ${body}`;
    card.lines.slice(0, 4).forEach((l) => {
      const ls = wrap(ctx, l, W - 320);
      ctx.fillText(ls[0] + (ls.length > 1 ? '…' : ''), W / 2, y);
      y += 52;
    });
  }

  // Prénoms
  ctx.fillStyle = deep;
  ctx.font = `700 48px ${display}`;
  ctx.fillText(card.names, W / 2, 1500);

  // Pied
  ctx.fillStyle = '#5A5A5A';
  ctx.font = `400 34px ${body}`;
  ctx.fillText(card.locale === 'en' ? 'Play with your partner on mylovelab.fr/en/jeux' : 'À jouer en couple sur mylovelab.fr/jeux', W / 2, 1700);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}

/** Partage (Web Share avec fichier) ou téléchargement du PNG. Retourne 'shared' | 'downloaded' | 'failed'. */
export async function shareImage(card: ShareCard, filename = 'mylovelab-jeu.png'): Promise<'shared' | 'downloaded' | 'failed'> {
  const blob = await renderShareImage(card);
  if (!blob) return 'failed';
  const file = new File([blob], filename, { type: 'image/png' });
  try {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (typeof nav.share === 'function' && typeof nav.canShare === 'function' && nav.canShare({ files: [file] })) {
      await nav.share({ files: [file], title: card.game });
      return 'shared';
    }
  } catch (e) {
    if ((e as { name?: string })?.name === 'AbortError') return 'failed';
  }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}

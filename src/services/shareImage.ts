import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Directory, Filesystem } from '@capacitor/filesystem';

/**
 * Share cards: a verse, hadith, dua or dhikr drawn as a 1080px-wide image (4:5 or taller), the way other Quran
 * apps share. Drawn on a canvas with the app's bundled fonts, so it works offline. Native sharing goes through
 * @capacitor/share (the Android WebView has no Web Share API); in a browser it uses navigator.share or a download.
 */

export type ShareKind = 'Quran' | 'Hadith' | 'Dua' | 'Dhikr';
export type ShareTheme = 'violet' | 'night' | 'light';

export interface ShareContent {
  kind: ShareKind;
  arabic?: string;
  translation: string;
  /** e.g. "Al-Kahf 18:10" or "Sahih al-Bukhari 1" */
  reference: string;
  /** Narrator or a short line above the reference */
  note?: string;
  /** Plain text for "Share text" / "Copy text" */
  text: string;
}

export const SHARE_THEMES: { id: ShareTheme; label: string; swatch: string }[] = [
  { id: 'violet', label: 'Violet', swatch: 'linear-gradient(135deg,#9C4FE0,#5B24C2)' },
  { id: 'night', label: 'Night', swatch: 'linear-gradient(135deg,#160A3D,#3A1891)' },
  { id: 'light', label: 'Light', swatch: 'linear-gradient(135deg,#FFFFFF,#EBDDFF)' },
];

const W = 1080;
const PAD = 96;
const MIN_H = 1350;
const MAX_H = 1920;
/** Longer text than this makes no readable image. It is refused, never shortened: the sources must not be altered. */
const LIMIT_H = 6000;
export class TooLongForImage extends Error {}

interface Palette { bg: (ctx: CanvasRenderingContext2D, h: number) => void; text: string; soft: string; accent: string; rule: string; footer: string }

const PALETTES: Record<ShareTheme, Palette> = {
  violet: {
    bg: (ctx, h) => {
      const g = ctx.createLinearGradient(0, 0, W, h);
      g.addColorStop(0, '#9C4FE0'); g.addColorStop(1, '#5B24C2');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, h);
      glow(ctx, W * 0.85, h * 0.08, 520, 'rgba(223,152,250,0.45)');
      glow(ctx, W * 0.1, h * 0.95, 560, 'rgba(249,176,145,0.28)');
    },
    text: '#FFFFFF', soft: 'rgba(255,255,255,0.86)', accent: '#F9B091', rule: 'rgba(255,255,255,0.25)', footer: 'rgba(255,255,255,0.8)',
  },
  night: {
    bg: (ctx, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#160A3D'); g.addColorStop(0.6, '#2A1275'); g.addColorStop(1, '#3A1891');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, h);
      glow(ctx, W * 0.5, h * 1.05, 700, 'rgba(156,79,224,0.55)');
      stars(ctx, h, 'rgba(255,255,255,0.7)');
    },
    text: '#FFFFFF', soft: 'rgba(255,255,255,0.84)', accent: '#F9B091', rule: 'rgba(255,255,255,0.22)', footer: 'rgba(255,255,255,0.75)',
  },
  light: {
    bg: (ctx, h) => {
      const g = ctx.createLinearGradient(0, 0, W, h);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#EBDDFF');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, h);
      glow(ctx, W * 0.9, h * 0.05, 520, 'rgba(249,176,145,0.35)');
    },
    text: '#240F4F', soft: 'rgba(36,15,79,0.8)', accent: '#672CBC', rule: 'rgba(103,44,188,0.2)', footer: 'rgba(36,15,79,0.65)',
  },
};

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, LIMIT_H);
}

function stars(ctx: CanvasRenderingContext2D, h: number, color: string) {
  let s = 11;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  ctx.fillStyle = color;
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.beginPath(); ctx.arc(rnd() * W, rnd() * h * 0.5, 1.5 + rnd() * 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Four-pointed star, the app's ornament. */
function sparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
  ctx.fill();
}

/** Small arch-and-crescent mark for the footer. */
function mark(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, accent: string) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = s * 0.08; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42, y + s * 0.5);
  ctx.lineTo(x - s * 0.42, y - s * 0.05);
  ctx.quadraticCurveTo(x - s * 0.42, y - s * 0.38, x, y - s * 0.58);
  ctx.quadraticCurveTo(x + s * 0.42, y - s * 0.38, x + s * 0.42, y - s * 0.05);
  ctx.lineTo(x + s * 0.42, y + s * 0.5);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.arc(x, y - s * 0.02, s * 0.17, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(x + s * 0.07, y - s * 0.07, s * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split(/\n+/)) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
      else line = test;
    }
    if (line) lines.push(line);
  }
  return lines;
}

const AR_FONT = (px: number) => `${px}px "Amiri Quran", "Amiri", serif`;
const EN_FONT = (px: number, weight = 400) => `${weight} ${px}px Poppins, system-ui, sans-serif`;

const KIND_LABEL: Record<ShareKind, string> = { Quran: 'The Noble Quran', Hadith: 'Hadith', Dua: 'Duʿā', Dhikr: 'Dhikr' };

async function fontsReady() {
  if (typeof document === 'undefined' || !document.fonts) return;
  await Promise.all([
    document.fonts.load(AR_FONT(60), 'بسم'),
    document.fonts.load(EN_FONT(36)), document.fonts.load(EN_FONT(36, 600)), document.fonts.load(EN_FONT(36, 500)),
  ]).catch(() => undefined);
}

interface Layout { h: number; ar: string[]; en: string[]; arPx: number; enPx: number; arLh: number; enLh: number; note: string[]; noteH: number }

function layout(ctx: CanvasRenderingContext2D, c: ShareContent): Layout {
  const inner = W - PAD * 2;
  // A long hadith shares its translation only: the Arabic would crowd it out
  const arabic = c.arabic && (c.kind !== 'Hadith' || c.arabic.length <= 420) ? c.arabic : '';
  ctx.direction = 'ltr';
  ctx.font = EN_FONT(26);
  const note = c.note ? wrap(ctx, c.note, inner) : [];
  const noteH = note.length ? note.length * 38 + 12 : 0;
  const fixed = 250 /* header */ + 120 /* divider */ + 150 /* reference */ + 170 /* footer */ + noteH;
  let arPx = 66, enPx = 40;
  for (;;) {
    ctx.font = AR_FONT(arPx);
    ctx.direction = 'rtl';
    const ar = arabic ? wrap(ctx, arabic, inner) : [];
    ctx.direction = 'ltr';
    ctx.font = EN_FONT(enPx);
    const en = wrap(ctx, c.translation, inner);
    const arLh = arPx * 1.95, enLh = enPx * 1.5;
    const h = fixed + ar.length * arLh + en.length * enLh;
    if (h > LIMIT_H && enPx <= 28) throw new TooLongForImage();
    if (h <= MAX_H || enPx <= 28) return { h: Math.max(MIN_H, Math.ceil(h)), ar, en, arPx, enPx, arLh, enLh, note, noteH };
    arPx = Math.max(44, arPx - 4);
    enPx -= 2;
  }
}

export async function renderShareCard(c: ShareContent, theme: ShareTheme): Promise<HTMLCanvasElement> {
  await fontsReady();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  canvas.width = W; canvas.height = MAX_H;
  const L = layout(ctx, c);
  canvas.height = L.h;
  const p = PALETTES[theme];
  p.bg(ctx, L.h);

  // Header: ornament + kind
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'ltr';
  sparkle(ctx, W / 2, 132, 22, p.accent);
  ctx.fillStyle = p.soft; ctx.font = EN_FONT(30, 500);
  ctx.fillText(KIND_LABEL[c.kind], W / 2, 210);

  // Body, centred vertically in the space between header and reference
  const bodyH = L.ar.length * L.arLh + (L.ar.length ? 120 : 0) + L.en.length * L.enLh;
  const top = 250, bottom = L.h - 170 - 150 - L.noteH;
  let y = top + Math.max(0, (bottom - top - bodyH) / 2);

  if (L.ar.length) {
    ctx.direction = 'rtl'; ctx.fillStyle = p.text; ctx.font = AR_FONT(L.arPx);
    for (const line of L.ar) { y += L.arLh; ctx.fillText(line, W / 2, y - L.arLh * 0.3); }
    ctx.direction = 'ltr';
    // divider: rule — star — rule
    const dy = y + 60;
    ctx.strokeStyle = p.rule; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 150, dy); ctx.lineTo(W / 2 - 34, dy); ctx.moveTo(W / 2 + 34, dy); ctx.lineTo(W / 2 + 150, dy); ctx.stroke();
    sparkle(ctx, W / 2, dy, 13, p.accent);
    y += 120;
  }

  ctx.fillStyle = p.soft; ctx.font = EN_FONT(L.enPx);
  for (const line of L.en) { y += L.enLh; ctx.fillText(line, W / 2, y - L.enLh * 0.28); }

  // Narrator and reference
  let ry = L.h - 170 - 60;
  ctx.fillStyle = p.soft; ctx.font = EN_FONT(26);
  L.note.forEach((line, i) => ctx.fillText(line, W / 2, ry - 50 - (L.note.length - 1 - i) * 38));
  ctx.fillStyle = p.accent; ctx.font = EN_FONT(36, 600);
  ctx.fillText(c.reference, W / 2, ry);

  // Footer
  ry = L.h - 78;
  ctx.font = EN_FONT(28, 500);
  const label = 'My Deen Companion';
  const tw = ctx.measureText(label).width;
  const mx = W / 2 - tw / 2 - 30;
  mark(ctx, mx, ry - 12, 44, p.footer, p.accent);
  ctx.fillStyle = p.footer; ctx.textAlign = 'left';
  ctx.fillText(label, mx + 34, ry);

  return canvas;
}

const fileName = (c: ShareContent) => `my-deen-${c.kind.toLowerCase()}-${c.reference.replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}.png`;
const base64Of = (canvas: HTMLCanvasElement) => canvas.toDataURL('image/png').split(',')[1];
const blobOf = (canvas: HTMLCanvasElement) => new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not make the image'))), 'image/png'));

export type ShareResult = 'shared' | 'saved' | 'copied' | 'cancelled' | 'failed';

const isCancel = (e: unknown) => /cancel|abort|dismiss/i.test(String((e as Error)?.message ?? e)) || (e as Error)?.name === 'AbortError';

export async function shareCardImage(c: ShareContent, canvas: HTMLCanvasElement): Promise<ShareResult> {
  const name = fileName(c);
  try {
    if (Capacitor.isNativePlatform()) {
      const { uri } = await Filesystem.writeFile({ path: name, data: base64Of(canvas), directory: Directory.Cache });
      await Share.share({ title: c.reference, files: [uri], dialogTitle: 'Share image' });
      return 'shared';
    }
    const file = new File([await blobOf(canvas)], name, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: c.reference });
      return 'shared';
    }
    return downloadCardImage(c, canvas);
  } catch (e) {
    return isCancel(e) ? 'cancelled' : 'failed';
  }
}

export async function downloadCardImage(c: ShareContent, canvas: HTMLCanvasElement): Promise<ShareResult> {
  const name = fileName(c);
  try {
    if (Capacitor.isNativePlatform()) {
      await Filesystem.writeFile({ path: `My Deen Companion/${name}`, data: base64Of(canvas), directory: Directory.Documents, recursive: true });
      return 'saved';
    }
    const url = URL.createObjectURL(await blobOf(canvas));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return 'saved';
  } catch {
    return 'failed';
  }
}

/** Shares plain text: the native share sheet in the app, navigator.share in a browser, else copies it. */
export async function shareText(text: string, title: string): Promise<ShareResult> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title, text, dialogTitle: 'Share' });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ title, text });
      return 'shared';
    }
  } catch (e) {
    if (isCancel(e)) return 'cancelled';
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

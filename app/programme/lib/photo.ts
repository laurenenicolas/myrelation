/**
 * Photo de profil : tout se passe dans le navigateur.
 *
 * L'image choisie est recadrée au carré (centré), réduite à AVATAR_SIZE px et
 * ré-encodée en JPEG léger, puis stockée en data URL dans le store du
 * programme (localStorage). Rien n'est envoyé à un serveur.
 */

export const AVATAR_SIZE = 256;
const MAX_INPUT_BYTES = 20 * 1024 * 1024; // 20 Mo : au-delà, on refuse poliment

export type PhotoError = 'not_image' | 'too_big' | 'decode' | 'unsupported';

export class PhotoImportError extends Error {
  code: PhotoError;
  constructor(code: PhotoError) {
    super(code);
    this.code = code;
  }
}

export function photoErrorMessage(code: PhotoError): string {
  switch (code) {
    case 'not_image':
      return 'Ce fichier n’est pas une image. Choisis une photo (JPG, PNG, HEIC, WebP…).';
    case 'too_big':
      return 'Cette image est trop lourde (plus de 20 Mo). Choisis-en une plus légère.';
    case 'unsupported':
      return 'Ton navigateur ne sait pas lire ce format d’image. Essaie avec un JPG ou un PNG.';
    default:
      return 'Impossible de lire cette image. Essaie avec une autre photo.';
  }
}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  // createImageBitmap applique l'orientation EXIF (photos de téléphone) quand
  // le navigateur le supporte ; sinon on passe par un <img>, que les
  // navigateurs récents orientent aussi correctement.
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    } catch {
      /* on retombe sur <img> ci-dessous */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new PhotoImportError('unsupported'));
      img.src = url;
    });
  } finally {
    // L'URL n'est plus nécessaire une fois l'image décodée (ou en échec).
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

/**
 * Transforme un fichier image en data URL carrée et légère, prête à être
 * stockée dans le profil.
 */
export async function fileToAvatarDataUrl(file: File, size = AVATAR_SIZE): Promise<string> {
  if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) {
    throw new PhotoImportError('not_image');
  }
  if (file.size > MAX_INPUT_BYTES) throw new PhotoImportError('too_big');

  let source: ImageBitmap | HTMLImageElement;
  try {
    source = await decode(file);
  } catch (e) {
    if (e instanceof PhotoImportError) throw e;
    throw new PhotoImportError('decode');
  }

  const w = 'naturalWidth' in source ? source.naturalWidth : source.width;
  const h = 'naturalHeight' in source ? source.naturalHeight : source.height;
  if (!w || !h) throw new PhotoImportError('decode');

  // Recadrage carré centré (comme un avatar classique).
  const side = Math.min(w, h);
  const sx = Math.round((w - side) / 2);
  const sy = Math.round((h - side) / 2);
  const out = Math.min(size, side);

  const canvas = document.createElement('canvas');
  canvas.width = out;
  canvas.height = out;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new PhotoImportError('decode');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // Fond blanc : les PNG transparents deviennent propres une fois en JPEG.
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, out, out);
  ctx.drawImage(source, sx, sy, side, side, 0, 0, out, out);
  if ('close' in source) source.close();

  const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
  if (!dataUrl.startsWith('data:image/jpeg')) throw new PhotoImportError('decode');
  return dataUrl;
}

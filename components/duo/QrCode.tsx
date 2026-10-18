'use client';
import { useMemo } from 'react';
import { encodeQr, qrSvgPath } from '../../lib/duo/qr';

/** QR code en SVG (modules sombres sur fond blanc, marge de 2 modules). */
export function QrCode({ text, size = 180, label }: { text: string; size?: number; label: string }) {
  const svg = useMemo(() => {
    try {
      const modules = encodeQr(text);
      return { n: modules.length, d: qrSvgPath(modules) };
    } catch {
      return null;
    }
  }, [text]);
  if (!svg) return null;
  const margin = 2;
  const vb = svg.n + margin * 2;
  return (
    <svg
      className="du-qr"
      width={size}
      height={size}
      viewBox={`0 0 ${vb} ${vb}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      data-qr-text={text}
    >
      <rect width={vb} height={vb} fill="#fff" />
      <path d={svg.d} fill="#2A2422" transform={`translate(${margin} ${margin})`} />
    </svg>
  );
}

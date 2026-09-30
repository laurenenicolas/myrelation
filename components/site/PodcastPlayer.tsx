'use client';
import { useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';

const STR = {
  fr: {
    listen: 'Écouter ici',
    via: (via: string) => ` · lecteur ${via}, chargé au clic`,
    iframeTitle: (via: string, title: string) => `Lecteur ${via} : ${title}`,
  },
  en: {
    listen: 'Listen here',
    via: (via: string) => ` · ${via} player, loaded on click`,
    iframeTitle: (via: string, title: string) => `${via} player: ${title}`,
  },
};

/**
 * Lecteur officiel (Spotify ou Apple Podcasts) chargé uniquement au clic :
 * la page reste légère et aucun cookie tiers n'est posé tant que le visiteur
 * n'a pas choisi d'écouter.
 */
export function PodcastPlayer({ provider, id, title }: { provider: 'spotify' | 'apple'; id: string; title: string }) {
  const [open, setOpen] = useState(false);
  const s = pick(STR, useLocale());
  const via = provider === 'spotify' ? 'Spotify' : 'Apple Podcasts';
  const src =
    provider === 'spotify'
      ? `https://open.spotify.com/embed/show/${id}?utm_source=generator&theme=0`
      : `https://embed.podcasts.apple.com/fr/podcast/id${id}?theme=light`;
  const height = provider === 'spotify' ? 232 : 450;

  if (!open) {
    return (
      <button type="button" className="podcast-play" onClick={() => setOpen(true)}>
        <span className="podcast-play-icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        </span>
        <span>
          {s.listen}
          <span className="podcast-play-via">{s.via(via)}</span>
        </span>
      </button>
    );
  }

  return (
    <iframe
      title={s.iframeTitle(via, title)}
      src={src}
      width="100%"
      height={height}
      style={{ border: 0, borderRadius: 12 }}
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    />
  );
}

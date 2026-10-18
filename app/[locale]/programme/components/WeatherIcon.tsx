/**
 * Icônes de la météo relationnelle (clés 0 à 5, voir lib/meteo.ts), partagées
 * par l'accueil du programme et l'espace Duo.
 */
export function WeatherIcon({ idx }: { idx: number }) {
  const icons = [
    <svg key="0" viewBox="0 0 24 24" fill="none" stroke="#E0A93B" strokeWidth="2">
      <circle cx="12" cy="12" r="4.5" />
      <path
        d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        strokeLinecap="round"
      />
    </svg>,
    <svg key="1" viewBox="0 0 24 24" fill="none" stroke="#D9A23C" strokeWidth="2">
      <circle cx="9" cy="8" r="3" />
      <path d="M9 2.5v1.5M3.5 8H5M3.6 4.1l1 1M14.4 4.1l-1 1" strokeLinecap="round" />
      <path
        d="M18 20a3 3 0 0 0 0-6 4 4 0 0 0-7.7 1A2.6 2.6 0 0 0 10 20z"
        stroke="#B6AE9F"
        strokeLinejoin="round"
      />
    </svg>,
    <svg key="2" viewBox="0 0 24 24" fill="none" stroke="#C99A2E" strokeWidth="2">
      <circle cx="8" cy="9" r="3.2" />
      <path d="M8 3.5v1.5M3.5 9H5M2.6 4.6l1 1" strokeLinecap="round" />
      <path
        d="M17.5 19a3.5 3.5 0 0 0 0-7 4.5 4.5 0 0 0-8.7 1.2A3 3 0 0 0 9 19z"
        stroke="#9AA6B0"
        strokeLinejoin="round"
      />
    </svg>,
    <svg key="3" viewBox="0 0 24 24" fill="none" stroke="#8C9AA6" strokeWidth="2">
      <path
        d="M17.5 18a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 8 18z"
        strokeLinejoin="round"
      />
    </svg>,
    <svg key="4" viewBox="0 0 24 24" fill="none" stroke="#7E8794" strokeWidth="2">
      <path
        d="M17.5 15a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 8 15z"
        strokeLinejoin="round"
      />
      <path
        d="M12 14l-2 4h3l-1.5 3.5"
        stroke="#C2683F"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>,
    <svg key="5" viewBox="0 0 24 24" fill="none" stroke="#8893A0" strokeWidth="2">
      <path
        d="M17.5 15a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 8 15z"
        strokeLinejoin="round"
      />
      <path
        d="M9 18l-1 3M13 18l-1 3M16 18l-1 3"
        stroke="#5E7E9B"
        strokeLinecap="round"
      />
    </svg>,
  ];
  return icons[idx] ?? icons[2];
}

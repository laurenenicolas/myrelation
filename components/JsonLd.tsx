/**
 * Bloc de données structurées schema.org (JSON-LD).
 * Usage : <JsonLd data={{ '@context': 'https://schema.org', '@type': ..., ... }} />
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

import 'dotenv/config';
import fetch from 'node-fetch';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

async function main() {
  const res = await fetch(`${BASE}/api/weekly-feed`, { cache: 'no-store' as any });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to load weekly-feed: ${res.status} ${text}`);
  }
  const items: Array<{ openalex_id: string }> = await res.json();
  let ok = 0;
  for (const w of items) {
    const r = await fetch(`${BASE}/api/cover/${encodeURIComponent(w.openalex_id)}`, { cache: 'no-store' as any });
    if (r.ok) ok++;
  }
  console.log(`Warmed ${ok}/${items.length} covers`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
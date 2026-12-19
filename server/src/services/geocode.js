// OpenStreetMap Nominatim reverse geocoding proxy with caching & 1 req/s rate limiting.
const cache = new Map();
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
let lastRequestAt = 0;

function cacheKey(lat, lng) {
  return `${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`;
}

async function waitForRateLimit() {
  const now = Date.now();
  const elapsed = now - lastRequestAt;
  if (elapsed < 1050) {
    await new Promise((res) => setTimeout(res, 1050 - elapsed));
  }
  lastRequestAt = Date.now();
}

export async function reverseGeocodeCoords(lat, lng) {
  const key = cacheKey(lat, lng);
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  await waitForRateLimit();

  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "CivicCare-SIH25031/1.0 (contact@civiccare.local)",
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Nominatim responded with ${res.status}`);
  }

  const data = await res.json();
  const addr = data.address || {};
  const ward = addr.suburb || addr.neighbourhood || addr.city_district || "";
  const value = {
    address: data.display_name || `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`,
    ward,
    city: addr.city || addr.town || addr.village || "Ranchi",
    postcode: addr.postcode || "",
  };

  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
}

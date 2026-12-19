const STOP_WORDS = new Set([
  "the", "and", "near", "for", "with", "that", "this", "from", "are", "was", "has", "have",
  "been", "not", "very", "there", "here", "our", "your", "into", "over", "after", "since",
  "ke", "ka", "ki", "ko", "se", "me", "hai", "hain", "aur", "par", "nahi",
]);

// Haversine distance in meters between two lat/lng coordinates.
export function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function tokenize(text = "") {
  return new Set(
    String(text)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
  );
}

export function jaccardSimilarity(textA, textB) {
  const a = tokenize(textA);
  const b = tokenize(textB);
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function findCandidateDuplicates({ candidates, category, lat, lng, title = "", description = "", radiusMeters = 50, minSimilarity = 0.2 }) {
  const queryText = `${title} ${description}`;
  return candidates
    .filter((issue) => issue.category === category && issue.status !== "Resolved" && !issue.isHidden)
    .map((issue) => {
      const iLat = issue.location?.lat;
      const iLng = issue.location?.lng;
      const distanceMeters =
        typeof iLat === "number" && typeof iLng === "number" && typeof lat === "number" && typeof lng === "number"
          ? Math.round(haversineMeters(lat, lng, iLat, iLng))
          : Infinity;
      const similarity = jaccardSimilarity(queryText, `${issue.title} ${issue.description}`);
      return { issue, distanceMeters, similarity: Number(similarity.toFixed(2)) };
    })
    .filter((item) => item.distanceMeters <= radiusMeters && item.similarity >= minSimilarity)
    .sort((a, b) => a.distanceMeters - b.distanceMeters || b.similarity - a.similarity)
    .slice(0, 5);
}

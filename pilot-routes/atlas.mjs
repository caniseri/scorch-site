// Screen coordinates for the Natural Earth basemap, plus label positions
// for full names on wide displays and compact city codes on phones.
export const labels = {
  "San Francisco": ["SF", 8, 17, 10, 19],
  Chicago: ["CHI", 19, 8, 29, 11],
  Boston: ["BOS", 30, 10, 48, 11],
  "New York City": ["NYC", 30, 50, 28, 63],
  Miami: ["MIA", 16, 60, 10, 72],
  London: ["LON", 41, 11, 67, 11],
  Berlin: ["BER", 54, 10, 73, 32],
  Paris: ["PAR", 43, 43, 46, 57],
  Istanbul: ["IST", 59, 46, 64, 60],
  Tokyo: ["TYO", 88, 13, 90, 15],
  Sydney: ["SYD", 84, 90, 76, 86],
};

export function nearestCity(features, lat, lon) {
  let nearest = null;
  let best = 50;
  const rad = Math.PI / 180;
  for (const feature of features) {
    const [x, y] = feature.geometry.coordinates[0];
    const haversine =
      Math.sin(((lat - y) * rad) / 2) ** 2 +
      Math.cos(lat * rad) *
        Math.cos(y * rad) *
        Math.sin(((lon - x) * rad) / 2) ** 2;
    const distance = 12742 * Math.asin(Math.sqrt(haversine));
    if (distance <= best) {
      best = distance;
      nearest = feature.properties.city;
    }
  }
  return nearest;
}

// Local tangent projection, north up. Keep all vertices, including repeated laps.
export function outline(line) {
  const cos = Math.cos((line[0][1] * Math.PI) / 180);
  const x = line.map(([lon]) => lon * cos);
  const y = line.map(([, lat]) => -lat);
  const minX = Math.min(...x),
    minY = Math.min(...y);
  const width = Math.max(...x) - minX,
    height = Math.max(...y) - minY;
  const scale = Math.min(296 / width, 196 / height);
  const points = line.map((_, i) => [
    160 + (x[i] - minX - width / 2) * scale,
    110 + (y[i] - minY - height / 2) * scale,
  ]);
  const first = points[0],
    last = points.at(-1);
  const close = Math.hypot(first[0] - last[0], first[1] - last[1]) < 20;
  return { points, first, last, close };
}

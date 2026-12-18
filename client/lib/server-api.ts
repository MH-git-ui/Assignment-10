export function serverApiUrl(path: string) {
  return new URL(path, process.env.PIXELMART_API_URL || "http://127.0.0.1:5000");
}

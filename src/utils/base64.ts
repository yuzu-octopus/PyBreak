export function utf8ToBase64(str: string): string {
  return btoa(String.fromCharCode(...new Uint8Array(new TextEncoder().encode(str))));
}

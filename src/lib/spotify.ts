export function parseSpotifyResource(
  input: string
): { type: "track" | "album" | "playlist"; id: string; cleanUrl: string; embedUrl: string } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match spotify:track:ID
  const uriMatch = trimmed.match(/^spotify:(track|album|playlist):([a-zA-Z0-9]+)$/);
  if (uriMatch) {
    const [, type, id] = uriMatch as [string, "track" | "album" | "playlist", string];
    return {
      type,
      id,
      cleanUrl: `https://open.spotify.com/${type}/${id}`,
      embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&autoplay=1`,
    };
  }

  // Match https://open.spotify.com/(intl-xx/)?(track|album|playlist)/ID
  const urlMatch = trimmed.match(
    /https?:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/([a-zA-Z0-9]+)/
  );
  if (urlMatch) {
    const [, type, id] = urlMatch as [string, "track" | "album" | "playlist", string];
    return {
      type,
      id,
      cleanUrl: `https://open.spotify.com/${type}/${id}`,
      embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&autoplay=1`,
    };
  }

  return null;
}

export function isSpotifyMusic(musicValue: string): boolean {
  return parseSpotifyResource(musicValue) !== null;
}

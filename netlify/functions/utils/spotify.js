const TOKEN_URL = "https://accounts.spotify.com/api/token";
const SEARCH_URL = "https://api.spotify.com/v1/search";

let cachedToken = null;
let tokenExpires = 0;

async function getToken() {
  const clientId = (process.env.SPOTIFY_CLIENT_ID || "").trim();
  const clientSecret = (process.env.SPOTIFY_CLIENT_SECRET || "").trim();
  if (!clientId || !clientSecret) return null;

  if (cachedToken && Date.now() < tokenExpires) return cachedToken;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization:
        "Basic " +
        Buffer.from(clientId + ":" + clientSecret).toString("base64"),
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) return null;
  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpires = Date.now() + (data.expires_in - 60) * 1000;
  return cachedToken;
}

export async function searchArtists(query, limit = 10) {
  const token = await getToken();
  if (!token) return [];

  const url = `${SEARCH_URL}?${new URLSearchParams({ q: query, type: "artist", limit: String(limit) })}`;
  const res = await fetch(url, {
    headers: { Authorization: "Bearer " + token },
  });

  if (!res.ok) return [];
  const data = await res.json();
  const items = data.artists?.items || [];

  return items.map((a) => ({
    id: a.id,
    name: a.name || "",
    imageUrl: a.images?.[0]?.url || "",
  }));
}

export async function getArtistTopTracks(artistId, market = "US") {
  const token = await getToken();
  if (!token) return { tracks: [], error: "No credentials" };
  if (!artistId?.trim()) return { tracks: [], error: "Missing artist ID" };

  const url = `https://api.spotify.com/v1/artists/${encodeURIComponent(artistId)}/top-tracks?${new URLSearchParams({ market })}`;
  const res = await fetch(url, {
    headers: { Authorization: "Bearer " + token },
  });

  if (!res.ok)
    return { tracks: [], error: "Spotify API error: " + res.status };

  const data = await res.json();
  const tracks = (data.tracks || []).map((t) => ({
    id: t.id,
    name: t.name || "",
    preview_url: t.preview_url || "",
    external_url: t.external_urls?.spotify || "",
  }));

  return { tracks, error: null };
}

import { getArtistTopTracks } from "./utils/spotify.js";
import { JSON_HEADERS } from "./utils/auth.js";

const DEMO_AUDIO_URL =
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

const DEMO_TRACKS = [
  { name: "Demo Track 1", preview_url: DEMO_AUDIO_URL, external_url: "", download_url: "/api/demo-audio" },
  { name: "Demo Track 2", preview_url: DEMO_AUDIO_URL, external_url: "", download_url: "/api/demo-audio" },
  { name: "Demo Track 3", preview_url: DEMO_AUDIO_URL, external_url: "", download_url: "/api/demo-audio" },
];

export const handler = async (event) => {
  const artistId = event.queryStringParameters?.id || "";
  if (!artistId.trim()) {
    return {
      statusCode: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({ tracks: DEMO_TRACKS, error: "Missing artist ID" }),
    };
  }

  const { tracks, error } = await getArtistTopTracks(artistId);
  if (error) {
    return {
      statusCode: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({ tracks: DEMO_TRACKS, error }),
    };
  }

  return {
    statusCode: 200,
    headers: JSON_HEADERS,
    body: JSON.stringify({ tracks }),
  };
};

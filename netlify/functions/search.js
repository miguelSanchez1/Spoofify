import { searchArtists } from "./utils/spotify.js";
import { JSON_HEADERS } from "./utils/auth.js";

export const handler = async (event) => {
  const q = (event.queryStringParameters?.q || "").trim();
  if (!q) {
    return {
      statusCode: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({ artists: [], fallback: true }),
    };
  }

  const artists = await searchArtists(q, 10);
  if (artists.length > 0) {
    return {
      statusCode: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({ artists, fallback: false }),
    };
  }

  return {
    statusCode: 200,
    headers: JSON_HEADERS,
    body: JSON.stringify({ artists: [], fallback: true }),
  };
};

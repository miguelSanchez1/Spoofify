import os
import time
import requests

TOKEN_URL = "https://accounts.spotify.com/api/token"
SEARCH_URL = "https://api.spotify.com/v1/search"

_cached_token = None
_token_expires = 0


def _get_token():
    global _cached_token, _token_expires
    client_id = (os.environ.get("SPOTIFY_CLIENT_ID") or "").strip()
    client_secret = (os.environ.get("SPOTIFY_CLIENT_SECRET") or "").strip()
    if not client_id or not client_secret:
        print("[Spotify] No credentials: set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env")
        return None
    if _cached_token and time.time() < _token_expires:
        return _cached_token
    r = requests.post(
        TOKEN_URL,
        data={"grant_type": "client_credentials"},
        auth=(client_id, client_secret),
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        timeout=10,
    )
    if r.status_code != 200:
        print("[Spotify] Token failed:", r.status_code, r.text[:200])
        return None
    data = r.json()
    _cached_token = data.get("access_token")
    _token_expires = time.time() + (data.get("expires_in", 3600) - 60)
    return _cached_token


def search_artists(query, limit=20):
    token = _get_token()
    if not token:
        return []
    r = requests.get(
        SEARCH_URL,
        params={"q": query, "type": "artist", "limit": 10},
        headers={"Authorization": "Bearer " + token},
        timeout=10,
    )
    if r.status_code != 200:
        print("[Spotify] Search failed:", r.status_code, r.text[:200])
        return []
    data = r.json()
    items = data.get("artists", {}).get("items", [])
    result = []
    for a in items:
        name = a.get("name", "")
        images = a.get("images") or []
        image_url = (images[0]["url"] if images else "") or ""
        result.append({"id": a.get("id"), "name": name, "imageUrl": image_url})
    return result


def get_artist_top_tracks(artist_id, market="US"):
    token = _get_token()
    artist_id = (artist_id or "").strip()
    if not token:
        print("[Spotify] Top tracks: no token")
        return [], "No credentials"
    if not artist_id:
        print("[Spotify] Top tracks: empty artist_id")
        return [], "Missing artist ID"
    url = "https://api.spotify.com/v1/artists/" + artist_id + "/top-tracks"
    r = requests.get(
        url,
        params={"market": market},
        headers={"Authorization": "Bearer " + token},
        timeout=10,
    )
    if r.status_code != 200:
        msg = r.text[:300] if r.text else "No response body"
        print("[Spotify] Top tracks failed:", r.status_code, msg)
        return [], "Spotify API error: " + str(r.status_code)
    data = r.json()
    items = data.get("tracks", [])
    result = []
    for t in items:
        result.append({
            "id": t.get("id"),
            "name": t.get("name", ""),
            "preview_url": t.get("preview_url") or "",
            "external_url": t.get("external_urls", {}).get("spotify", ""),
        })
    print("[Spotify] Top tracks for", artist_id, ":", len(result), "tracks")
    return result, None

"""
LyricVision Local Server + Musixmatch Synced Lyrics Proxy
Run: python server.py
Serves the visualizer on http://127.0.0.1:8888/ and provides
/api/lyrics?track=...&artist=...&duration=... using Musixmatch.
"""

import asyncio
import http.server
import http.cookiejar
import json
import os
import re
import socketserver
import sys
import time
import unicodedata
import urllib.parse
import urllib.request

PORT = 8888
# Set this to your GitHub repo "username/repo-name" to enable automatic updates
UPDATE_REPO = "ramadhanush/AuraSync"
UPDATE_BRANCH = "main"
MXM_BASE = "https://apic-desktop.musixmatch.com/ws/1.1/"
MXM_APP_ID = "web-desktop-app-v1.0"

# Cookie jar & cached Musixmatch usertoken
_cj = http.cookiejar.CookieJar()
_opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(_cj))
_opener.addheaders = [
    ("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"),
    ("Accept", "application/json"),
    ("Origin", "https://www.musixmatch.com"),
    ("Referer", "https://www.musixmatch.com/"),
]

_token_cache = {"token": None, "expires": 0.0}


def _mxm_get(method, params, retries=1):
    qs = urllib.parse.urlencode(params)
    url = f"{MXM_BASE}{method}?{qs}"
    req = urllib.request.Request(url)
    with _opener.open(req, timeout=8) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    header = data.get("message", {}).get("header", {})
    if header.get("status_code") == 401 and retries > 0:
        _token_cache["token"] = None
        token = _get_mxm_token(force=True)
        if token:
            params["usertoken"] = token
            return _mxm_get(method, params, retries=0)
    return data


def _get_mxm_token(force=False):
    now = time.time()
    if not force and _token_cache["token"] and now < _token_cache["expires"]:
        return _token_cache["token"]
    try:
        data = _mxm_get("token.get", {"app_id": MXM_APP_ID}, retries=0)
        token = data.get("message", {}).get("body", {}).get("user_token")
        if token and token != "UpgradeOnlyUpgradeOnlyUpgradeOnlyUpgradeOnly":
            _token_cache["token"] = token
            _token_cache["expires"] = now + 550
            return token
    except Exception as e:
        print(f"[MXM] token.get failed: {e}")
    return None


def _clean_title(title):
    t = re.sub(r"\s*[\(\[].*?(?:feat|ft|from|remaster|live|version|edit|mix|ost|bonus).*?[\)\]]", "", title, flags=re.I)
    t = re.sub(r"\s*-\s*(?:remaster|live|single|radio|acoustic|deluxe).*$", "", t, flags=re.I)
    return t.strip() or title


def _primary_artist(artist):
    return re.split(r"\s*(?:,|&|feat\.|ft\.|x)\s*", artist, maxsplit=1, flags=re.I)[0].strip() or artist


def _fetch_mxm_lyrics_for_track(token, track):
    track_id = track.get("track_id")
    if not track_id:
        return None

    # Try RichSync (true word-by-word timestamps)
    if track.get("has_richsync"):
        try:
            rs_data = _mxm_get("track.richsync.get", {
                "app_id": MXM_APP_ID,
                "usertoken": token,
                "track_id": track_id,
                "format": "json",
            })
            rs_body = rs_data.get("message", {}).get("body", {}).get("richsync", {})
            rs_raw = rs_body.get("richsync_body")
            if rs_raw:
                return {
                    "source": "Musixmatch (word-sync)",
                    "type": "richsync",
                    "richsync": json.loads(rs_raw) if isinstance(rs_raw, str) else rs_raw,
                }
        except Exception as e:
            print(f"[MXM] richsync failed: {e}")

    # Try Subtitle (official synced LRC)
    if track.get("has_subtitles"):
        try:
            sub_data = _mxm_get("track.subtitle.get", {
                "app_id": MXM_APP_ID,
                "usertoken": token,
                "track_id": track_id,
                "subtitle_format": "lrc",
                "format": "json",
            })
            sub_body = sub_data.get("message", {}).get("body", {}).get("subtitle", {})
            lrc = sub_body.get("subtitle_body")
            if lrc:
                return {
                    "source": "Musixmatch",
                    "type": "lrc",
                    "lrc": lrc,
                }
        except Exception as e:
            print(f"[MXM] subtitle failed: {e}")

    return None


def fetch_musixmatch(track_name, artist_name, duration_sec=None):
    token = _get_mxm_token()
    if not token:
        return None

    clean_t = _clean_title(track_name)
    prim_a = _primary_artist(artist_name)

    # 1. Exact matcher.track.get (raw, then cleaned)
    for qt, qa in ((track_name, artist_name), (clean_t, prim_a)):
        match_params = {
            "app_id": MXM_APP_ID,
            "usertoken": token,
            "q_track": qt,
            "q_artist": qa,
            "format": "json",
        }
        if duration_sec:
            match_params["f_subtitle_length"] = int(duration_sec)
            match_params["f_subtitle_length_max_deviation"] = 10
        try:
            m_data = _mxm_get("matcher.track.get", match_params)
            track = m_data.get("message", {}).get("body", {}).get("track")
            if track:
                res = _fetch_mxm_lyrics_for_track(token, track)
                if res:
                    return res
        except Exception as e:
            print(f"[MXM] matcher.track.get failed: {e}")

    # 2. Fallback: track.search (catches soundtrack / remix / multi-artist differences)
    try:
        s_data = _mxm_get("track.search", {
            "app_id": MXM_APP_ID,
            "usertoken": token,
            "q_track": clean_t,
            "q_artist": prim_a,
            "f_has_lyrics": 1,
            "s_track_rating": "desc",
            "page_size": 5,
            "format": "json",
        })
        track_list = s_data.get("message", {}).get("body", {}).get("track_list", [])
        for item in track_list:
            tr = item.get("track") or {}
            res = _fetch_mxm_lyrics_for_track(token, tr)
            if res:
                return res
    except Exception as e:
        print(f"[MXM] track.search failed: {e}")

    return None


_CN_CREDIT_RE = re.compile(
    r"^\s*(?:作词|作曲|编曲|制作人|混音|母带|录音|吉他|贝斯|鼓|和声|监制|出品|发行|统筹|策划|企划|文案|封面|演唱|原唱|词|曲)\s*[:：]",
    re.I
)


def _clean_lrc_credits(lrc_text):
    cleaned = []
    for line in lrc_text.splitlines():
        # Strip timestamp prefix to check text
        body = re.sub(r"^(?:\[\d{1,3}:\d{2}[.:]\d{1,3}\])+", "", line).strip()
        if _CN_CREDIT_RE.match(body):
            continue
        cleaned.append(line)
    return "\n".join(cleaned)


def fetch_netease_lrc(track_name, artist_name):
    """Last-resort synced-lyrics fallback using NetEase Cloud Music."""
    clean_t = _clean_title(track_name)
    prim_a = _primary_artist(artist_name)
    q = f"{clean_t} {prim_a}".strip()
    try:
        qs = urllib.parse.urlencode({"s": q, "type": 1, "limit": 5, "offset": 0})
        req = urllib.request.Request(
            f"https://music.163.com/api/search/get?{qs}",
            headers={"User-Agent": "Mozilla/5.0", "Referer": "https://music.163.com/"}
        )
        with urllib.request.urlopen(req, timeout=4) as resp:
            s_data = json.loads(resp.read().decode("utf-8"))
        songs = s_data.get("result", {}).get("songs", [])
        for song in songs[:2]:
            sid = song.get("id")
            if not sid:
                continue
            l_req = urllib.request.Request(
                f"https://music.163.com/api/song/lyric?id={sid}&lv=1&kv=1&tv=-1",
                headers={"User-Agent": "Mozilla/5.0", "Referer": "https://music.163.com/"}
            )
            with urllib.request.urlopen(l_req, timeout=4) as l_resp:
                l_data = json.loads(l_resp.read().decode("utf-8"))
            lrc = _clean_lrc_credits(l_data.get("lrc", {}).get("lyric", ""))
            if lrc and re.search(r"\[\d{1,2}:\d{2}", lrc):
                return {"source": "NetEase", "type": "lrc", "lrc": lrc}
    except Exception as e:
        print(f"[NetEase] fallback failed: {e}")
    return None


# ── Universal Romanization (Non-English -> English Spelling) ─────────────────

_INDIC_VOWELS = {
    "A": "a", "AA": "aa", "I": "i", "II": "ee", "U": "u", "UU": "oo",
    "VOCALIC R": "ri", "E": "e", "EE": "ee", "AI": "ai", "O": "o", "OO": "oo", "AU": "au",
    "SHORT E": "e", "SHORT O": "o", "CANDRA E": "ae", "CANDRA O": "aw",
}

_INDIC_CONSONANTS = {
    "KA": "k", "KHA": "kh", "GA": "g", "GHA": "gh", "NGA": "ng",
    "CA": "ch", "CHA": "chh", "JA": "j", "JHA": "jh", "NYA": "ny",
    "TTA": "t", "TTHA": "th", "DDA": "d", "DDHA": "dh", "NNA": "n",
    "TA": "t", "THA": "th", "DA": "d", "DHA": "dh", "NA": "n", "NNNA": "n",
    "PA": "p", "PHA": "ph", "BA": "b", "BHA": "bh", "MA": "m",
    "YA": "y", "RA": "r", "RRA": "r", "LA": "l", "LLA": "l", "LLLA": "zh",
    "VA": "v", "SHA": "sh", "SSA": "sh", "SA": "s", "HA": "h",
    "QA": "q", "KHHA": "kh", "GHHA": "gh", "ZA": "z", "DDDHA": "d", "RHA": "rh", "FA": "f", "YYA": "y",
}

_HANGUL_LEAD = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"]
_HANGUL_VOWEL = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"]
_HANGUL_TAIL = ["", "k", "k", "ks", "n", "nj", "nh", "d", "l", "lk", "lm", "lb", "ls", "lt", "lp", "lh", "m", "p", "ps", "s", "ss", "ng", "j", "ch", "k", "t", "p", "h"]


def _has_non_latin_letters(text):
    for ch in text:
        if ch.isalpha() and ord(ch) > 0x024F:
            return True
    return False


def _offline_romanize_line(text):
    """Fallback offline transliterator for Indic (Hindi, Telugu, Tamil, etc.),
    Hangul, Kana, Cyrillic, Greek, Arabic, and Thai using Unicode names."""
    out = []
    n = len(text)
    i = 0
    while i < n:
        ch = text[i]
        cp = ord(ch)

        if cp <= 0x024F:
            out.append(ch)
            i += 1
            continue

        # Hangul syllable decomposition
        if 0xAC00 <= cp <= 0xD7A3:
            s_idx = cp - 0xAC00
            l = s_idx // 588
            v = (s_idx % 588) // 28
            t = s_idx % 28
            out.append(_HANGUL_LEAD[l] + _HANGUL_VOWEL[v] + _HANGUL_TAIL[t])
            i += 1
            continue

        uname = unicodedata.name(ch, "")
        if not uname:
            i += 1
            continue

        # Indic abugida handling (Devanagari, Telugu, Tamil, Kannada, Malayalam, Bengali, Gujarati, Gurmukhi, Oriya)
        if " LETTER " in uname and any(s in uname for s in (
            "DEVANAGARI", "TELUGU", "TAMIL", "KANNADA", "MALAYALAM",
            "BENGALI", "GUJARATI", "GURMUKHI", "ORIYA"
        )):
            part = uname.split(" LETTER ", 1)[1]
            if part in _INDIC_CONSONANTS:
                base = _INDIC_CONSONANTS[part]
                # Check next char for virama/halant or vowel sign
                nxt_name = unicodedata.name(text[i + 1], "") if i + 1 < n else ""
                if "SIGN VIRAMA" in nxt_name or "VOWEL SIGN" in nxt_name:
                    out.append(base)
                else:
                    # Inherent 'a' (omit at very end of word for Hindi-like feel only if >1 char? Keep 'a' for clarity across Indic)
                    out.append(base + "a")
                i += 1
                continue
            elif part in _INDIC_VOWELS:
                out.append(_INDIC_VOWELS[part])
                i += 1
                continue

        if "VOWEL SIGN " in uname:
            part = uname.split("VOWEL SIGN ", 1)[1]
            out.append(_INDIC_VOWELS.get(part, ""))
            i += 1
            continue

        if "SIGN VIRAMA" in uname or "SIGN NUKTA" in uname:
            i += 1
            continue

        if "SIGN ANUSVARA" in uname or "SIGN CANDRABINDU" in uname:
            out.append("n")
            i += 1
            continue

        if "SIGN VISARGA" in uname:
            out.append("h")
            i += 1
            continue

        # Cyrillic / Greek / Kana / Arabic / Thai simple letter mapping
        m = re.search(r"(?:LETTER|CHARACTER)\s+(?:SMALL\s+|CAPITAL\s+)?([A-Z]+)$", uname)
        if m:
            tok = m.group(1).lower()
            simple_map = {
                "pe": "p", "er": "r", "es": "s", "te": "t", "u": "u", "ef": "f",
                "ha": "h", "tse": "ts", "che": "ch", "sha": "sh", "shcha": "shch",
                "yeru": "y", "yu": "yu", "ya": "ya", "yo": "yo", "ie": "e", "ze": "z",
                "ve": "v", "ge": "g", "de": "d", "zhe": "zh", "ka": "k", "el": "l",
                "em": "m", "en": "n", "be": "b", "alpha": "a", "beta": "b", "gamma": "g",
                "delta": "d", "epsilon": "e", "zeta": "z", "eta": "e", "theta": "th",
                "iota": "i", "kappa": "k", "lambda": "l", "mu": "m", "nu": "n",
                "xi": "x", "omicron": "o", "pi": "p", "rho": "r", "sigma": "s",
                "tau": "t", "upsilon": "y", "phi": "ph", "chi": "ch", "psi": "ps", "omega": "o",
                "meem": "m", "noon": "n", "beh": "b", "teh": "t", "jeem": "j", "seen": "s",
                "lam": "l", "kaf": "k", "qaf": "q", "feh": "f", "reh": "r", "waw": "w", "yeh": "y",
                "alef": "a", "ain": "a", "heh": "h", "dal": "d",
            }
            val = simple_map.get(tok, tok if len(tok) <= 3 else tok[:2])
            if "CAPITAL" in uname:
                val = val.capitalize()
            out.append(val)
        i += 1

    return "".join(out)


def _google_romanize_batch(lines):
    """Use Google Translate's public transliteration endpoint (dt=rm) for
    accurate romanization of Hindi, Telugu, Tamil, Japanese, Korean, Chinese, Arabic, etc."""
    joined = "\n".join(lines)
    if not joined.strip():
        return lines

    qs = urllib.parse.urlencode({
        "client": "gtx",
        "sl": "auto",
        "tl": "en",
        "dt": "rm",
        "q": joined,
    })
    url = f"https://translate.googleapis.com/translate_a/single?{qs}"
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    })
    with urllib.request.urlopen(req, timeout=4) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    # data[0] is a list of chunks; the last element or chunk[3] holds source transliteration
    rom_parts = []
    if isinstance(data, list) and data and isinstance(data[0], list):
        for seg in data[0]:
            if isinstance(seg, list) and len(seg) >= 4 and isinstance(seg[3], str) and seg[3].strip():
                rom_parts.append(seg[3])
            elif isinstance(seg, list) and len(seg) >= 2 and isinstance(seg[1], str):
                rom_parts.append(seg[1])

    combined = "".join(rom_parts).strip()
    if not combined:
        return None
    split_lines = combined.split("\n")
    if len(split_lines) == len(lines):
        return [s.strip() or orig for s, orig in zip(split_lines, lines)]
    return None


def romanize_lines(lines):
    if not any(_has_non_latin_letters(l) for l in lines):
        return lines

    # Try Google romanization in chunks of 25 lines for speed & reliability
    out = list(lines)
    try:
        chunk_size = 25
        for start in range(0, len(lines), chunk_size):
            chunk = lines[start:start + chunk_size]
            if not any(_has_non_latin_letters(l) for l in chunk):
                continue
            rom = _google_romanize_batch(chunk)
            if rom:
                out[start:start + chunk_size] = rom
            else:
                out[start:start + chunk_size] = [_offline_romanize_line(l) if _has_non_latin_letters(l) else l for l in chunk]
        return out
    except Exception as e:
        print(f"[Romanize] online fallback to offline: {e}")
        return [_offline_romanize_line(l) if _has_non_latin_letters(l) else l for l in lines]


class LyricVisionHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        super().end_headers()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/romanize":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            try:
                payload = json.loads(raw.decode("utf-8"))
                lines = payload.get("lines", [])
                romanized = romanize_lines([str(x) for x in lines])
                body = json.dumps({"lines": romanized}).encode("utf-8")
                self.send_response(200)
            except Exception as e:
                body = json.dumps({"error": str(e)}).encode("utf-8")
                self.send_response(400)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if parsed.path == "/api/recognize":
            length = int(self.headers.get("Content-Length", "0"))
            wav_bytes = self.rfile.read(length)
            try:
                from shazamio import Shazam
            except ImportError:
                body = json.dumps({"ok": False, "error": "shazamio not installed (run: pip install shazamio)"}).encode("utf-8")
                self.send_response(501)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return

            try:
                async def _run_shazam():
                    shazam = Shazam()
                    return await shazam.recognize(wav_bytes)

                res = asyncio.run(_run_shazam())
                tr = res.get("track") or {}
                matches = res.get("matches") or []
                if tr:
                    album_name = ""
                    for sec in tr.get("sections", []):
                        for meta in sec.get("metadata", []):
                            if str(meta.get("title", "")).lower() == "album":
                                album_name = meta.get("text", "")
                                break
                    imgs = tr.get("images") or {}
                    art_url = imgs.get("coverart") or imgs.get("background") or ""
                    offset_sec = float(matches[0].get("offset", 0)) if matches else 0.0
                    payload = {
                        "ok": True,
                        "matched": True,
                        "trackId": "shazam:" + str(tr.get("key", "")),
                        "trackName": tr.get("title", ""),
                        "artistName": tr.get("subtitle", ""),
                        "albumName": album_name,
                        "albumArtUrl": art_url,
                        "offsetSec": offset_sec,
                    }
                else:
                    payload = {"ok": True, "matched": False}
                body = json.dumps(payload).encode("utf-8")
                self.send_response(200)
            except Exception as e:
                body = json.dumps({"ok": False, "error": str(e)}).encode("utf-8")
                self.send_response(500)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if parsed.path == "/api/update":
            result = check_for_updates(allow_exec=False)
            body = json.dumps(result).encode("utf-8")
            self.send_response(200 if result.get("ok") else 500)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        self.send_response(404)
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/lyrics":
            qs = urllib.parse.parse_qs(parsed.query)
            track = qs.get("track", [""])[0]
            artist = qs.get("artist", [""])[0]
            dur_str = qs.get("duration", ["0"])[0]
            try:
                dur = int(dur_str) if dur_str else None
            except ValueError:
                dur = None

            source_pref = qs.get("source", ["mxm"])[0]
            result = None
            if track and artist:
                if source_pref == "netease":
                    result = fetch_netease_lrc(track, artist)
                else:
                    result = fetch_musixmatch(track, artist, dur)

            body = json.dumps(result or {"error": "not_found"}).encode("utf-8")
            self.send_response(200 if result else 404)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        super().do_GET()


def check_for_updates(allow_exec=True):
    if not UPDATE_REPO:
        return {"ok": False, "error": "No UPDATE_REPO configured"}
    base_raw = f"https://raw.githubusercontent.com/{UPDATE_REPO}/{UPDATE_BRANCH}/"
    local_ver_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "version.json")
    local_ver = 0
    try:
        with open(local_ver_path, "r", encoding="utf-8") as f:
            local_ver = int(json.load(f).get("version", 0))
    except Exception:
        pass

    try:
        req = urllib.request.Request(base_raw + f"version.json?t={int(time.time())}", headers={"Cache-Control": "no-cache"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            remote_meta = json.loads(resp.read().decode("utf-8"))
        remote_ver = int(remote_meta.get("version", 0))
        if remote_ver <= local_ver:
            return {"ok": True, "updated": False, "localVer": local_ver, "remoteVer": remote_ver}

        print(f"[Updater] Updating LyricVision v{local_ver} -> v{remote_ver}...")
        files = remote_meta.get("files", [])
        base_dir = os.path.dirname(os.path.abspath(__file__))
        server_updated = False
        for fname in files:
            # Allow only simple filenames in this folder
            if "/" in fname or "\\" in fname or ".." in fname:
                continue
            f_req = urllib.request.Request(base_raw + f"{fname}?t={int(time.time())}", headers={"Cache-Control": "no-cache"})
            with urllib.request.urlopen(f_req, timeout=8) as f_resp:
                content = f_resp.read()
            target = os.path.join(base_dir, fname)
            tmp = target + ".tmp"
            with open(tmp, "wb") as out:
                out.write(content)
            os.replace(tmp, target)
            if fname == "server.py":
                server_updated = True

        with open(local_ver_path, "w", encoding="utf-8") as f:
            json.dump(remote_meta, f, indent=2)
        print(f"[Updater] Updated to v{remote_ver}!")

        if server_updated and allow_exec:
            os.execv(sys.executable, [sys.executable] + sys.argv)
        return {"ok": True, "updated": True, "localVer": local_ver, "remoteVer": remote_ver, "restartNeeded": server_updated}
    except Exception as e:
        print(f"[Updater] Skipped ({e})")
        return {"ok": False, "error": str(e), "localVer": local_ver}


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    check_for_updates()
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("127.0.0.1", PORT), LyricVisionHandler) as httpd:
        print(f"AuraSync running at http://127.0.0.1:{PORT}/ (Musixmatch proxy enabled)")
        httpd.serve_forever()

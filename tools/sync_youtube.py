#!/usr/bin/env python3
"""다국어 유튜브 채널의 재생목록을 읽어 js/youtube.js 를 만든다.

- 설교: https://www.youtube.com/@biblicalpreach
- 치유: https://www.youtube.com/@healing.testimonieS
- 말씀 쇼츠: https://www.youtube.com/@살아내는법 의 '오늘을 살아내는 말씀 한 줄' 재생목록

각 재생목록 페이지를 7개 언어(hl)로 읽어, 채널이 등록해 둔 언어별 제목을 모은다.
영상 수와 대표 영상(썸네일용)도 함께 저장한다. 외부 라이브러리 없이 동작한다.

사용:  python3 tools/sync_youtube.py          (저장소 루트에서)
       python3 tools/sync_youtube.py --check  (바뀐 점만 출력, 파일은 그대로)
"""
import json
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'js' / 'youtube.js'

LANGS = {'ko': 'ko', 'en': 'en', 'ja': 'ja', 'zh': 'zh-CN', 'es': 'es', 'fr': 'fr', 'sw': 'sw'}

CHANNELS = {
    'sermon': 'https://www.youtube.com/@biblicalpreach',
    'healing': 'https://www.youtube.com/@healing.testimonieS',
}

# 설교 재생목록 보여 줄 순서 (목록에 없는 새 재생목록은 뒤에 붙는다)
SERMON_ORDER = ['PLE0xbi2aiDxo', 'PLHAa4Zwb7VNA', 'PLeTtceMHoyWM', 'PLWeXvlCFbw-Y']

# 치유 재생목록 분류 (없는 새 재생목록은 'disease' 로 들어가고 경고를 출력한다)
HEAL_GROUP = {
    'PLDWdM17M7rR0': 'sermons',      # Healing Sermons
    'PLAAMxpqahGU0': 'disability',   # Physical Disability
    'PLQCeUfeyGX6Q': 'disability',   # Hearing Impairment
    'PLaVQaNJq86oY': 'disability',   # Visual Impairment
    'PLPkIFG7mW6ZE': 'condition',    # Neurological & Brain
    'PLBkmkjsOQfYo': 'condition',    # Endocrine & Metabolic
    'PLK5Nj3hjLz30': 'condition',    # ENT
    'PLA5hnQk2LZ_Q': 'condition',    # Musculoskeletal
    'PLXFBQJ-pLVJw': 'condition',    # Cancer & Tumors
    'PLV-CB1NOo3uc': 'condition',    # Eye Diseases
}
# 말씀 쇼츠(설교 애니메이션) 재생목록과 보여 줄 최대 개수
SHORTS_PLAYLIST = 'PLftzoJofcs1Q'
SHORTS_LIMIT = 24

# 채널에 한국어 제목이 없는 영상의 한국어 제목 (영상 ID → 제목)
KO_TITLES_FILE = ROOT / 'tools' / 'yt_ko_titles.json'

# 공개 목록에 넣지 않을 재생목록 (예: 내부 보관용 '미저장영상')
EXCLUDE = {'PLjWI_bHo4JfndSLsGnt6jcr51C5xFB2fN'}
HANGUL = re.compile(r'[가-힣]')

UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36'


def get(url, lang='en', tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': lang})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode('utf-8')
        except Exception as e:  # 네트워크 일시 오류는 잠시 후 다시
            if i == tries - 1:
                raise
            time.sleep(2 * (i + 1))


def initial_data(html):
    for mark in ('var ytInitialData = ', 'window["ytInitialData"] = '):
        i = html.find(mark)
        if i >= 0:
            return json.JSONDecoder().raw_decode(html, i + len(mark))[0]
    raise RuntimeError('ytInitialData 를 찾지 못했습니다')


def page_data(url, lang='en', tries=4):
    """YouTube 가 가끔 다른 형태의 페이지를 주므로 몇 번 다시 시도한다."""
    for i in range(tries):
        try:
            return initial_data(get(url, lang))
        except RuntimeError:
            if i == tries - 1:
                raise RuntimeError('ytInitialData 를 찾지 못했습니다: ' + url)
            time.sleep(3 * (i + 1))


def walk(o, key):
    if isinstance(o, dict):
        if key in o:
            yield o[key]
        for v in o.values():
            yield from walk(v, key)
    elif isinstance(o, list):
        for x in o:
            yield from walk(x, key)


def channel_playlists(url):
    d = page_data(url + '/playlists?hl=en&persist_hl=1')
    out = []
    for lk in walk(d, 'lockupViewModel'):
        pid = lk.get('contentId')
        title = lk.get('metadata', {}).get('lockupMetadataViewModel', {}).get('title', {}).get('content', '')
        if pid and pid.startswith('PL') and pid not in EXCLUDE and pid not in [p for p, _ in out]:
            out.append((pid, title))
    return out


def playlist_info(pid):
    titles, count, desc = {}, 0, {}
    for code, hl in LANGS.items():
        d = page_data(f'https://www.youtube.com/playlist?list={pid}&hl={hl}&persist_hl=1', hl)
        meta = next(walk(d, 'playlistMetadataRenderer'), {})
        titles[code] = (meta.get('title') or '').strip()
        if code == 'en':
            for st in walk(d, 'playlistSidebarPrimaryInfoRenderer'):
                for s in st.get('stats', []):
                    txt = ''.join(r.get('text', '') for r in s.get('runs', [])) or s.get('simpleText', '')
                    m = re.match(r'([\d,]+)\s+video', txt)
                    if m:
                        count = int(m.group(1).replace(',', ''))
    # 대표 영상: oEmbed 썸네일 주소에서 영상 ID
    vid = ''
    try:
        o = json.loads(get('https://www.youtube.com/oembed?format=json&url=' +
                           urllib.request.quote(f'https://www.youtube.com/playlist?list={pid}', safe='')))
        m = re.search(r'/vi/([\w-]+)/', o.get('thumbnail_url', ''))
        vid = m.group(1) if m else ''
    except Exception:
        pass
    en = titles.get('en') or titles.get('ko')
    for k in titles:
        titles[k] = titles[k] or en
    return {'id': pid, 'n': count, 'v': vid, 't': titles}


def latest_videos(url, limit=6):
    """채널 '동영상' 탭의 최신 영상(쇼츠 제외)을 언어별 제목과 함께."""
    order, titles = [], {}
    for code, hl in LANGS.items():
        d = page_data(url + f'/videos?hl={hl}&persist_hl=1', hl)
        for v in walk(d, 'videoRenderer'):
            vid = v.get('videoId')
            t = ''.join(r.get('text', '') for r in v.get('title', {}).get('runs', []))
            if not vid:
                continue
            if code == 'ko' and len(order) < limit and vid not in order:
                order.append(vid)
            titles.setdefault(vid, {})[code] = t.strip()
        for lk in walk(d, 'lockupViewModel'):
            vid = lk.get('contentId')
            t = lk.get('metadata', {}).get('lockupMetadataViewModel', {}).get('title', {}).get('content', '')
            if not vid or lk.get('contentType') not in (None, 'LOCKUP_CONTENT_TYPE_VIDEO'):
                continue
            if code == 'ko' and len(order) < limit and vid not in order:
                order.append(vid)
            titles.setdefault(vid, {})[code] = t.strip()
    out = []
    for vid in order:
        t = titles.get(vid, {})
        en = t.get('en') or t.get('ko', '')
        out.append({'id': vid, 't': {k: t.get(k) or en for k in LANGS}})
    return out


def playlist_shorts(pid, limit=SHORTS_LIMIT):
    """쇼츠로 된 재생목록의 영상들(재생목록 순서)을 언어별 제목과 함께."""
    order, titles, thumbs = [], {}, {}
    for code, hl in LANGS.items():
        d = page_data(f'https://www.youtube.com/playlist?list={pid}&hl={hl}&persist_hl=1', hl)
        for sh in walk(d, 'shortsLockupViewModel'):
            ep = sh.get('onTap', {}).get('innertubeCommand', {}).get('reelWatchEndpoint', {})
            vid = ep.get('videoId')
            if not vid:
                continue
            t = sh.get('overlayMetadata', {}).get('primaryText', {}).get('content', '').strip()
            if code == 'ko':
                if len(order) < limit and vid not in order:
                    order.append(vid)
                m = re.search(r'"(https://i\.ytimg\.com/vi/[\w-]+/[^"]+)"', json.dumps(sh.get('thumbnailViewModel', sh)))
                if m:
                    thumbs[vid] = m.group(1)
            if t:
                titles.setdefault(vid, {})[code] = t
    out = []
    for vid in order:
        t = titles.get(vid, {})
        ko, base = t.get('ko', ''), t.get('en') or t.get('ko', '')
        # 채널에 그 언어 번역이 없으면 YouTube 는 한국어 원제를 준다 → 영어로 대신
        tt = {k: (t.get(k) if t.get(k) and (k == 'ko' or t.get(k) != ko) else base) for k in LANGS}
        out.append({'id': vid, 'th': thumbs.get(vid, ''), 't': tt})
    return out


def main():
    check = '--check' in sys.argv
    data = {'latest': [], 'shorts': [], 'sermon': [], 'healing': {'sermons': [], 'disability': [], 'condition': [], 'disease': []}}
    warn = []

    data['latest'] = latest_videos(CHANNELS['sermon'])
    for v in data['latest']:
        print('최신', v['id'], v['t']['en'])

    data['shorts'] = playlist_shorts(SHORTS_PLAYLIST)
    print('쇼츠', len(data['shorts']), '개')
    if not data['shorts']:
        warn.append('말씀 쇼츠를 읽지 못했습니다')

    sermon_pls = channel_playlists(CHANNELS['sermon'])
    sermon_pls.sort(key=lambda p: SERMON_ORDER.index(p[0]) if p[0] in SERMON_ORDER else 99)
    for pid, title in sermon_pls:
        if HANGUL.search(title):
            warn.append(f'건너뜀(번역 제목 없음): {pid} {title}')
            continue
        info = playlist_info(pid)
        if info['n'] == 0:
            continue
        data['sermon'].append(info)
        print('설교', pid, info['n'], info['t']['en'])

    for pid, title in channel_playlists(CHANNELS['healing']):
        if HANGUL.search(title):
            warn.append(f'건너뜀(번역 제목 없음): {pid} {title}')
            continue
        group = HEAL_GROUP.get(pid)
        if not group:
            group = 'disease'
            if 'Testimon' not in title:
                warn.append(f'새 재생목록 분류 확인 필요: {pid} {title} → disease')
        info = playlist_info(pid)
        if info['n'] == 0:
            continue
        data['healing'][group].append(info)
        print('치유', group, pid, info['n'], info['t']['en'])

    # 채널에 한국어 제목이 없으면(한국어 화면에도 영어 제목이 오면) 보충 표의 한국어 제목을 쓴다
    ko_titles = json.loads(KO_TITLES_FILE.read_text(encoding='utf-8')) if KO_TITLES_FILE.exists() else {}
    for v in data['latest'] + data['shorts']:
        if HANGUL.search(v['t'].get('ko', '')):
            continue
        if v['id'] in ko_titles:
            v['t']['ko'] = ko_titles[v['id']]
        else:
            warn.append(f"한국어 제목 없음(tools/yt_ko_titles.json 에 추가 필요): {v['id']} {v['t'].get('en', '')}")

    if not data['sermon'] or not data['healing']['disability']:
        print('결과가 비어 있어 저장하지 않습니다.', file=sys.stderr)
        sys.exit(1)

    kst = datetime.now(timezone(timedelta(hours=9))).strftime('%Y-%m-%d')
    body = json.dumps(data, ensure_ascii=False, indent=1)
    old = OUT.read_text(encoding='utf-8') if OUT.exists() else ''
    m = re.search(r'window\.EWJ_YT = (\{.*\});', old, re.S)
    old_body = json.dumps({k: v for k, v in json.loads(m.group(1)).items() if k != 'updated'},
                          ensure_ascii=False, indent=1) if m else ''
    for w in warn:
        print('⚠', w)
    if old_body == body:
        print('변경 없음')
        return
    print('변경 있음')
    if check:
        return
    data = {'updated': kst, **data}
    OUT.write_text(
        '/* 자동 생성 파일 — 직접 고치지 마세요. tools/sync_youtube.py 가 만듭니다.\n'
        '   설교: @biblicalpreach / 치유: @healing.testimonieS 재생목록의 언어별 제목 */\n'
        'window.EWJ_YT = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n',
        encoding='utf-8')
    print('저장:', OUT)


if __name__ == '__main__':
    main()

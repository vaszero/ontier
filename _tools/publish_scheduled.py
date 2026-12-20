"""예약 후기 자동 게시.
_scheduled/<slug>/ 폴더에 index.html, post.json, img/(사진·영상)을 넣어 두면
post.json의 publish 날짜(한국 시간)가 되었을 때 review/<slug>/ 로 옮기고
후기 목록·첫 화면·분야 페이지·사이트맵·llms.txt에 넣는다.
사용: python _tools/publish_scheduled.py [--date YYYY-MM-DD] [--dry]
"""
import json, os, re, shutil, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_rss

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCH = os.path.join(ROOT, '_scheduled')
P = lambda *a: os.path.join(ROOT, *a)

def rd(p): return open(p, encoding='utf-8').read()
def wr(p, t): open(p, 'w', encoding='utf-8', newline='').write(t)

def bump(t):
    for pat in (r'(현장 )(\d+)(곳)', r'(후기 )(\d+)(곳)', r'(출강 기록 )(\d+)(곳)'):
        t = re.sub(pat, lambda m: m.group(1) + str(int(m.group(2)) + 1) + m.group(3), t)
    return t

def card(slug, K, H, m, tag, w, h):
    tg = ''.join(f'<span>{x}</span>' for x in m['tags'])
    return (f'<li class="card rvc" data-c="{m["category"]}"><a class="ov" href="/review/{slug}/" aria-label="{K} {H}"></a>'
            f'<img src="/review/img/{slug}.jpg" alt="{m["img_alt"]}" loading="lazy" width="{w}" height="{h}">'
            f'<div><div class="tg">{tg}</div><{tag}>{H}</{tag}><p>{m["card_text"]}</p>'
            f'<p class="by"><span>{m["by"]}</span><b>자세히 →</b></p></div></li>')

def publish(slug, today, dry):
    src = os.path.join(SCH, slug)
    m = json.load(open(os.path.join(src, 'post.json'), encoding='utf-8'))
    page = rd(os.path.join(src, 'index.html'))
    K = re.search(r'<p class="crumb">.*?›.*?› ([^<]+)</p>', page).group(1).strip()
    H = re.search(r'<h1>(.*?)</h1>', page, re.S).group(1).strip()
    w, h = re.search(r'<img class="hero"[^>]*width="(\d+)" height="(\d+)"', page).groups()
    page = re.sub(r'"datePublished": "[^"]*"', f'"datePublished": "{today}"', page)
    page = re.sub(r'"dateModified": "[^"]*"', f'"dateModified": "{today}"', page)
    if dry:
        print('  [시험] 게시할 것:', slug, '|', K, '|', H); return
    os.makedirs(P('review', slug), exist_ok=True)
    wr(P('review', slug, 'index.html'), page)
    imgdir = os.path.join(src, 'img')
    if os.path.isdir(imgdir):
        for f in os.listdir(imgdir):
            shutil.copy2(os.path.join(imgdir, f), P('review', 'img', f))
    # 후기 목록
    t = rd(P('review', 'index.html'))
    t = t.replace('<ul class="rvl" id="rvl">', '<ul class="rvl" id="rvl">' + card(slug, K, H, m, 'h2', w, h), 1)
    t = t.replace('"hasPart": [', f'"hasPart": [{{"@type": "Article", "headline": "{H}", "url": "https://ontier.co.kr/review/{slug}/"}}, ', 1)
    wr(P('review', 'index.html'), bump(t))
    # 첫 화면 (카드 수 유지)
    t = rd(P('index.html'))
    i = t.index('<ul class="rvl r">'); j = t.index('</ul>', i); seg = t[i:j]
    n = seg.count('<li class="card')
    seg = seg.replace('<ul class="rvl r">', '<ul class="rvl r">' + card(slug, K, H, m, 'h3', w, h), 1)
    if n >= 3: seg = seg[:seg.rfind('<li class="card')]
    wr(P('index.html'), bump(t[:i] + seg + t[j:]))
    # 분야 페이지
    for fp in m.get('field_pages', []):
        t = rd(P(fp)); k = t.find('<a class="card" href="/review/')
        if k >= 0:
            t = t[:k] + f'<a class="card" href="/review/{slug}/"><b>{K}</b><span>{H}</span></a>' + t[k:]
            wr(P(fp), t)
    # 사이트맵
    t = rd(P('sitemap.xml'))
    anchor = '<url><loc>https://ontier.co.kr/review/</loc>'
    k = t.index(anchor); e = t.index('</url>', k) + len('</url>')
    t = t[:e] + f'\n  <url><loc>https://ontier.co.kr/review/{slug}/</loc><lastmod>{today}</lastmod></url>' + t[e:]
    t = re.sub(r'(<loc>https://ontier.co.kr/review/</loc><lastmod>)[^<]*', r'\g<1>' + today, t)
    wr(P('sitemap.xml'), t)
    # llms.txt
    t = rd(P('llms.txt')); lines = t.split('\n')
    k = next(i for i, l in enumerate(lines) if 'ontier.co.kr/review/)' in l)
    lines.insert(k + 1, f'- [{K}](https://ontier.co.kr/review/{slug}/): {m["card_text"]}')
    wr(P('llms.txt'), bump('\n'.join(lines)))
    shutil.rmtree(src)
    print('  게시:', slug, '|', H)

def open_pages(today, dry):
    """_scheduled/pages.json: 날짜가 된 페이지의 검색 제외(noindex)를 풀고 사이트맵에 넣는다."""
    pj = os.path.join(SCH, 'pages.json')
    if not os.path.isfile(pj): return []
    jobs = json.load(open(pj, encoding='utf-8')); left, urls = [], []
    for j in jobs:
        if j['publish'] > today: left.append(j); continue
        print('  페이지 공개:', j['url'], '(시험)' if dry else '')
        if dry: left.append(j); continue
        t = rd(P(j['open']))
        t = re.sub(r'<meta name="robots" content="noindex">\n?', '', t)
        wr(P(j['open']), t)
        sm = rd(P('sitemap.xml'))
        if f'<loc>{j["url"]}</loc>' not in sm:
            sm = sm.replace('</urlset>', f'  <url><loc>{j["url"]}</loc><lastmod>{today}</lastmod></url>\n</urlset>')
            wr(P('sitemap.xml'), sm)
        urls.append(j['url'])
    if not dry and urls:
        if left: wr(pj, json.dumps(left, ensure_ascii=False, indent=1))
        else: os.remove(pj)
    return urls

def main():
    a = sys.argv[1:]; dry = '--dry' in a
    today = a[a.index('--date') + 1] if '--date' in a else \
        (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).strftime('%Y-%m-%d')
    if not os.path.isdir(SCH): print('예약 폴더 없음'); return
    items = []
    for s in sorted(os.listdir(SCH)):
        pj = os.path.join(SCH, s, 'post.json')
        if os.path.isfile(pj):
            items.append((json.load(open(pj, encoding='utf-8'))['publish'], s))
    items.sort()
    print('오늘(한국):', today, '| 예약', len(items), '개')
    for d, s in items:
        print(' ', d, s, '(게시)' if d <= today else '(대기)')
    done = []
    for d, s in items:
        if d <= today:
            publish(s, today, dry)
            done.append(s)
    opened = open_pages(today, dry)
    if (done or opened) and not dry:
        if done: print('  rss.xml 글', build_rss.build(), '편')
        out = os.environ.get('INDEXNOW_OUT')  # 워크플로가 네이버·빙에 알릴 주소 목록
        if out:
            urls = opened + ([f'https://ontier.co.kr/review/{s}/' for s in done] + ['https://ontier.co.kr/review/', 'https://ontier.co.kr/'] if done else [])
            open(out, 'w', encoding='utf-8').write('\n'.join(urls))

if __name__ == '__main__': main()

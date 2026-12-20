"""rss.xml 만들기: review/·news/ 아래 글(datePublished 있는 것)을 최신순으로 모은다.
사용: python _tools/build_rss.py   (예약 게시 때 자동 실행)
"""
import os, re, html, datetime, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://ontier.co.kr'

def items():
    out = []
    for f in glob.glob(os.path.join(ROOT, 'review', '*', 'index.html')) + glob.glob(os.path.join(ROOT, 'news', '*', 'index.html')):
        t = open(f, encoding='utf-8').read()
        d = re.search(r'"datePublished": *"(\d{4}-\d{2}-\d{2})"', t)
        if not d: continue
        title = re.search(r'<title>(.*?)</title>', t, re.S).group(1)
        title = re.sub(r'\s*-\s*온티어.*$', '', html.unescape(title)).strip()
        desc = re.search(r'name="description" content="([^"]*)"', t)
        url = re.search(r'<link rel="canonical" href="([^"]+)"', t)
        sec, slug = os.path.relpath(f, ROOT).replace('\\', '/').split('/')[:2]
        url = url.group(1) if url else f'{SITE}/{sec}/{slug}/'
        out.append((d.group(1), url, title, html.unescape(desc.group(1)) if desc else '', '강의 후기' if sec == 'review' else '공지·소식'))
    out.sort(key=lambda x: (x[0], x[1]), reverse=True)
    return out

def rfc(d):
    dt = datetime.datetime.strptime(d, '%Y-%m-%d').replace(hour=9, tzinfo=datetime.timezone(datetime.timedelta(hours=9)))
    return dt.strftime('%a, %d %b %Y %H:%M:%S +0900')

def build():
    it = items()
    e = lambda s: html.escape(s, quote=False)
    body = ''.join(
        f'<item><title>{e(t)}</title><link>{u}</link><guid isPermaLink="true">{u}</guid>'
        f'<category>{c}</category><description>{e(ds)}</description><pubDate>{rfc(d)}</pubDate></item>\n'
        for d, u, t, ds, c in it[:50])
    x = ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n'
         '<title>온티어 기업교육연구소 · 강의 후기와 소식</title>\n'
         f'<link>{SITE}/</link>\n<atom:link href="{SITE}/rss.xml" rel="self" type="application/rss+xml"/>\n'
         '<description>CS·조직문화·리더십·힐링·생성형 AI 기업교육 현장 후기와 공지</description>\n<language>ko</language>\n'
         f'<lastBuildDate>{rfc(it[0][0]) if it else ""}</lastBuildDate>\n' + body + '</channel></rss>\n')
    open(os.path.join(ROOT, 'rss.xml'), 'w', encoding='utf-8', newline='').write(x)
    return len(it)

if __name__ == '__main__': print('rss.xml 글', build(), '편')

"""Download the latest posts of a Behold.so JSON feed into assets/instagram/ (feed.json + one webp per post)."""
import json, os, re, sys, urllib.request

URL_FILE = '.github/instagram-feed-url.txt'
OUT = 'assets/instagram'
url = open(URL_FILE).read().strip() if os.path.exists(URL_FILE) else ''
if not re.match(r'^https://feeds\.behold\.so/[A-Za-z0-9_-]+$', url):
    print('No Behold feed URL set in', URL_FILE, '- nothing to do'); sys.exit(0)

def get(u):
    req = urllib.request.Request(u, headers={'User-Agent': 'wwn-site-feed/1.0'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

data = json.loads(get(url))
posts = []
for p in (data.get('posts') or [])[:6]:
    pid = re.sub(r'[^\w-]', '', str(p.get('id', '')))
    sizes = p.get('sizes') or {}
    src = (sizes.get('medium') or sizes.get('small') or {}).get('mediaUrl')
    if not pid or not src: continue
    fname = pid + '.webp'
    path = os.path.join(OUT, fname)
    if not os.path.exists(path):
        open(path, 'wb').write(get(src))
    posts.append({'id': pid, 'file': fname, 'permalink': p.get('permalink', ''), 'timestamp': p.get('timestamp', ''),
                  'video': p.get('mediaType') == 'VIDEO', 'caption': (p.get('prunedCaption') or p.get('caption') or '')[:400],
                  'alt': (p.get('altText') or '')[:300]})
if not posts:
    print('Feed returned no posts; keeping the old ones'); sys.exit(0)
keep = {p['file'] for p in posts}
for f in os.listdir(OUT):
    if f.endswith('.webp') and f not in keep: os.remove(os.path.join(OUT, f))
json.dump({'posts': posts}, open(os.path.join(OUT, 'feed.json'), 'w'), ensure_ascii=False, indent=1)
print('Saved', len(posts), 'posts')

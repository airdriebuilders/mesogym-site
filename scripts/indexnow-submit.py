#!/usr/bin/env python3
"""IndexNow submit for mesogym.com, for go-live only (Nov 26 2026).

Dry run by default: prints what it would send. Add --send to actually submit.
Do NOT run with --send until the rebuilt site is live on mesogym.com and the owner has approved go-live.
Reads every <loc> in sitemap.xml (or only the URLs passed with --urls) and posts them to
https://api.indexnow.org/indexnow (shared by Bing, Yandex, Seznam, Naver). The key file must be live at
https://mesogym.com/<key>.txt first. This file is a .py, so the dev deploy script never publishes it.
"""
import argparse, json, re, sys, urllib.request
HOST = 'mesogym.com'
ap = argparse.ArgumentParser()
ap.add_argument('--key', default='a243f05a31c495189e84a7647179b97b')
ap.add_argument('--sitemap', default='sitemap.xml')
ap.add_argument('--urls', nargs='*')
ap.add_argument('--send', action='store_true')
a = ap.parse_args()
urls = a.urls or re.findall(r'<loc>([^<]+)</loc>', open(a.sitemap, encoding='utf-8').read())
urls = [u for u in urls if u.startswith(f'https://{HOST}/')]
body = {'host': HOST, 'key': a.key, 'keyLocation': f'https://{HOST}/{a.key}.txt', 'urlList': urls[:10000]}
print(f'{len(urls)} URLs, key file {body["keyLocation"]}')
if not a.send:
    print('Dry run. Nothing sent. Re-run with --send after go-live.'); sys.exit(0)
key_live = urllib.request.urlopen(body['keyLocation'], timeout=20).read().decode().strip()
if key_live != a.key: sys.exit('Key file on the live site does not match; not sending.')
req = urllib.request.Request('https://api.indexnow.org/indexnow', data=json.dumps(body).encode(),
                             headers={'Content-Type': 'application/json; charset=utf-8'}, method='POST')
with urllib.request.urlopen(req, timeout=30) as r: print('IndexNow response', r.status)

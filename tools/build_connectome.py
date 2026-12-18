#!/usr/bin/env python3
"""Build data/connectome_public.json for the website Connectome.

Sources (only these, never anything else):
  - CONNECTOME_DOCS/CIPHER_Public_Technical_Documentation_SNAPSHOT_*.md  (public, leak-scanned)
  - data/medium_feed.json  (titles and links of Loy's Medium articles)

Every word shown in the Connectome comes from these files. The "maintained privately" notes are kept.
Usage:  python3 tools/build_connectome.py <snapshot.md> data/medium_feed.json data/connectome_public.json
"""
import json, re, sys

snap, feed_path, out_path = sys.argv[1:4]
lines = open(snap, encoding='utf-8').read().splitlines()

def clean(t):
    t = re.sub(r'<[^>]+>', '', t)
    t = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', t)          # links -> text
    t = re.sub(r'\*\*([^*]+)\*\*', r'\1', t)                  # bold
    t = re.sub(r'(?<!\*)\*([^*]+)\*(?!\*)', r'\1', t)         # italic
    t = t.replace('`', '')
    return re.sub(r'\s+', ' ', t).strip()

PRIVATE = re.compile(r'maintained privately', re.I)

# --- split into headed sections ---
secs = []   # (level, number, title, body_lines)
cur = None
for ln in lines:
    m = re.match(r'^(#{2,4})\s+(.*)$', ln)
    if m:
        cur = [len(m.group(1)), m.group(2).strip(), []]
        secs.append(cur)
    elif cur is not None:
        cur[2].append(ln)

def parse_heading(h):
    revision = '(in revision)' in h
    h = h.replace('(in revision)', '').strip()
    m = re.match(r'^(Appendix [A-Z]|\d+(?:\.\d+)*)\s+(.*)$', h)
    return (m.group(1), m.group(2).strip(), revision) if m else (None, h, revision)

def summary_and_note(body):
    paras, buf = [], []
    for ln in body + ['']:
        s = ln.strip()
        if not s or s.startswith('|') or s.startswith('<') or s.startswith('```'):
            if buf: paras.append(' '.join(buf)); buf = []
            continue
        if s.startswith('- ') or re.match(r'^\d+\. ', s):
            if buf: paras.append(' '.join(buf)); buf = []
            paras.append(s[2:] if s.startswith('- ') else s)
            continue
        buf.append(s)
    note = next((clean(p) for p in paras if PRIVATE.search(p)), None)
    text = next((clean(p) for p in paras if not PRIVATE.search(p) and clean(p)), '')
    return text, note

COLORS = {'security': '#ffcf7a', 'capability': '#5fe1ff', 'governance': '#b49cff', 'identity': '#f2f6ff', 'history': '#9fb3c8'}
def family(num):
    return {'1': 'identity', '2': 'security', '7': 'governance', '10': 'history'}.get(num, 'capability')

parts, core = [], None
i = 0
while i < len(secs):
    level, head, body = secs[i]
    num, title, rev = parse_heading(head)
    if level == 2 and num and (num.isdigit() and num != '0' or num.startswith('Appendix')):
        text, note = summary_and_note(body)
        part = {'id': 'part-' + num.lower().replace(' ', '-'), 'number': num, 'title': title, 'status': 'revision' if rev else 'current',
                'family': 'appendix' if num.startswith('Appendix') else family(num), 'text': text, 'note': note, 'chapters': []}
        j = i + 1
        while j < len(secs) and secs[j][0] > 2:
            l2, h2, b2 = secs[j]
            n2, t2, r2 = parse_heading(h2)
            if l2 == 3:
                tx, nt = summary_and_note(b2)
                part['chapters'].append({'id': 'sec-' + (n2 or t2).replace('.', '-').lower(), 'number': n2, 'title': t2,
                                         'status': 'revision' if r2 else 'current', 'text': tx, 'note': nt, 'sections': []})
            elif l2 == 4 and part['chapters']:
                ch = part['chapters'][-1]
                ch['sections'].append(t2 if not n2 else f'{n2} {t2}')
                if not ch['text']:                       # e.g. the text lives under "Purpose"
                    tx, nt = summary_and_note(b2)
                    ch['text'] = tx; ch['note'] = ch['note'] or nt
            j += 1
        if num == '1' and part['chapters']:
            core = {'id': 'cipher', 'title': 'CIPHER', 'text': part['chapters'][0]['text'], 'note': None}
        parts.append(part)
        i = j
    else:
        i += 1

# appendices become one Part, as in the reference
apps = [p for p in parts if p['number'].startswith('Appendix')]
parts = [p for p in parts if not p['number'].startswith('Appendix')]
if apps:
    parts.append({'id': 'part-appendices', 'number': 'Appendices', 'title': 'Appendices', 'status': 'current', 'family': 'appendix',
                  'text': '', 'note': None,
                  'chapters': [{'id': a['id'], 'number': a['number'], 'title': a['title'], 'status': a['status'], 'text': a['text'], 'note': a['note'], 'sections': []} for a in apps]})
for p in parts:
    p['color'] = COLORS.get(p['family'], '#c8d6e6')

feed = json.load(open(feed_path, encoding='utf-8'))
blog = {'id': 'cybertrails', 'number': 'CyberTrails', 'title': 'CyberTrails', 'family': 'blog', 'color': '#ffa04a', 'status': 'current',
        'text': feed.get('tagline', ''), 'note': None, 'link': feed.get('profile'),
        'chapters': [{'id': 'post-%d' % k, 'number': a.get('date', ''), 'title': a['title'], 'status': 'current', 'text': '', 'note': None,
                      'sections': [], 'link': a['url']} for k, a in enumerate(feed['articles'])]}

out = {'source': {'snapshot': snap.split('/')[-1], 'medium': feed.get('profile'),
                  'notice': 'Built from the Public Technical Edition snapshot (draft, not yet approved). Public view.'},
       'core': core, 'parts': parts, 'blog': blog}
json.dump(out, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('parts:', [(p['number'], p['title'], len(p['chapters'])) for p in parts])
print('blog articles:', len(blog['chapters']))

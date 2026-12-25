#!/usr/bin/env python3
"""stats.json + config.json -> claude-wrapped.html (one offline file). Folder names not listed in config.json never reach the page."""
import base64, html, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(p, encoding='utf-8').read(); b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
s = json.loads(rd('stats.json')); cfg = json.loads(rd('config.json')); g = {}
for path, v in s.pop('projects').items():
    k = next((k for k, roots in cfg['projects'].items() if any(path == r or path.startswith(r + '/') for r in roots)), None)
    g[k or 'Everything else'] = g.get(k or 'Everything else', 0) + v
rest = g.pop('Everything else', 0); s['project_groups'] = dict(sorted(g.items(), key=lambda x: -x[1]), **({'Everything else': rest} if rest else {}))
s['tools'] = {k: v for k, v in s['tools'].items() if k in ('Bash', 'Edit', 'Read', 'Write')}   # connector ids stay private
hot = {}
for path, v in s['hot_files'].items():   # only files given a label in config.json are shown
    k = next((k for k, end in cfg.get('files', {}).items() if path.endswith(end)), None)
    if k: hot[k] = hot.get(k, 0) + v
s['hot_files'] = dict(list(hot.items())[:5]) or {'Top secret': max(s['hot_files'].values(), default=0)}
personal = ''
if os.path.exists('git_stats.json'):   # part two: your own commits
    p = json.loads(rd('git_stats.json')); g = {}
    for repo, v in p.pop('repos').items():
        k = next((k for k, r in cfg.get('git_projects', {}).items() if repo in r), 'Everything else'); g[k] = g.get(k, 0) + v
    rest = g.pop('Everything else', 0); p['projects'] = dict(sorted(g.items(), key=lambda x: -x[1]), **({'Everything else': rest} if rest else {}))
    p['personality'] = cfg.get('git_personality', ''); s['git'] = p; personal = rd('personal.js')
personal = rd('activity.js') + personal
s.update(name=cfg['name'], personality=cfg['personality']); out = rd('template.html')
for k, v in {'__TITLE__': html.escape(f"{cfg['name']}'s Claude Wrapped {s['year']}"), '__BOWLBY__': b64('fonts/bowlby.woff'), '__CABIN__': b64('fonts/cabin-700.woff2'), '__DATA__': json.dumps(s, ensure_ascii=False).replace('<', '\\u003c'), '__SOUND__': rd('sound.js'), '__APP__': rd('engine.js') + rd('app.js').replace('/*__PERSONAL__*/', personal)}.items(): out = out.replace(k, v)
open('claude-wrapped.html', 'w', encoding='utf-8').write(out); print('claude-wrapped.html', len(out) // 1024, 'KB')

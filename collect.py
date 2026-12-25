#!/usr/bin/env python3
"""Read local Claude Code transcripts (read-only) and write stats.json. Only counts are stored, never prompt text.
Usage: python3 collect.py [--year 2026] [--explore]   (--explore prints word counts to the terminal)"""
import argparse, collections as C, datetime as D, glob, json, os, re
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); HOME = os.path.expanduser('~')
ROOT = os.path.join(os.environ.get('CLAUDE_CONFIG_DIR') or HOME + '/.claude', 'projects')
BLOCKS = re.compile(r'<(system-reminder|pasted_content|artifact-[\w-]+|ide_\w+|local-command-\w+)\b[^>]*>.*?</\1[^>]*>', re.S)
MACHINE = ('<', '[Request interrupted', '[Image', '[Client Instr', 'Caveat:', 'Base directory for this skill', 'This session is being continued')
PHRASES = {'fix': r'\bfix(ed|es|ing)?\b', 'not working': r"\b(not|isn'?t|doesn'?t|don'?t) work(ing)?\b", 'why': r'\bwhy\b', 'please': r'\b(please|pls|plz)\b',
           'thanks': r'\b(thanks|thank you|thx)\b', 'still': r'\bstill\b', 'wrong': r'\bwrong\b', 'bro': r'\bbro\b', 'commit': r'\bcommit\b', 'push': r'\bpush\b', 'check': r'\bcheck\b', 'sorry': r'\bsorry\b'}


HEREDOC = re.compile(r"<<-?\s*['\"]?(\w+)['\"]?[\s\S]*?\n\s*\1\b"); QUOTED = re.compile(r"'[^']*'|\"(?:\\.|[^\"\\])*\""); PROG = re.compile(r'(?:^|[;&|\n(]|\bdo\b|\bthen\b)\s*(?:\w+=\S*\s+)*([a-z][\w.-]*)')
SHELL = {'do', 'done', 'for', 'if', 'fi', 'then', 'else', 'while', 'main', 'case', 'esac'}


def programs(cmd):   # which programs one Bash call used, each counted once; quoted text and heredocs don't count
    return {w for w in PROG.findall(QUOTED.sub('Q', HEREDOC.sub('', cmd or ''))) if w not in SHELL}


def ts(r):
    try: return D.datetime.fromisoformat(r['timestamp'].replace('Z', '+00:00')).astimezone()
    except Exception: return None


def scan(f):
    """One file -> light events. Merging and de-duplication happen later, across all files."""
    side_file = '/subagents/' in f; out = []
    for line in open(f, errors='replace'):
        if '"assistant"' not in line and '"user"' not in line and 'queued_command' not in line: continue
        try: r = json.loads(line)
        except ValueError: continue
        t = r.get('type'); when = ts(r); q = r.get('attachment') or {}
        if t == 'attachment' and when and q.get('type') == 'queued_command' and q.get('commandMode') == 'prompt' and (q.get('origin') or {}).get('kind') in (None, 'human'):
            text = q.get('prompt') or ''   # sent while Claude was still working
            text = BLOCKS.sub(' ', text if isinstance(text, str) else '\n'.join(b.get('text', '') for b in text if isinstance(b, dict))).strip()
            if text and not text.startswith(MACHINE) and not (side_file or r.get('isSidechain')): out.append(('q', r.get('uuid'), when, r.get('sessionId'), r.get('cwd') or '', False, text))
            continue
        if t not in ('user', 'assistant') or not when: continue
        m = r.get('message') or {}; c = m.get('content'); side = side_file or bool(r.get('isSidechain'))
        base = (r.get('uuid'), when, r.get('sessionId'), r.get('cwd') or '', side)
        if t == 'assistant':
            u = m.get('usage') or {}; tools = []
            for b in c if isinstance(c, list) else []:
                if b.get('type') != 'tool_use': continue
                i = b.get('input') or {}; n = lambda k: len(str(i.get(k) or '').splitlines())
                tools.append((b.get('id'), b['name'], i.get('file_path') if b['name'] in ('Edit', 'Write') else None, n('new_string') if b['name'] == 'Edit' else n('content') if b['name'] == 'Write' else 0, programs(i.get('command')) if b['name'] == 'Bash' else ()))
            out.append(('a', *base, m.get('id'), m.get('model'), (u.get('input_tokens') or 0, u.get('output_tokens') or 0, u.get('cache_read_input_tokens') or 0, u.get('cache_creation_input_tokens') or 0), tools))
            continue
        if side or r.get('isMeta'): continue
        if r.get('isCompactSummary'): out.append(('c', *base)); continue
        parts = c if isinstance(c, list) else [{'type': 'text', 'text': c or ''}]
        text = '\n'.join(b.get('text', '') for b in parts if b.get('type') == 'text')
        if text.lstrip().startswith('[Request interrupted by user'): out.append(('i', *base)); continue
        if any(b.get('type') == 'tool_result' for b in parts): continue
        if (r.get('origin') or {}).get('kind') not in (None, 'human'): continue
        if (pics := sum(b.get('type') == 'image' for b in parts)): out.append(('g', (r.get('uuid'), 'g'), *base[1:], pics))
        text = BLOCKS.sub(' ', text).strip()
        if text and not text.startswith(MACHINE): out.append(('p', *base, text))
    return out


def project(cwd):
    rel = os.path.relpath(cwd, HOME) if cwd else '?'
    return re.split(r'/\.claude/worktrees', rel)[0]


def main():
    a = argparse.ArgumentParser(); a.add_argument('--year', type=int, default=D.date.today().year); a.add_argument('--explore', action='store_true'); a = a.parse_args()
    files = sorted(glob.glob(ROOT + '/**/*.jsonl', recursive=True), key=os.path.getsize, reverse=True)
    if not files: raise SystemExit('No transcripts in ' + ROOT)
    with Pool(min(4, os.cpu_count() or 1)) as p: ev = [e for part in p.imap_unordered(scan, files) for e in part]
    ev = sorted((e for e in ev if e[2].year == a.year), key=lambda e: (e[2], str(e[1])))
    texts = {(e[3], e[6]) for e in ev if e[0] == 'p'}
    seen = set(); prompts = []; pics = {}; stops = []; compacts = 0; msgs = {}; tools = {}; times = []
    for e in ev:
        k, uid, when, sid, cwd, side = e[:6]
        if uid in seen: continue
        seen.add(uid); times.append(when)
        if k == 'q' and (sid, e[6]) in texts: continue   # also stored as a normal prompt
        if k in 'pq':
            key = (when, e[6])   # a forked session copies old prompts under new ids
            if key not in seen: seen.add(key); prompts.append((when, sid, cwd, e[6]))
        elif k == 'g': pics[when] = e[6]
        elif k == 'i':
            if when not in seen: seen.add(when); stops.append(when)
        elif k == 'c': compacts += 1
        else:
            mid = e[6] or uid; old = msgs.get(mid)   # one reply is stored as several rows, each repeating its usage
            msgs[mid] = (old[0] if old else when, e[7], tuple(map(max, old[2], e[8])) if old else e[8], side, sid)
            for t in e[9]: tools.setdefault(t[0], (t[1], t[2], t[3], when, side, t[4]))
    if not prompts: raise SystemExit(f'No prompts found for {a.year}')
    day = lambda w: w.date().isoformat(); mon = lambda w: w.month
    days = C.Counter(day(p[0]) for p in prompts); ds = sorted(map(D.date.fromisoformat, days)); best = run = 1; end = ds[0]
    for x, y in zip(ds, ds[1:]):
        run = run + 1 if (y - x).days == 1 else 1
        if run > best: best, end = run, y
    secs = C.Counter()
    for x, y in zip(times, times[1:]):
        g = (y - x).total_seconds()
        if g <= 600: secs[mon(x)] += g      # gaps over 10 minutes count as time away
    words = [re.findall(r"[a-z']+", p[3].lower()) for p in prompts]; real = [m for m in msgs.values() if m[1] and m[1] != '<synthetic>']
    tok = [sum(m[2][i] for m in real) for i in range(4)]; names = C.Counter(t[0] for t in tools.values()); touched = {t[1] for t in tools.values() if t[1]}
    lens = sorted(map(len, words)); late = [p[0] for p in prompts if p[0].hour < 5]
    models = C.defaultdict(C.Counter)
    for m in real: models[mon(m[0])][m[1]] += 1
    per = C.Counter(p[1] for p in prompts)
    chat = C.defaultdict(list); daily = C.defaultdict(set)
    for p in prompts: chat[p[1]].append(p[0]); daily[day(p[0])].add(p[1])
    big = max(chat.values(), key=len); busy = max(days, key=days.get); many = max(daily, key=lambda d: len(daily[d]))
    bare = C.Counter(re.sub(r'[\s?.!,]+$', '', p[3].lower()).strip() for p in prompts)
    s = dict(year=a.year, covers=[day(prompts[0][0]), day(prompts[-1][0])], prompts=len(prompts), sessions=len(per), replies=len(real),
             active_days=len(ds), span_days=(ds[-1] - ds[0]).days + 1, streak=dict(days=best, start=(end - D.timedelta(best - 1)).isoformat(), end=end.isoformat()),
             calendar=dict(sorted(days.items())), hours=[sum(p[0].hour == h for p in prompts) for h in range(24)], weekdays=[sum(p[0].weekday() == d for p in prompts) for d in range(7)],
             latest_night=max(late, key=lambda w: (w.hour, w.minute)).strftime('%H:%M') if late else None,
             months={m: sum(mon(p[0]) == m for p in prompts) for m in range(1, 13)}, active_hours=round(sum(secs.values()) / 3600), active_hours_by_month={m: round(v / 3600, 1) for m, v in sorted(secs.items())},
             tokens=dict(input=tok[0], output=tok[1], cache_read=tok[2], cache_write=tok[3]), words_typed=sum(lens), median_prompt_words=lens[len(lens) // 2], short_prompts=sum(n <= 5 for n in lens),
             phrases={k: sum(bool(re.search(v, p[3], re.I)) for p in prompts) for k, v in PHRASES.items()}, openers={k: sum(bool(re.match(r'\W*' + k + r'\b', p[3], re.I)) for p in prompts) for k in ('hey', 'yes', 'ok', 'no')},
             questions=sum(p[3].rstrip().endswith('?') for p in prompts), interruptions=len(stops), compactions=compacts,
             tools=dict(names.most_common()), tool_calls=len(tools), files_touched=len(touched), lines_written=sum(t[2] for t in tools.values()),
             extensions=dict(C.Counter(os.path.splitext(f)[1] or 'none' for f in touched).most_common(12)), subagents=names['Agent'] + names['Task'],
             models=dict(C.Counter(m[1] for m in real).most_common()), models_by_month={m: dict(c.most_common()) for m, c in sorted(models.items())},
             busiest_day=dict(day=busy, prompts=days[busy]), most_chats_in_a_day=dict(day=many, chats=len(daily[many])), marathon=dict(prompts=len(big), start=day(big[0]), end=day(big[-1]), days=len({w.date() for w in big})),
             replies_typed={w: bare[w] for w in ('yes', 'continue', 'here', 'where', 'push it', 'check this')}, images_sent=sum(pics.values()), browser_actions=sum(v for k, v in names.items() if 'Browser__' in k or 'in-chrome__' in k or 'Claude_Preview__' in k),
             programs=dict(C.Counter(w for t in tools.values() for w in t[5]).most_common(12)), hot_files=dict(C.Counter(t[1] for t in tools.values() if t[1]).most_common(6)), projects=dict(C.Counter(project(p[2]) for p in prompts).most_common()), longest_session_prompts=max(per.values()))
    json.dump(s, open(HERE + '/stats.json', 'w'), indent=1); print('stats.json written:', s['prompts'], 'prompts', s['covers'])
    if a.explore:
        print(C.Counter(w for ws in words for w in set(ws) if len(w) > 2).most_common(110)); print(C.Counter(p[3].lower().strip(' .!') for p in prompts if len(p[3]) < 40).most_common(35))


if __name__ == '__main__': main()

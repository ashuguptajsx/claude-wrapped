#!/usr/bin/env python3
"""Count your own commits in the git repos on this laptop (read-only) and write git_stats.json.
Skips merges, stashes, copies of the same commit, and lockfiles or build output in line counts."""
import argparse, collections as C, datetime as D, json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); HOME = os.path.expanduser('~')
SKIP = {'node_modules', 'Library', '.Trash', '.git', '.venv', 'venv', '.claude', '.codex', '.cursor', '.cache', '.pub-cache', '.gradle', '.npm'}
JUNK = re.compile(r'(^|/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|pubspec\.lock|Podfile\.lock|poetry\.lock)$|(^|/)(node_modules|dist|build|\.next|vendor|coverage)/|\.(min\.js|map|snap)$')
LANG = {'.ts': 'TypeScript', '.tsx': 'TypeScript', '.js': 'JavaScript', '.jsx': 'JavaScript', '.mjs': 'JavaScript', '.cjs': 'JavaScript', '.py': 'Python', '.dart': 'Dart', '.css': 'CSS', '.scss': 'CSS', '.html': 'HTML', '.swift': 'Swift', '.kt': 'Kotlin', '.sh': 'Shell'}


def git(repo, *a):
    return subprocess.run(['git', '-C', repo, *a], capture_output=True, text=True, errors='replace', env={**os.environ, 'GIT_OPTIONAL_LOCKS': '0', 'GIT_NO_LAZY_FETCH': '1'}).stdout


def main():
    a = argparse.ArgumentParser(); a.add_argument('--year', type=int, default=D.date.today().year); a.add_argument('--explore', action='store_true'); a = a.parse_args()
    cfg = json.load(open(HERE + '/config.json')); mine = {e.lower() for e in cfg.get('git_emails') or [git(HOME, 'config', '--global', 'user.email').strip()]}
    repos = {}
    for d, sub, files in os.walk(HOME):
        if '.git' in sub or '.git' in files:
            common = git(d, 'rev-parse', '--path-format=absolute', '--git-common-dir').strip()
            if common: repos.setdefault(common, d)
        sub[:] = [s for s in sub if s not in SKIP] if d.count('/') - HOME.count('/') < 4 else []
    found = {}
    for common, d in sorted(repos.items()):
        url = re.sub(r'\.git$', '', git(d, 'remote', 'get-url', 'origin').strip()).rstrip('/'); name = '/'.join(url.split('/')[-2:]) or os.path.relpath(d, HOME)
        log = git(d, 'log', '--branches', '--remotes', '--tags', 'HEAD', '--no-merges', '--numstat', '--no-renames', '--format=%x1e%H%x1f%ae%x1f%aI%x1f%s%x1f%b%x1d')
        for rec in log.split('\x1e')[1:]:
            head, _, nums = rec.partition('\x1d'); sha, mail, when, subj, body = head.split('\x1f', 4); when = D.datetime.fromisoformat(when.replace('Z', '+00:00'))
            if mail.lower() not in mine or when.year != a.year: continue   # hours use the time zone the commit was made in
            key = (name, when, subj)                                     # a rebase or cherry-pick keeps author time and subject
            if key in found: continue
            add = rem = 0; langs = C.Counter()
            for l in nums.strip().splitlines():
                p = l.split('\t')
                if len(p) == 3 and p[0] != '-' and not JUNK.search(p[2]):
                    add += int(p[0]); rem += int(p[1]); lg = LANG.get(os.path.splitext(p[2])[1])
                    if lg: langs[lg] += int(p[0])
            found[key] = (sha, add, rem, langs, bool(re.search(r'co-authored-by:.*(claude|anthropic)', body, re.I)))
    if not found: raise SystemExit('No commits of yours found')
    K = sorted(found, key=lambda k: k[1].timestamp()); days = C.Counter(k[1].date() for k in K); ds = sorted(days); best = run = 1; end = ds[0]
    for x, y in zip(ds, ds[1:]):
        run = run + 1 if (y - x).days == 1 else 1
        if run > best: best, end = run, y
    langs = sum((v[3] for v in found.values()), C.Counter()); late = [k[1] for k in K if k[1].hour < 5]; s0 = lambda r: sum(bool(re.search(r, k[2], re.I)) for k in K)
    s = dict(year=a.year, covers=[ds[0].isoformat(), ds[-1].isoformat()], commits=len(K), active_days=len(ds), span_days=(ds[-1] - ds[0]).days + 1,
             streak=dict(days=best, start=(end - D.timedelta(best - 1)).isoformat(), end=end.isoformat()), busiest_day=max(days.values()),
             hours=[sum(k[1].hour == h for k in K) for h in range(24)], weekdays=[sum(k[1].weekday() == d for k in K) for d in range(7)], months={m: sum(k[1].month == m for k in K) for m in range(1, 13)},
             latest_night=max(late, key=lambda w: (w.hour, w.minute)).strftime('%H:%M') if late else None, added=sum(v[1] for v in found.values()), removed=sum(v[2] for v in found.values()),
             biggest_commit=max(v[1] for v in found.values()), languages=dict(langs.most_common()), repos=dict(C.Counter(k[0] for k in K).most_common()), with_claude=sum(v[4] for v in found.values()),
             verbs={w: s0(r) for w, r in {'fix': r'\bfix(e[sd]|ing)?\b', 'add': r'\badd(s|ed|ing)?\b', 'update': r'\bupdat(e[sd]?|ing)\b', 'remove': r'\bremov(e[sd]?|ing)\b', 'improve': r'\bimprov(e[sd]?|ing)\b', 'refactor': r'\brefactor'}.items()})
    subj = [k[2].strip().lower() for k in K]; s['quotes'] = {q: subj.count(q.lower()) for q in cfg.get('commit_quotes', []) if q.lower() in subj}; s['short_messages'] = sum(len(re.findall(r'\w+', x)) <= 2 for x in subj)
    json.dump(s, open(HERE + '/git_stats.json', 'w'), indent=1); print('git_stats.json written:', len(K), 'commits in', len(s['repos']), 'repos')
    if a.explore:
        print(json.dumps(s)); print(C.Counter(w for k in K for w in set(re.findall(r'[a-z]{3,}', k[2].lower()))).most_common(40)); print(sorted(((v[1], k[0], k[2][:60]) for k, v in found.items()), reverse=True)[:8]); print([k[2] for k in K if len(k[2]) < 14][:40])


if __name__ == '__main__': main()

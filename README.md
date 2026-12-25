# Claude Wrapped

A year of Claude Code chats as 19 animated slides, then your own git commits as 8 more, in one offline HTML file. Every slide is something to play with: throw the paper, drag the sun, pop the balloons. Inspired by [dev-wrapped](https://github.com/rishabhguptajs/dev-wrapped), which does the same for git.

    cp config.example.json config.json   # then edit it: name, folders, email
    sh update.sh              # this year
    sh update.sh --year 2026

Then open `claude-wrapped.html`. Slides are also saved as images in `export/`.

- `collect.py` reads `~/.claude/projects` (read-only) and saves counts to `stats.json`. No prompt text is stored.
- `config.json` has the name, the personality title and which folders get a name on the projects slide. Everything else is grouped as "Everything else". `files` does the same for the most edited files.
- `collect_git.py` counts your commits in the repos on this laptop (read-only) and saves `git_stats.json`. `git_emails` in `config.json` decides which commits are yours.
- `engine.js` is the stage: the character, physics, transitions, particles and controls.
- `app.js` and `activity.js` draw the Claude slides and `personal.js` the git ones, one object each.
- `sound.js` makes the music and slide sounds in code. Press M or the button to mute.
- `public/index.html` is the published page. If that folder exists, `update.sh` refreshes it.
- `stats.json` and `git_stats.json` contain folder paths and repo names, so don't share them. The HTML and images don't.

Only chats still on this machine are counted, so claude.ai and other computers are missing.
Fonts: Bowlby One and Cabin, SIL Open Font License (see `fonts/`).
Needs python 3.9+, node 22+ and Chrome.

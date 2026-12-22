@AGENTS.md

## Workflow rules

- **No AI attribution anywhere.** Never mention Claude, Anthropic, or any AI assistant in commit messages, merge/pull request titles or descriptions, code comments, or any other output. No `Co-Authored-By` trailers and no "Generated with" lines.
- **No worktrees.** Always work directly in this checkout; never create or use a git worktree.
- **Branch from main before every task.** Before starting any task, switch to `main`, pull the latest, and create a new branch from it (e.g. `git switch main; git pull --ff-only; git switch -c <type>/<short-name>`). Never commit directly to `main`.

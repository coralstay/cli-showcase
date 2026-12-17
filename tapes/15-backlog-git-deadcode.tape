Output docs/assets/gifs/15-backlog-git-deadcode.gif
Source tapes/_common.tape

Hide
Type `export PATH="$HOME/githubs/bin:$PATH" NO_COLOR=1`
Enter
Type `setopt INTERACTIVE_COMMENTS && PROMPT='ai-agent@coralstay ~/githubs %% '`
Enter
Type "cd ~/githubs && clear"
Enter
Sleep 400ms
Show

Type "# 1. Query open (To Do) Backlog.md tasks with BACKLOG_CWD and slice top lines"
Enter
Sleep 250ms
Type "BACKLOG_CWD=coralstay-software-factory/components/claude-code-agile-hooks backlog task list -s 'To Do' --plain --limit 10 | grep -v '^$' | head -n 6"
Enter
Sleep 4000ms

Type "# 2. Extract recent git commit hashes via awk and scan dead code via vulture"
Enter
Sleep 250ms
Type "git -c log.mailmap=false -C cli-showcase log -n 5 --oneline | awk '{print $1}'"
Enter
Sleep 2400ms
Type "vulture --min-confidence 80 cli-showcase/scripts | wc -l"
Enter
Sleep 3000ms

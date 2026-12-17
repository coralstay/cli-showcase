Output docs/assets/gifs/06-checkpoint-kray.gif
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

Type "# 1. Inspect cross-repo session checkpoints as canonical JSON"
Enter
Sleep 250ms
Type "ck ls --json | jq '{tool, command, verdict, summary}'"
Enter
Sleep 2200ms

Type "# 2. List 22 eBPF wire-to-code protocol dissectors"
Enter
Sleep 250ms
Type "krayctl proto list --json | jq '{tool, command, verdict, total: .summary.total, sample: [.items[:4][] | {id, name, osi}]}'"
Enter
Sleep 3800ms

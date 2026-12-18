Output docs/assets/gifs/17-turn-matrix-rubric.gif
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

Type "# 1. Capture a per-turn command snapshot (NDJSON) and score Experiment 2 rubric via pipe"
Enter
Sleep 250ms
Type `cli-matrix capture --record-cmd "cli-catalog list --kind self --json | cli-audit --from-stdin --strict --json | jq '.summary'" --experiment EXP-2 --arm cli-only --task TASK-01 --format ndjson | cli-matrix rubric --from-stdin --strict --json | jq '{tool, verdict, summary, axis2: .items[1], axis5: .items[4]}'`
Enter
Wait+Screen@15s /"axis5":/
Sleep 2800ms

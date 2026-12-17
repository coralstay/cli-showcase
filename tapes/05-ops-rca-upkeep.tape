Output docs/assets/gifs/05-ops-rca-upkeep.gif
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

Type "# 1. Search root-cause analysis records as streaming NDJSON"
Enter
Sleep 250ms
Type "troubleshooting search 'short read' --format ndjson | jq '{tool, id, title, match_count, sample_line}'"
Enter
Sleep 2200ms

Type "# 2. Verify operational runbooks, rule sync, and local/ secret protection"
Enter
Sleep 250ms
Type "upkeep status --json | jq '{tool, verdict, summary: {runbooks: .summary.runbooks, scripts: .summary.scripts, rule_status: .summary.rule_status, local_gitignored: .summary.local_gitignored}}'"
Enter
Sleep 3500ms

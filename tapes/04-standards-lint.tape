Output docs/assets/gifs/04-standards-lint.gif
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

Type "# 1. Stream engineering standard docs into source-header status (file count)"
Enter
Sleep 250ms
Type "eng-standards list --format ndjson | source-header status --from-stdin --json | jq '{tool, command, verdict, files_checked: .summary.total, sample: [.items[:3][] | {path, status}]}'"
Enter
Sleep 2600ms

Type "# 2. Strict 4-section header lint across all 8 standards documents"
Enter
Sleep 250ms
Type "eng-standards list --format ndjson | source-header lint --from-stdin --strict --json | jq '{tool, command, verdict, summary}'"
Enter
Sleep 3200ms

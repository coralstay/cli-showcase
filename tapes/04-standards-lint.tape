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

Type "# 1. Query engineering standards (PMBOK 8th, SWEBOK V4, ISO 29119, OWASP ASVS)"
Enter
Sleep 250ms
Type "eng-standards list --json | jq '{tool, count: .summary.count, docs: [.items[].id]}'"
Enter
Sleep 2200ms

Type "# 2. Pipe NDJSON paths straight into source-header linter"
Enter
Sleep 250ms
Type "eng-standards list --format ndjson | source-header lint --from-stdin --json | jq '{tool, command, verdict, summary}'"
Enter
Sleep 3500ms

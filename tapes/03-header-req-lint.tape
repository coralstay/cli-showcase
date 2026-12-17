Output docs/assets/gifs/03-header-req-lint.gif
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

Type "# 1. Stream document paths as NDJSON into ISO/IEC/IEEE 29148 requirements linter"
Enter
Sleep 250ms
Type "source-header status --format ndjson cli-showcase/specs/SRS.md | req-lint check --from-stdin --strict --json | jq '{tool, command, verdict, total: .summary.total_requirements, errors: .summary.errors, warnings: .summary.warnings}'"
Enter
Sleep 2400ms

Type "# 2. Bidirectional Goal <-> REQ <-> Test traceability check (RTM)"
Enter
Sleep 250ms
Type "req-lint check cli-showcase/specs/SRS.md --require-trace cli-showcase/specs/RTM.md --strict --json | jq '{tool, command, verdict, total: .summary.total_requirements, errors: .summary.errors, warnings: .summary.warnings}'"
Enter
Sleep 3500ms

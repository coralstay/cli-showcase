Output docs/assets/gifs/18-docsync-refactoring-gates.gif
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

Type "# 1. Strict offline documentation parity check (docsync)"
Enter
Sleep 250ms
Type `docsync check cli-showcase --strict --json | jq '{tool, command, verdict, summary}'`
Enter
Wait+Screen@15s /"strict": true/
Sleep 1200ms

Type "# 2. Mechanical & domain refactoring verification gates"
Enter
Sleep 250ms
Type `refactoring-mechanical catalog --json | jq '{tool, command, verdict, summary}' && refactoring-domain evolve dev-tools/refactoring-domain/corpus --strict --json | jq '{tool, command, verdict, summary: {fixtures_total: .summary.fixtures_total, passed: .summary.passed, failed: .summary.failed, regressions: .summary.regressions}}'`
Enter
Wait+Screen@15s /"regressions": 0/
Sleep 2800ms

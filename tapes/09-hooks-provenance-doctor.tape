Output docs/assets/gifs/09-hooks-provenance-doctor.gif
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

Type "# 1. Check git commit provenance hook and format summary as YAML via yq"
Enter
Sleep 250ms
Type `git-commit-tool status --json cli-showcase | yq -P '{"tool": .tool, "verdict": .verdict, "summary": .summary}'`
Enter
Sleep 2400ms

Type "# 2. Run agile & TDD runtime hooks doctor in canonical JSON"
Enter
Sleep 250ms
Type "agile-hooks-install --doctor --json | jq '{tool, command, verdict, summary}'"
Enter
Sleep 3200ms

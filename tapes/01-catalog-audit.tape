Output docs/assets/gifs/01-catalog-audit.gif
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

Type "# 1. Discover self-made CLIs from the single-source catalog"
Enter
Sleep 250ms
Type "cli-catalog list --kind self | head -n 9"
Enter
Sleep 1800ms

Type "# 2. Pipe catalog entries into black-box contract auditor (CLI-01..CLI-09)"
Enter
Sleep 250ms
Type "cli-catalog list --kind self --json | jq -r '.items[:5][].cmd' | cli-audit --from-stdin --jobs 4 --help-contract --broken-pipe --strict --json | jq '{tool, verdict, summary}'"
Enter
Sleep 7500ms

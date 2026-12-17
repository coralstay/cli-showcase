Output docs/assets/gifs/07-toolchain-matrix-catalog.gif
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

Type "# 1. Inspect runtime matrix across all 33 workspace repositories"
Enter
Sleep 250ms
Type "dev-toolchain runtime matrix --json | jq '{tool, command, verdict, summary}'"
Enter
Sleep 3800ms

Type "# 2. Cross-check all ~/githubs/bin symlinks against the SSOT catalog"
Enter
Sleep 250ms
Type `find ~/githubs/bin -maxdepth 1 -type l -exec basename {} \; | sort | cli-catalog show --from-stdin --json | jq '{tool, command, verdict, count: .summary.count, sample: [.items[:4][] | {cmd, kind, domain}]}'`
Enter
Sleep 4000ms

Output docs/assets/gifs/14-ops-scripts-archive-dryrun.gif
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

Type "# 1. Stream upkeep operational scripts into source-header status"
Enter
Sleep 250ms
Type "upkeep scripts --format ndjson | source-header status --from-stdin --json | jq '{tool, command, verdict, scripts: .summary.total}'"
Enter
Sleep 2200ms

Type "# 2. Check optional launchd daemon status (FAIL if uninstalled) & uninstall dry-run"
Enter
Sleep 250ms
Type "(central-docs --launchd-status --json || true) | jq '{tool, command, verdict, installed: .summary.installed}'"
Enter
Sleep 2000ms
Type "dev-toolchain-uninstall --dry-run --yes --json | jq '{tool, command, verdict, summary}'"
Enter
Hide
Wait+Screen@35s /validation_exit_code/
Show
Sleep 3200ms

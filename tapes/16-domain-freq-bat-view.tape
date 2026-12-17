Output docs/assets/gifs/16-domain-freq-bat-view.gif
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

Type "# 1. Aggregate domain frequency across all 56 ~/githubs/bin tools (sort | uniq -c)"
Enter
Sleep 250ms
Type `find ~/githubs/bin -maxdepth 1 -type l -exec basename {} \; | sort | cli-catalog show --from-stdin --json | jq -r '.items[].domain' | sort | uniq -c | sort -rn | head -n 8`
Enter
Wait+Screen@15s /toolchain/
Sleep 800ms

Type "# 2. Preview governed SRS frontmatter through non-interactive bat pager"
Enter
Sleep 250ms
Type "cat cli-showcase/specs/SRS.md | head -n 9 | bat --style plain --paging never"
Enter
Sleep 2800ms

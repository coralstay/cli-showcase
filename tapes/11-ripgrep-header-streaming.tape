Output docs/assets/gifs/11-ripgrep-header-streaming.gif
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

Type "# 1. Find Python scripts with rg, normalize via sed, check header status"
Enter
Sleep 250ms
Type `rg -l --glob '*.py' 'def ' cli-showcase/scripts | sed 's|^\./||' | source-header status --from-stdin --json | jq '{tool, command, verdict, files: .summary.total, items: [.items[] | {path, status}]}'`
Enter
Sleep 2500ms

Type "# 2. Enforce strict 4-section header lint on all discovered Python files"
Enter
Sleep 250ms
Type "rg -l --glob '*.py' 'def ' cli-showcase/scripts | source-header lint --from-stdin --strict --json | jq '{tool, verdict, summary}'"
Enter
Sleep 3000ms

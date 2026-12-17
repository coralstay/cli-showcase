Output docs/assets/gifs/12-polyglot-static-lint.gif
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

Type "# 1. Pipe Python source into ruff JSON linter via stdin (-)"
Enter
Sleep 250ms
Type `cat cli-showcase/scripts/build_site.py | ruff check --output-format json - | jq '{tool: "ruff", findings: length}'`
Enter
Sleep 2000ms

Type "# 2. Pipe POSIX shell entrypoint into shellcheck JSON analyzer via stdin (-)"
Enter
Sleep 250ms
Type `cat dev-tools/dev-toolchain/install.sh | shellcheck -f json - | jq '{tool: "shellcheck", findings: length}'`
Enter
Sleep 2200ms

Type "# 3. Quantify codebase lines by language with tokei JSON output"
Enter
Sleep 250ms
Type `tokei --output json cli-showcase/scripts | jq '{languages: (keys | map(select(. != "Total"))), total_code: .Total.code}'`
Enter
Sleep 2800ms

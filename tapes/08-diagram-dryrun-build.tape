Output docs/assets/gifs/08-diagram-dryrun-build.gif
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

Type "# 1. Discover and deterministically sort Graphviz diagram sources"
Enter
Sleep 250ms
Type "find coralstay-software-factory/design -name '*.dot' | sort"
Enter
Sleep 1800ms

Type "# 2. Preview SVG render targets without mutating disk (--dry-run)"
Enter
Sleep 250ms
Type "find coralstay-software-factory/design -name '*.dot' | sort | build-diagrams --from-stdin --dry-run --json | jq '{tool, command, verdict, total: .summary.total, dry_run: .summary.dry_run, sample: [.items[:3][] | {source, path, status}]}'"
Enter
Sleep 3200ms

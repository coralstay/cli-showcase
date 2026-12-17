Output docs/assets/gifs/02-work-order-plan.gif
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

Type "# 1. Topological dependency DAG sort of open backlog tasks"
Enter
Sleep 250ms
Type "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | jq '{tool, verdict, levels: .summary.levels, tasks: .summary.tasks}'"
Enter
Sleep 1800ms

Type "# 2. Pipe sorted tasks straight into Java 25 agent-orchestrator planner"
Enter
Sleep 250ms
Type "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json | jq '{tool, command, verdict, summary, items: .items[:3]}'"
Enter
Sleep 4200ms

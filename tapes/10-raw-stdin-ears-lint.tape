Output docs/assets/gifs/10-raw-stdin-ears-lint.gif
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

Type "# Stream raw EARS SRS markdown via stdin (-) into req-lint and Python gate"
Enter
Sleep 250ms
Type `cat cli-showcase/specs/SRS.md | req-lint check - --strict --json | python3 -c 'import json,sys; d=json.load(sys.stdin); print(json.dumps({"verdict":d["verdict"],"reqs":d["summary"]["total_requirements"],"errors":d["summary"]["errors"]})); sys.exit(0 if d["verdict"]=="PASS" else 1)'`
Enter
Sleep 2600ms

Type "# Confirm deterministic release gate exit code (0 = PASS)"
Enter
Sleep 250ms
Type `echo "gate_exit=$?"`
Enter
Sleep 2400ms

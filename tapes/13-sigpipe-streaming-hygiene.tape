Output docs/assets/gifs/13-sigpipe-streaming-hygiene.gif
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

Type "# 1. Stream NDJSON records and cap context window to 5 lines (SIGPIPE safe)"
Enter
Sleep 250ms
Type `cli-catalog list --kind self --format ndjson | head -n 5 | python3 -c 'import json,sys; rows=[json.loads(l) for l in sys.stdin if l.strip()]; print(json.dumps({"streamed":len(rows),"cmds":[r["cmd"] for r in rows]}))'`
Enter
Sleep 2400ms

Type "# 2. Inject explicit tool names via printf into 7-rule parallel stdin audit"
Enter
Sleep 250ms
Type `printf '%s\n' cli-catalog cli-audit | cli-audit --from-stdin --jobs 2 --help-contract --broken-pipe --strict --json | jq '{tool, verdict, summary}'`
Enter
Wait+Screen@15s /"skip": 0/
Sleep 2800ms

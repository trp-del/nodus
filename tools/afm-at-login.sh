#!/bin/sh
# Keeps `fm serve`, the server of Apple's on-device model, running on this Mac from login on, so that "Suggest a tag" finds it.
# A plugin cannot start a program, so this is a login item of its own (a launch agent), in your own account only.
# Easiest: double-click afm-at-login.command (and afm-at-login-off.command to undo it) in Finder. Or in Terminal, on the Mac you use Logseq on (it runs only there; the owner, 21 December 2026):
#     sh tools/afm-at-login.sh on        start it now and at every login
#     sh tools/afm-at-login.sh off       stop it and take the login item away
#     sh tools/afm-at-login.sh status    whether the model answers
#     sh tools/afm-at-login.sh print     the login item as it would be written, touching nothing
# It listens on this Mac only (127.0.0.1), on port 1976 unless a number is given after the word: sh tools/afm-at-login.sh on 1977
# (then set the same number in Preferences, Suggest a tag). It needs the `fm` command of macOS 27, and its terms agreed once
# (`fm license`). Only the model on this Mac is ever asked, never Apple's cloud.
LABEL=org.nodus.fm-serve
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
PORT="${2:-1976}"
FM="$(command -v fm || echo /usr/bin/fm)"
plist() {
  cat <<XML
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>$FM</string><string>serve</string><string>--host</string><string>127.0.0.1</string><string>--port</string><string>$PORT</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>/dev/null</string>
  <key>StandardErrorPath</key><string>/dev/null</string>
</dict>
</plist>
XML
}
case "$1" in
  on)
    [ -x "$FM" ] || { echo "The fm command is not on this Mac (it comes with macOS 27)."; exit 1; }
    case "$PORT" in ''|*[!0-9]*) echo "The port must be a number."; exit 1;; esac
    "$FM" license --status 2>&1 | grep -qi "agreed" || echo "Note: run 'fm license' once to agree to its terms, or the server will not answer."
    mkdir -p "$HOME/Library/LaunchAgents"
    plist > "$PLIST"
    launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null
    launchctl bootstrap "gui/$(id -u)" "$PLIST" && echo "Started, and it will start at every login (port $PORT). Check: sh tools/afm-at-login.sh status $PORT"
    ;;
  off)
    launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null
    rm -f "$PLIST" && echo "Stopped, and the login item is gone."
    ;;
  status)
    if curl -s -m 3 "http://127.0.0.1:$PORT/health" | grep -q '"available":true'; then echo "The model answers on port $PORT."; else echo "Nothing answers on port $PORT."; fi
    [ -f "$PLIST" ] && echo "The login item is in place." || echo "There is no login item."
    ;;
  print) plist ;;
  *) echo "Use: sh tools/afm-at-login.sh on | off | status | print   (a port number may follow)"; exit 1 ;;
esac

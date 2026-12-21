#!/bin/sh
# Double-click this file in Finder: it starts Apple's on-device model server (fm serve) now and at every login, for "Suggest a tag".
# Terminal opens for a second, says what happened, and can be closed. To stop it and take the login item away, double-click
# afm-at-login-off.command. The work is in afm-at-login.sh beside it.
cd "$(dirname "$0")" || exit 1
sh afm-at-login.sh on
sleep 3
sh afm-at-login.sh status
echo
echo "You can close this window."

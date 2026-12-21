#!/bin/sh
# Double-click this file in Finder: it stops fm serve and takes away its login item (see afm-at-login.command).
cd "$(dirname "$0")" || exit 1
sh afm-at-login.sh off
echo
echo "You can close this window."

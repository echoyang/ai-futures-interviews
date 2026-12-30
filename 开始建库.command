#!/bin/sh
cd "$(dirname "$0")" || exit 1
python3 -B scripts/prepare.py --fetch --open
printf '\n按回车退出。'
read -r reply

#!/usr/bin/env bash
# Publish EVERYDAY to GitHub from Linux or macOS.
# Usage: ./publish.sh [remote-url]
#   ./publish.sh                                  -> https://github.com/richardbogdanwerner-svg/everyday-alpha.git
#   ./publish.sh https://github.com/you/repo.git  -> your own repository
set -euo pipefail
cd "$(dirname "$0")"

REMOTE="${1:-https://github.com/richardbogdanwerner-svg/everyday-alpha.git}"

echo "============================================"
echo " Publish EVERYDAY to GitHub"
echo "============================================"
echo

if ! command -v git >/dev/null 2>&1; then
  echo "Git was not found. Install it from https://git-scm.com/downloads and try again."
  exit 1
fi

echo "Step 1 of 3: make sure the repository exists."
echo "If the upload later says 'Repository not found', create it at:"
echo "  https://github.com/new"
echo "  Visibility: Public. Do not add a README or a .gitignore."
echo
printf "Press Enter when the repository exists. "
read -r _

echo
echo "Step 2 of 3: prepare the local repository."
if [ ! -d .git ]; then
  git init -b main
  git add -A
  git commit -m "Import EVERYDAY alpha"
fi
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REMOTE"
else
  git remote add origin "$REMOTE"
fi
git branch -M main
if ! git rev-parse -q --verify "refs/tags/v0.1.0-alpha.2" >/dev/null; then
  git tag -a v0.1.0-alpha.2 -m "Alpha release v0.1.0-alpha.2"
fi

echo
echo "Step 3 of 3: upload the code."
echo "Sign in to GitHub when it asks. A browser window may open."
echo
git push -u origin main
git push origin v0.1.0-alpha.2

echo
echo "Done. The code is at $REMOTE"
echo "Open the Actions tab there to watch the checks run."

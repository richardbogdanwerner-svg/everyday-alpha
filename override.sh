#!/usr/bin/env bash
# Replace the files in the GitHub repo with the files next to this script.
# Usage:
#   ./override.sh                         -> richardbogdanwerner-svg/everyday-alpha
#   ./override.sh <repo-url>              -> your own repo
#   ./override.sh <repo-url> --force      -> overwrite the branch history too
set -euo pipefail
cd "$(dirname "$0")"

REMOTE="https://github.com/richardbogdanwerner-svg/everyday-alpha.git"
FORCE=""
for arg in "$@"; do
  case "$arg" in
    --force) FORCE="1" ;;
    *) REMOTE="$arg" ;;
  esac
done

echo "============================================"
echo " Replace the files in the GitHub repo"
echo "============================================"
echo
echo "Target: $REMOTE"
echo "This copies the files next to this script over the repo, then commits and pushes."
echo

if ! command -v git >/dev/null 2>&1; then
  echo "Git was not found. Install it from https://git-scm.com/downloads and try again."
  exit 1
fi

printf "Use this target? Press Enter to continue, or type n to stop: "
read -r answer
[ "$answer" = "n" ] && exit 0

WORK="${TMPDIR:-/tmp}/everyday-override"
rm -rf "$WORK"

echo
echo "Step 1 of 3: copy the repo from GitHub."
git clone --depth 1 "$REMOTE" "$WORK"

echo
echo "Step 2 of 3: replace the files."
rsync -a --exclude '.git' --exclude 'node_modules' --exclude '.next' --exclude '*.zip' --exclude '*.bundle' ./ "$WORK"/ 2>/dev/null ||
  tar -cf - --exclude='.git' --exclude='node_modules' --exclude='.next' --exclude='*.zip' --exclude='*.bundle' . | tar -xf - -C "$WORK"

cd "$WORK"
git add -A
if git diff --cached --quiet; then
  echo "Nothing changed. The repo already has these files."
  exit 0
fi
git -c user.name="everyday" -c user.email="everyday@users.noreply.github.com" \
  commit -m "Replace files with the installable app build"

echo
echo "Step 3 of 3: send it to GitHub."
echo "Sign in to GitHub if it asks."
BRANCH=$(git rev-parse --abbrev-ref HEAD)
echo "Branch: $BRANCH"
if ! git push origin "HEAD:$BRANCH"; then
  if [ -n "$FORCE" ]; then
    echo "Normal push refused. Sending with --force as asked."
    git push --force origin "HEAD:$BRANCH"
  else
    echo
    echo "The normal push was refused. This happens when the histories do not match."
    echo "Run this again with --force to replace the branch on GitHub:"
    echo "  ./override.sh $REMOTE --force"
    echo "That rewrites the main branch. Earlier commits are replaced."
    exit 1
  fi
fi

echo
echo "Done. Open $REMOTE and check the file list."
echo "The CI workflow starts on its own."

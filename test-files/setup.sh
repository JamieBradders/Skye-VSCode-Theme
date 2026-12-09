#!/usr/bin/env bash
set -euo pipefail

# Create a new project
cd my-project
npm install tailwindcss @tailwindcss/vite
npx @tailwindcss/cli -i ./src/input.css -o ./src/output.css --watch

NAME="skye"
COUNT=$((1 + 2))

greet() {
  local who="${1:-world}"
  echo "Hello, $who! You have ${COUNT} messages."
}

if [[ -d "./node_modules" && "$NAME" == "skye" ]]; then
  greet "Skye"
elif command -v pnpm >/dev/null 2>&1; then
  pnpm install
else
  echo "Nothing to do" >&2
fi

for file in ./src/*.css; do
  echo "Processing ${file##*/}"
done

cat <<EOF | grep -i "skye" | wc -l
Skye theme
Another line
EOF

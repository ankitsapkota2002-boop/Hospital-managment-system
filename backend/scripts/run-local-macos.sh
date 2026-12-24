#!/bin/bash
set -euo pipefail
umask 077

cd -- "$(dirname -- "$0")/.."
archive="${1:-$HOME/Downloads/mongodb-macos-x86_64-7.0.24.tgz}"
csv="${2:-$HOME/Downloads/UKHospitalData.csv}"
runtime="$PWD/.local-mongodb"
binary="$runtime/bin/mongod"
archive_member="mongodb-macos-x86_64-7.0.24/bin/mongod"
archive_sha="5e84567b3d11690d4da8cf7f7fb9f98e2e0119a2cd32a78590f134215b455e5b"
pid_file="$runtime/mongod.pid"

if [[ ! -f "$archive" || ! -f "$csv" ]]; then
  printf '%s\n' "Wait for the official MongoDB archive and confirm the coursework CSV is in Downloads."
  exit 1
fi

actual_sha="$(shasum -a 256 "$archive" | cut -d ' ' -f 1)"
if [[ "$actual_sha" != "$archive_sha" ]]; then
  printf '%s\n' "The MongoDB archive does not match the official SHA-256 checksum."
  exit 1
fi

mkdir -p "$runtime/bin" "$runtime/data"
if [[ ! -x "$binary" ]]; then
  tar -xOzf "$archive" "$archive_member" > "$binary.tmp"
  chmod u+x "$binary.tmp"
  mv "$binary.tmp" "$binary"
fi

export MONGODB_URI="mongodb://127.0.0.1:27018/uelcare"
if [[ ! -r "$pid_file" ]] || ! kill -0 "$(cat "$pid_file")" 2>/dev/null; then
  "$binary" --version
  "$binary" --dbpath "$runtime/data" --logpath "$runtime/mongod.log" --logappend     --pidfilepath "$pid_file" --bind_ip 127.0.0.1 --port 27018 --fork
fi

if [[ ! -d node_modules/express || ! -d node_modules/mongoose || ! -d node_modules/csv-parse ]]; then
  npm install
fi

npm run import:patients -- "$csv"
npm run verify:backend
npm start

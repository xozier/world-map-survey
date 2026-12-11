#!/bin/sh
# Builds _site/: only what the public report needs (page, gallery, scripts, data the charts read, figures, thumbnails).
# Repository docs, the pipeline code and anything that names the repository are left out.
set -e
cd "$(dirname "$0")/.."
# the Vercel project link lives in .vercel at the repository root (not committed) and is copied in on every build,
# so a deploy always goes to the same project and never tries to connect a git repository
rm -rf _site && mkdir -p _site/results/figures _site/pipeline
[ -d .vercel ] && cp -R .vercel _site/.vercel
cp index.html gallery.html _site/
cp -R assets _site/assets
cp results/images.csv results/langs.csv results/historical_layouts.csv results/stats.json results/models.json _site/results/
cp -R results/figures/stacks results/figures/examples _site/results/figures/
cp results/figures/*.png _site/results/figures/
cp -R pipeline/thumbs _site/pipeline/thumbs
if grep -rIil --exclude-dir=.vercel -e github -e xozier _site; then echo "A file in _site names the repository" >&2; exit 1; fi
echo "_site ready: $(find _site -type f | wc -l | tr -d ' ') files, $(du -sh _site | cut -f1)"
echo "Deploy with: (cd _site && npx vercel deploy --prod --yes)"

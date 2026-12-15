# GeoEnvelope public beta

Public beta: https://ashish-kumar-ojha.github.io/bboxFinder/
Release: https://github.com/ashish-kumar-ojha/bboxFinder/commit/273f53fc59d2e14bd7bed6af67397f7a1043392a (gh-pages root, static app only).

After GEO-4 accuracy checks, the local production build and public URL passed Chrome desktop (1366×900) and emulated mobile touch (390×844). No sign-in. Searched Manhattan, drew a rectangle, verified clipboard values against the displayed envelope, pasted the default array to fit the map, and cleared all shapes.

Repeat with Node 26 and Chrome: npm test, npm run build:pages, npm run smoke -- https://ashish-kumar-ojha.github.io/bboxFinder/

Rollback: this is the first Pages release. To take it offline use repository Settings → Pages → Unpublish site. For future rollback, restore the entire known-good tree from 273f53fc59d2e14bd7bed6af67397f7a1043392a in a clean gh-pages checkout, commit and push to gh-pages, then repeat the public smoke test.

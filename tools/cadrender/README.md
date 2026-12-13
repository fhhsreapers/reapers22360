# CAD renders for the Robot page

Images in `images/eng/cad/` are rendered from the Onshape STEP export (`Master assembly.step`).

1. `python ../robot3d/step_to_glb.py "Master assembly.step" raw.glb 0.4 0.3`
2. `npm i three@0.170 esbuild && npx esbuild src.js --bundle --format=iife --outfile=bundle.js`
3. Put `raw.glb`, `bundle.js` and an `index.html` loading `bundle.js` in one folder, serve it on port 8766
4. `node shoot.js shots.json` (Playwright, transparent PNGs; `explode` moves top level subassemblies, `parts` spreads a subassembly's parts, `points` gives hotspot positions)
5. `python post.py in.png out.jpg 1600 1200 '{"turret":[x,y]}'` crops, centres on the dark stage and maps hotspot positions

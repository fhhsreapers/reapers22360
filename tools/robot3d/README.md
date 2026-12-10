# 3D robot viewer

The Robot page shows a spinning, backgroundless `models/lil-grim.glb` with `js/robot3d.js` (three.js bundled, built from `robot3d.src.js`).

## Updating the model from a new Onshape STEP export

Needs Python with `cadquery-ocp trimesh fast-simplification scipy networkx`, and Node with `gltfpack` and `esbuild`.

1. `python step_to_glb.py "Master assembly.step" raw.glb 0.4 0.3` (tessellate, keeps CAD colors)
2. `gltfpack -i raw.glb -o slim.glb -si 0.08 -se 0.007 -noq` (simplify each part)
3. `python merge_and_slim.py slim.glb merged.glb 0.25` (thin out wheel rollers, screws, gears; one mesh per color)
4. `gltfpack -i merged.glb -o lil-grim.glb -cc -kn` (compress), copy to `models/`, bump `?v=` in robot.html

## Rebuilding the viewer script

`npm i three esbuild`, then
`npx esbuild robot3d.src.js --bundle --minify --format=iife --target=es2019 --outfile=../../js/robot3d.js`

Note: the model uses meshopt compression, which runs WebAssembly. If a Content Security Policy is added, `script-src` needs `'wasm-unsafe-eval'`.

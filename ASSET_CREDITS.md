# Asset credits
The reference JPG and exam PDF are private development inputs and excluded from the site. Original artwork and font notices are tracked here as assets are added.

- Gallery, Folio, Meridian, coast, mint, studio, medal relief, camera and material designs created for SkillSwap by Mohd Umair with Codex and Blender. Source in [art](./art). No third-party model downloads. The built-in Blender font is used as triangulated letter contours only. The scripts, exported meshes and renders are included with the project for distribution as part of SkillSwap.
- [Bodoni Moda](https://github.com/indestructible-type/Bodoni) by the Bodoni Moda Project Authors and [Manrope](https://github.com/googlefonts/manrope) by the Manrope Project Authors, unmodified Latin web subsets from Fontsource. SIL Open Font License 1.1, keep both notices in public/licenses.
- [Three.js](https://github.com/mrdoob/three.js), Three.js authors, MIT. Includes Reflector (custom shader supplied here) and RoomEnvironment. [Meshoptimizer](https://github.com/zeux/meshoptimizer) by Arseny Kapoulkine, MIT, decoder distributed through Three.js. [Lucide](https://lucide.dev/license) icons by Lucide contributors and Cole Bemis, ISC and MIT. Retain notices in public/licenses.

## Rebuild inventory

The original meshes in public/atlas are coast.glb, studio.glb and mint.glb. art/atlas.py, objects.py, ambient.py and finish.py construct, shade, render and export them. art/pack.sh uses glTF Transform to compress the meshes. The original camera, clock, keys, dictionary stack, globe, record, colour fan and balanced stones are Cycles renders produced by art/collections.py. The desktop and portrait posters are still captures from those same SkillSwap scenes via art/posters.mjs. The wordmark, favicon and token share an original paired-page motif. Screenshots in the documentation show the implemented application. No online images or models are required.

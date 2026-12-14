#!/bin/sh
set -eu
for model in coast mint studio; do
  npx --yes --package=@gltf-transform/cli@4.5.1 gltf-transform meshopt "art/build/$model.glb" "public/atlas/$model.glb" --quantize-position 16
done

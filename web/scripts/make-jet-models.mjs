// Makes small, geometry-only copies of the repo's aircraft models for the
// wireframe blueprints. Run from web/: node scripts/make-jet-models.mjs
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, prune, quantize, weld } from '@gltf-transform/functions'

const jobs = {
  'raptor.glb': 'f22.glb',
}
const DROP = /wheel|gear|tire|seat|cockpit|light|hud|nozzle_interior/i
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)

for (const [src, out] of Object.entries(jobs)) {
  const doc = await io.read(`../assets/${src}`)
  const root = doc.getRoot()
  for (const node of root.listNodes()) {
    const meshName = node.getMesh()?.getName() ?? ''
    if (DROP.test(node.getName()) || DROP.test(meshName)) node.dispose()
  }
  for (const mat of root.listMaterials()) {
    const name = mat.getName()
    if (/hud|landingLights/i.test(name)) {
      for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) if (p.getMaterial() === mat) p.dispose()
    }
  }
  for (const tex of root.listTextures()) tex.dispose()
  for (const mesh of root.listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      for (const sem of prim.listSemantics()) if (sem !== 'POSITION') prim.setAttribute(sem, null)
    }
  }
  await doc.transform(prune(), dedup(), weld(), quantize({ quantizePosition: 14 }))
  await io.write(`public/jets/${out}`, doc)
  console.log(out)
}

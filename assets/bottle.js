/* ═══════════════════════════════════════════════════════
   MISS CHILL · shared 3D bottle (homepage intro + product page)
   One place for the model file, materials and light.
   ═══════════════════════════════════════════════════════ */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/* Change the model here only.
   Web version: meshopt-compressed geometry + WebP textures (1.4 MB).
   Source file (5.4 MB) stays in the project root, not deployed.
   Rebuild after a new export:
     npx @gltf-transform/cli prune  source.glb a.glb
     npx @gltf-transform/cli webp   a.glb w.glb --quality 88
     npx @gltf-transform/cli meshopt w.glb assets/models/miss-chill.glb --level medium */
export const MODEL_URL = 'assets/models/miss-chill.glb';

/* Glare strength. 0 = no glare, the bottle exactly as exported.
   Test in the browser with ?glare=0 / ?glare=.8 */
const Q = new URLSearchParams(location.search);
export const GLARE = Q.has('glare') ? parseFloat(Q.get('glare')) : .65;

/* Light comes from a neutral room, independent of the
   bordeaux page background (that is plain CSS behind a
   transparent canvas). */
function neutralEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  pmrem.dispose();
  return tex;
}

/* Glare map: black room with a few tall softbox strips.
   Used only by the additive glare layer, so it adds streaks
   and never darkens or tints the bottle. */
function glareEnvironment(renderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x000000);
  const strip = (w, h, x, y, z, ry, intensity, color = 0xffffff, rx = 0) => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, 0);
    env.add(mesh);
  };
  strip(.16, 9, -4.5, 0, 3, Math.PI * .3, 2);
  strip(.18, 9, 4.8, 0, 1.5, -Math.PI * .4, 3);
  strip(.22, 9, 2.5, 0, -4.5, -Math.PI * .85, 2.6);
  strip(3, .3, 0, 5.5, 0, 0, 1.2, 0xfff0dc, Math.PI / 2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, .02).texture;
  pmrem.dispose();
  return tex;
}

let glareMap = null;

export function setupStage(renderer, scene) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  scene.environment = neutralEnvironment(renderer);
  if (GLARE > 0) glareMap = glareEnvironment(renderer);
}

/* Additive glare layer on the glass: same shape, only reflections.
   A plain mirror (metal, no clearcoat): it reflects the glare map
   1:1, so black room = nothing added, strips = streaks. Simple
   shader, no clearcoat/Fresnel maths that can misbehave on the
   grazing edges of the hollow glass. */
function addGlare(mesh) {
  const glare = new THREE.MeshStandardMaterial({
    color: 0xffffff, metalness: 1, roughness: .07,
    envMap: glareMap, envMapIntensity: GLARE,
    transparent: true, depthWrite: false,
    // Add light to the colour, but leave the canvas alpha alone.
    // Plain additive blending also adds alpha: the see-through glass
    // turned opaque there and showed black instead of the bordeaux
    // CSS background behind the canvas.
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  const shine = new THREE.Mesh(mesh.geometry, glare);
  shine.renderOrder = 4;
  mesh.add(shine);
  return glare;
}

/* Loads the bottle, centred on its bounding box.
   Materials stay as exported (the glass gets its transparency
   from the GLB's vertex colours); only draw order is set so the
   see-through glass and liquid layer correctly.
   Resolves { model, height, size, glare } */
export function loadBottle({ onProgress } = {}) {
  return new Promise((resolve, reject) => {
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(MODEL_URL, gltf => {
      const model = gltf.scene;
      let glare = null;
      const glass = [];
      model.traverse(o => {
        if (!o.isMesh) return;
        const name = o.material.name || '';
        if (/Glas/i.test(name)) { o.material.envMapIntensity = .55; o.material.depthWrite = false; o.renderOrder = 3; glass.push(o); }
        else if (/vloeistof/i.test(name)) { o.material.depthWrite = false; o.renderOrder = 1; }
        else o.renderOrder = 2;
      });
      if (glareMap) glass.forEach(o => { glare = addGlare(o); });
      const box = new THREE.Box3().setFromObject(model);
      model.position.sub(box.getCenter(new THREE.Vector3()));
      const size = box.getSize(new THREE.Vector3());
      resolve({ model, height: size.y, size, glare });
    }, e => { if (onProgress && e.total) onProgress(e.loaded / e.total); }, reject);
  });
}

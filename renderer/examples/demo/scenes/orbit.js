import { standardRig, shadowFloor, keyframeCamera, glossy, metal, glass, matte, circlePositions, noiseSculpt } from '../../../lib/index.js';

// Shot 1: four materials in a circle, a sculpted blob, and a moving camera.
export function setup({ THREE, scene, camera, width, height }) {
  camera.aspect = width / height;
  standardRig(scene);
  shadowFloor(scene, { y: -1.2 });

  const mats = [glossy('#d9482b'), metal('#c9d1d9'), glass('#9ad7ff'), matte('#7c6f9f')];
  circlePositions(mats.length, { radius: 2.6, y: -0.7 }).forEach((p, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 48, 32), mats[i]);
    m.position.set(...p);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  });

  const blob = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), glossy('#f2b134'));
  blob.position.set(0, 1.2, 0);
  blob.castShadow = true;
  scene.add(blob);
  const sculpt = noiseSculpt(blob.geometry, {
    amplitude: 0.18, frequency: 1.4, speed: 0.5, seed: 7,
    brush: { point: [0.7, 0.7, 0], radius: 0.6, strength: -0.25 },
  });

  const cam = keyframeCamera(camera, [
    { t: 0, pos: [6, 3, 8], look: [0, 0, 0], fov: 40 },
    { t: 3, pos: [0, 4, 7], look: [0, 0.5, 0], fov: 45 },
    { t: 6, pos: [-6, 2.5, 6], look: [0, 0, 0], fov: 40 },
  ]);

  return {
    update(t) {
      cam(t);
      sculpt(t);
    },
  };
}

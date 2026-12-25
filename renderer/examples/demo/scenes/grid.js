import { standardRig, shadowFloor, keyframeCamera, checkerTexture, timeShader, gridPositions, matte } from '../../../lib/index.js';

// Shot 2: a shader backdrop with uTime, and textured boxes in a grid.
export function setup({ THREE, scene, camera, width, height }) {
  camera.aspect = width / height;
  standardRig(scene);
  shadowFloor(scene, { y: -1.2 });

  const sh = timeShader();
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), sh.material);
  backdrop.position.set(0, 1, -5);
  scene.add(backdrop);

  const tex = checkerTexture({ cells: 6 });
  const boxMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
  const boxes = gridPositions(9, { cols: 3, spacing: 1.7, y: -0.4 }).map((p, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), i % 2 ? boxMat : matte('#4a7fd1'));
    b.position.set(...p);
    b.castShadow = true;
    b.receiveShadow = true;
    scene.add(b);
    return b;
  });

  const cam = keyframeCamera(camera, [
    { t: 0, pos: [0, 3, 9], look: [0, 0, 0], fov: 42 },
    { t: 4, pos: [0, 6, 7], look: [0, 0, 0], fov: 42 },
  ]);

  return {
    update(t) {
      cam(t);
      sh.setTime(t);
      boxes.forEach((b, i) => { b.rotation.y = t * 0.8 + i * 0.3; });
    },
  };
}

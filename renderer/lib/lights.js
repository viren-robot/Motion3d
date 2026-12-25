import * as THREE from 'three';

// Standard three-point rig with a shadow-casting key light. The host enables shadow maps.
export function standardRig(scene, { target = [0, 0, 0], intensity = 1, shadowMapSize = 2048 } = {}) {
  const ambient = new THREE.HemisphereLight(0xffffff, 0x202030, 0.35 * intensity);
  const key = new THREE.DirectionalLight(0xffffff, 2.4 * intensity);
  key.position.set(5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0004;
  const fill = new THREE.DirectionalLight(0x8fa6ff, 0.6 * intensity);
  fill.position.set(-6, 3, 4);
  const rim = new THREE.DirectionalLight(0xffd9a8, 1.0 * intensity);
  rim.position.set(-3, 5, -7);
  const t = new THREE.Vector3(...target);
  for (const l of [key, fill, rim]) { l.target.position.copy(t); scene.add(l, l.target); }
  scene.add(ambient);
  return { ambient, key, fill, rim };
}

// A matte floor that receives shadows.
export function shadowFloor(scene, { size = 30, y = -1.2, color = '#1c1f29' } = {}) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

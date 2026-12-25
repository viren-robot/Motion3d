import * as THREE from 'three';

// Catmull-Rom point along evenly spaced control points; u in [0, 1].
export function catmullRomPoint(points, u) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  return curve.getPoint(Math.min(1, Math.max(0, u)));
}

// keys: [{ t, pos:[x,y,z], look:[x,y,z], fov? }] with increasing t.
// Returns camera(t) that places the camera for global/local time t (clamped to the keys).
export function keyframeCamera(camera, keys) {
  if (!keys.length) throw new Error('keyframeCamera needs at least one key');
  const sorted = [...keys].sort((a, b) => a.t - b.t);
  const n = sorted.length;
  const posCurve = new THREE.CatmullRomCurve3(sorted.map((k) => new THREE.Vector3(...k.pos)), false, 'centripetal');
  const lookCurve = new THREE.CatmullRomCurve3(sorted.map((k) => new THREE.Vector3(...k.look)), false, 'centripetal');
  const target = new THREE.Vector3();

  return function setCamera(t) {
    let u = 0;
    let fov = sorted[0].fov ?? camera.fov;
    if (n > 1) {
      if (t <= sorted[0].t) u = 0;
      else if (t >= sorted[n - 1].t) u = 1;
      else {
        let i = 0;
        while (i < n - 2 && t > sorted[i + 1].t) i++;
        const a = sorted[i];
        const b = sorted[i + 1];
        const f = (t - a.t) / (b.t - a.t);
        u = (i + f) / (n - 1);
        fov = (a.fov ?? fov) + ((b.fov ?? a.fov ?? fov) - (a.fov ?? fov)) * f;
      }
    }
    camera.position.copy(posCurve.getPoint(u));
    target.copy(lookCurve.getPoint(u));
    camera.lookAt(target);
    if (camera.fov !== fov) {
      camera.fov = fov;
    }
    camera.updateProjectionMatrix();
    return camera;
  };
}

import * as THREE from 'three';

export const glossy = (color = '#d9482b') =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 });

export const metal = (color = '#c9d1d9') =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 1 });

export const glass = (color = '#9ad7ff') =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, metalness: 0, transmission: 0.9, thickness: 0.5, ior: 1.5 });

export const matte = (color = '#7c6f9f') =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0 });

const DEFAULT_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const DEFAULT_FRAG = `
uniform float uTime;
varying vec2 vUv;
void main() {
  vec3 c = 0.5 + 0.5 * cos(uTime + vec3(0.0, 2.0, 4.0) + vUv.xyx * 3.0);
  gl_FragColor = vec4(c, 1.0);
}`;

// Custom ShaderMaterial with a uTime uniform. setTime(t) updates it each frame. UVs are available as vUv.
export function timeShader({ vertex = DEFAULT_VERT, fragment = DEFAULT_FRAG, uniforms = {} } = {}) {
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { uTime: { value: 0 }, ...uniforms },
  });
  return {
    material,
    setTime(t) { material.uniforms.uTime.value = t; },
  };
}

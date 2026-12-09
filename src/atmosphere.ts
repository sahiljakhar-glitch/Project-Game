import * as THREE from "three";

/** Atmospheric gradient sky with a soft solar glow, avoiding a flat background colour. */
export function addSkyDome(scene: THREE.Scene): void {
  const geometry = new THREE.SphereGeometry(230, 32, 20);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x426f91) },
      horizonColor: { value: new THREE.Color(0xc5d2c7) },
      sunColor: { value: new THREE.Color(0xffd6a0) },
      sunDirection: { value: new THREE.Vector3(-0.55, 0.48, -0.42).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldDirection;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldDirection = normalize(worldPosition.xyz - cameraPosition);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunColor;
      uniform vec3 sunDirection;
      varying vec3 vWorldDirection;
      void main() {
        float h = clamp(normalize(vWorldDirection).y * 0.5 + 0.5, 0.0, 1.0);
        float gradient = smoothstep(0.04, 0.82, h);
        vec3 sky = mix(horizonColor, topColor, gradient);
        float sunGlow = pow(max(dot(normalize(vWorldDirection), normalize(sunDirection)), 0.0), 18.0);
        float halo = pow(max(dot(normalize(vWorldDirection), normalize(sunDirection)), 0.0), 3.0);
        sky = mix(sky, sunColor, sunGlow * 0.52 + halo * 0.10);
        gl_FragColor = vec4(sky, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const dome = new THREE.Mesh(geometry, material);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  scene.add(dome);
}

import * as THREE from 'three';

export function crearLuces(scene) {
  const hemisferica = new THREE.HemisphereLight('#c9d3ff', '#2a1d16', 0.55);

  const principal = new THREE.DirectionalLight('#ffe9d2', 1.6);
  principal.position.set(5, 9, 7);
  principal.castShadow = true;
  principal.shadow.mapSize.set(2048, 2048);
  principal.shadow.camera.left = -5;
  principal.shadow.camera.right = 5;
  principal.shadow.camera.top = 5;
  principal.shadow.camera.bottom = -5;
  principal.shadow.camera.near = 1;
  principal.shadow.camera.far = 25;
  principal.shadow.bias = -0.0003;
  principal.shadow.normalBias = 0.03;
  principal.shadow.radius = 4;
  principal.shadow.autoUpdate = false;

  const foco = new THREE.SpotLight('#fff4e8', 16, 9, THREE.MathUtils.degToRad(24), 0.55, 2);
  foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024);
  foco.shadow.bias = -0.0002;
  foco.shadow.normalBias = 0.02;
  foco.shadow.autoUpdate = false;

  const neon = new THREE.PointLight('#ff5a2c', 14, 6, 2);
  neon.position.set(0, 3, 0);

  const estante = new THREE.PointLight('#ffd9ae', 2.5, 4.5, 2);

  scene.add(hemisferica, principal, principal.target, foco, foco.target, neon, estante);

  function actualizarSombras(cuadro) {
    principal.shadow.needsUpdate = cuadro % 2 === 0;
    foco.shadow.needsUpdate = cuadro % 2 === 1;
  }

  return { hemisferica, principal, foco, neon, estante, actualizarSombras };
}

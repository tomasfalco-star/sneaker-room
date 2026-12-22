import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function crearEscena(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0b0d');

  const camera = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.1, 120);
  camera.position.set(8, 6, 9);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  pmrem.dispose();

  const destino = new THREE.WebGLRenderTarget(canvas.clientWidth, canvas.clientHeight, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, destino);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(canvas.clientWidth, canvas.clientHeight), 0.4, 0.45, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  return { scene, camera, renderer, composer, bloom };
}

export function redimensionarEscena(canvas, camera, renderer, composer) {
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;

  if (ancho === 0 || alto === 0) return false;

  camera.aspect = ancho / alto;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  renderer.setSize(ancho, alto, false);
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  composer.setSize(ancho, alto);

  return true;
}

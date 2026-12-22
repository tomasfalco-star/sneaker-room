import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const NIVELES = [
  { pixeles: 1.25, brillo: true, limite: 28 },
  { pixeles: 1, brillo: true, limite: 34 },
  { pixeles: 1, brillo: false, limite: 45 },
  { pixeles: 0.75, brillo: false, limite: Infinity }
];

let nivel = 0;

function densidad() {
  return Math.min(window.devicePixelRatio, NIVELES[nivel].pixeles);
}

export function crearEscena(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0b0d');

  const camera = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.1, 60);
  camera.position.set(8, 6, 9);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(densidad());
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
  const bloom = new UnrealBloomPass(new THREE.Vector2(canvas.clientWidth, canvas.clientHeight), 0.3, 0.2, 0.95);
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
  renderer.setPixelRatio(densidad());
  renderer.setSize(ancho, alto, false);
  composer.setPixelRatio(densidad());
  composer.setSize(ancho, alto);
  composer.passes[1].setSize(ancho * densidad() * 0.5, alto * densidad() * 0.5);

  return true;
}

export async function precompilar(scene, camera, renderer, composer) {
  renderer.setRenderTarget(composer.readBuffer);
  const compilado = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  await Promise.race([compilado, new Promise((listo) => setTimeout(listo, 8000))]);
}

export function crearCalidad(bloom, alCambiar) {
  const demoras = [];
  let anterior = 0;
  let lentas = 0;

  return (tiempo) => {
    const demora = tiempo - anterior;
    anterior = tiempo;
    if (demora > 1000) return;

    demoras.push(demora);
    if (demoras.length < 60) return;

    const mediana = demoras.sort((a, b) => a - b)[30];
    demoras.length = 0;
    lentas = mediana > NIVELES[nivel].limite ? lentas + 1 : 0;
    if (lentas < 2) return;

    lentas = 0;
    nivel += 1;
    bloom.enabled = NIVELES[nivel].brillo;
    alCambiar();
  };
}

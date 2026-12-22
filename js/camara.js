import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LIMITES } from './contenido.js';

const GRADOS = THREE.MathUtils.DEG2RAD;

let movimiento = null;

export function crearControles(camera, canvas) {
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.7;
  controls.minAzimuthAngle = LIMITES.azimutMin * GRADOS;
  controls.maxAzimuthAngle = LIMITES.azimutMax * GRADOS;
  controls.minPolarAngle = LIMITES.polarMin * GRADOS;
  controls.maxPolarAngle = LIMITES.polarMax * GRADOS;
  controls.minDistance = LIMITES.distanciaMin;
  return controls;
}

export function ajustarDistanciaMaxima(controls, distancia) {
  controls.maxDistance = distancia * 1.2;
}

export function distanciaParaEncuadrar(camera, radio, ajuste = 1) {
  const fovVertical = THREE.MathUtils.degToRad(camera.fov);
  const fovHorizontal = 2 * Math.atan(Math.tan(fovVertical / 2) * camera.aspect);
  const minimo = Math.min(fovVertical, fovHorizontal);
  return Math.max(LIMITES.distanciaMin + 0.2, (radio / Math.sin(minimo / 2)) * ajuste);
}

export function irA(camera, controls, destino, duracion = 1.2, alTerminar) {
  if (movimiento) movimiento.kill();

  const desplazamiento = camera.position.clone().sub(controls.target);
  const esferica = new THREE.Spherical().setFromVector3(desplazamiento);
  const estado = {
    azimut: esferica.theta,
    polar: esferica.phi,
    radio: esferica.radius,
    x: controls.target.x,
    y: controls.target.y,
    z: controls.target.z
  };

  const posicion = new THREE.Vector3();
  controls.enabled = false;

  movimiento = gsap.to(estado, {
    azimut: destino.azimut * GRADOS,
    polar: destino.polar * GRADOS,
    radio: destino.radio,
    x: destino.objetivo.x,
    y: destino.objetivo.y,
    z: destino.objetivo.z,
    duration: duracion,
    ease: 'power3.inOut',
    onUpdate: () => {
      controls.target.set(estado.x, estado.y, estado.z);
      posicion.setFromSphericalCoords(estado.radio, estado.polar, estado.azimut);
      camera.position.copy(controls.target).add(posicion);
    },
    onComplete: () => {
      controls.enabled = true;
      movimiento = null;
      if (alTerminar) alTerminar();
    }
  });

  return movimiento;
}

export function colocar(camera, controls, destino) {
  const posicion = new THREE.Vector3().setFromSphericalCoords(destino.radio, destino.polar * GRADOS, destino.azimut * GRADOS);
  controls.target.copy(destino.objetivo);
  camera.position.copy(controls.target).add(posicion);
}

export function distanciaActual(camera, controls) {
  return camera.position.distanceTo(controls.target);
}

export function reencuadrar(camera, controls, radio) {
  const direccion = camera.position.clone().sub(controls.target).normalize();
  camera.position.copy(controls.target).addScaledVector(direccion, radio);
}

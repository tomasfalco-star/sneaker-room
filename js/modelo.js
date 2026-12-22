import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const ANCHO_OBJETIVO = 6.2;

export function cargarModelo(scene, ruta, alProgresar) {
  const draco = new DRACOLoader();
  draco.setDecoderPath('./libs/draco/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  return new Promise((resolver, rechazar) => {
    loader.load(
      ruta,
      (gltf) => {
        const modelo = gltf.scene;

        modelo.traverse((child) => {
          if (child.isMesh) {
            const brilla = child.material.emissiveIntensity > 1;
            child.castShadow = !brilla;
            child.receiveShadow = !brilla;
          }
        });

        const box = new THREE.Box3().setFromObject(modelo);
        const size = box.getSize(new THREE.Vector3());
        modelo.scale.setScalar(ANCHO_OBJETIVO / Math.max(size.x, size.z));

        box.setFromObject(modelo);
        const center = box.getCenter(new THREE.Vector3());
        modelo.position.x -= center.x;
        modelo.position.z -= center.z;
        box.setFromObject(modelo);
        modelo.position.y -= box.min.y;

        scene.add(modelo);
        modelo.updateMatrixWorld(true);

        resolver({
          modelo,
          medidas: new THREE.Box3().setFromObject(modelo).getSize(new THREE.Vector3())
        });
      },
      (evento) => {
        if (evento.total) alProgresar(evento.loaded / evento.total);
      },
      rechazar
    );
  });
}

export function buscarNodo(modelo, nombre) {
  return modelo.getObjectByName(nombre) || null;
}

export function centroDe(objeto) {
  objeto.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(objeto);
  return {
    centro: box.getCenter(new THREE.Vector3()),
    radio: box.getBoundingSphere(new THREE.Sphere()).radius
  };
}

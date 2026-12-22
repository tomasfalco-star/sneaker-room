import * as THREE from 'three';

const UMBRAL_CLIC = 5;

export function crearInteraccion({ canvas, camera, raiz, nombres, alPasar, alTocar, habilitado }) {
  const raycaster = new THREE.Raycaster();
  const puntero = new THREE.Vector2();
  const inicio = { x: 0, y: 0, activo: false };
  let pendiente = null;

  function nombreDe(objeto) {
    let actual = objeto;
    while (actual) {
      if (nombres.includes(actual.name)) return actual.name;
      actual = actual.parent;
    }
    return null;
  }

  function buscar(evento) {
    const rect = canvas.getBoundingClientRect();
    puntero.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
    puntero.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(puntero, camera);
    const impactos = raycaster.intersectObject(raiz(), true);
    return impactos.length ? nombreDe(impactos[0].object) : null;
  }

  function procesar() {
    const evento = pendiente;
    pendiente = null;
    if (evento && habilitado()) alPasar(buscar(evento), evento);
  }

  canvas.addEventListener('pointerdown', (evento) => {
    inicio.x = evento.clientX;
    inicio.y = evento.clientY;
    inicio.activo = true;
  });

  canvas.addEventListener('pointerup', (evento) => {
    if (!inicio.activo) return;
    inicio.activo = false;

    const desplazamiento = Math.hypot(evento.clientX - inicio.x, evento.clientY - inicio.y);
    if (desplazamiento >= UMBRAL_CLIC || !habilitado()) return;

    const nombre = buscar(evento);
    if (nombre) alTocar(nombre);
  });

  canvas.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse' || evento.buttons > 0 || !habilitado()) {
      pendiente = null;
      alPasar(null, evento);
      return;
    }
    if (!pendiente) requestAnimationFrame(procesar);
    pendiente = evento;
  });

  canvas.addEventListener('pointerleave', (evento) => {
    pendiente = null;
    alPasar(null, evento);
  });
}

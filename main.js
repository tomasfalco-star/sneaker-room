import * as THREE from 'three';
import gsap from 'gsap';
import { crearEscena, redimensionarEscena, precompilar, crearCalidad } from './js/escena.js';
import { crearLuces } from './js/luces.js';
import { cargarModelo, buscarNodo, centroDe } from './js/modelo.js';
import { crearControles, ajustarDistanciaMaxima, distanciaParaEncuadrar, irA, colocar, distanciaActual, reencuadrar } from './js/camara.js';
import { crearInteraccion } from './js/interaccion.js';
import { crearNeon, crearFlotacion, saltarPar, olaEstante, resaltarMateriales } from './js/animaciones.js';
import { crearInterfaz } from './js/interfaz.js';
import { OBJETOS } from './js/contenido.js';

const RUTA_MODELO = './assets/sneaker_room.glb';
const NOMBRES = Object.keys(OBJETOS);
const VISTA_GENERAL = { azimut: 38, polar: 62 };

const canvas = document.getElementById('escena');
const { scene, camera, renderer, composer, bloom } = crearEscena(canvas);
const luces = crearLuces(scene);
const controls = crearControles(camera, canvas);
const interfaz = crearInterfaz();

const estado = {
  modelo: null,
  listo: false,
  grupos: {},
  resaltes: {},
  animaciones: {},
  medidas: null,
  distanciaGeneral: 12,
  enfocado: null,
  temporizador: null
};

function destinoGeneral() {
  const objetivo = new THREE.Vector3(0, estado.medidas.y * 0.36, 0);
  return { ...VISTA_GENERAL, radio: estado.distanciaGeneral, objetivo };
}

function destinoObjeto(nombre) {
  const { vista } = OBJETOS[nombre];
  const { centro, radio } = centroDe(estado.grupos[nombre]);
  return {
    azimut: vista.azimut,
    polar: vista.polar,
    radio: distanciaParaEncuadrar(camera, radio, vista.ajuste),
    objetivo: centro
  };
}

function calcularDistanciaGeneral() {
  const radio = 0.5 * Math.hypot(estado.medidas.x, estado.medidas.y * 0.9, estado.medidas.z) * (camera.aspect > 1.15 ? 0.72 : 0.84);
  estado.distanciaGeneral = distanciaParaEncuadrar(camera, radio, 1);
  ajustarDistanciaMaxima(controls, estado.distanciaGeneral);
}

function volverAlInicio(duracion = 1.2) {
  if (estado.temporizador) estado.temporizador.kill();
  estado.enfocado = null;
  irA(camera, controls, destinoGeneral(), duracion);
}

function activarObjeto(nombre) {
  if (!estado.modelo || interfaz.hayModalAbierto()) return;

  const objeto = OBJETOS[nombre];
  if (estado.temporizador) estado.temporizador.kill();
  estado.enfocado = nombre;
  interfaz.ocultarEtiqueta();

  if (nombre === 'Zapatilla') estado.animaciones.zapatilla.girar();
  if (nombre === 'Cartel') estado.animaciones.neon.destello();
  if (nombre === 'Estante') olaEstante(estado.grupos.Estante);

  if (objeto.accion.tipo === 'enlace') {
    saltarPar(buscarNodo(estado.modelo, 'ParJordan'));
    window.open(objeto.accion.url, '_blank', 'noopener');
    interfaz.mostrarAviso(`Se abrió ${new URL(objeto.accion.url).hostname.replace('www.', '')} en otra pestaña`);
    irA(camera, controls, destinoObjeto(nombre), 1.1, () => {
      estado.temporizador = gsap.delayedCall(1.6, () => volverAlInicio());
    });
    return;
  }

  irA(camera, controls, destinoObjeto(nombre), 1.1, () => interfaz.abrirModal(objeto.accion.id));
}

function redimensionar() {
  if (!redimensionarEscena(canvas, camera, renderer, composer)) return;

  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;
  if (ancho / alto > 1.15) {
    camera.setViewOffset(ancho, alto, -ancho * 0.1, 0, ancho, alto);
  } else {
    camera.clearViewOffset();
  }

  if (!estado.modelo) return;

  calcularDistanciaGeneral();
  if (!estado.enfocado) reencuadrar(camera, controls, Math.min(distanciaActual(camera, controls), estado.distanciaGeneral));
}

function prepararObjetos() {
  NOMBRES.forEach((nombre) => {
    estado.grupos[nombre] = buscarNodo(estado.modelo, nombre);
  });

  const neon = crearNeon(estado.grupos.Cartel, luces.neon);
  estado.animaciones.neon = neon;
  estado.animaciones.zapatilla = crearFlotacion(estado.grupos.Zapatilla);

  NOMBRES.forEach((nombre) => {
    estado.resaltes[nombre] = OBJETOS[nombre].neon ? neon.resaltar : resaltarMateriales(estado.grupos[nombre], '#e2582e');
  });

  const cartel = centroDe(estado.grupos.Cartel).centro;
  luces.neon.position.set(cartel.x, cartel.y, cartel.z + 0.9);

  const heroe = centroDe(estado.grupos.Zapatilla).centro;
  luces.foco.position.set(heroe.x + 0.4, estado.medidas.y * 1.05, heroe.z + 0.9);
  luces.foco.target.position.copy(heroe);

  const estante = centroDe(estado.grupos.Estante).centro;
  luces.estante.position.set(estante.x, estante.y + 0.2, estante.z + 1.4);
}

let hover = null;

function cambiarHover(nombre) {
  if (nombre === hover) return;
  if (hover) estado.resaltes[hover](false);
  hover = nombre;
  if (hover) estado.resaltes[hover](true);
}

crearInteraccion({
  canvas,
  camera,
  raiz: () => estado.modelo,
  nombres: NOMBRES,
  habilitado: () => Boolean(estado.modelo) && !interfaz.hayModalAbierto(),
  alPasar: (nombre, evento) => {
    cambiarHover(nombre);
    canvas.style.cursor = nombre ? 'pointer' : '';
    if (nombre) {
      interfaz.mostrarEtiqueta(OBJETOS[nombre].etiqueta, OBJETOS[nombre].pista, evento.clientX, evento.clientY);
    } else {
      interfaz.ocultarEtiqueta();
    }
  },
  alTocar: activarObjeto
});

interfaz.alElegirObjeto(activarObjeto);
interfaz.alCerrarModal(() => {
  if (estado.enfocado) volverAlInicio();
});
interfaz.alPedirAccion((accion) => {
  if (accion === 'inicio' && estado.modelo) volverAlInicio();
});

window.addEventListener('resize', redimensionar);

cargarModelo(scene, RUTA_MODELO, interfaz.progreso)
  .then(async ({ modelo, medidas }) => {
    estado.modelo = modelo;
    estado.medidas = medidas;
    prepararObjetos();
    redimensionar();
    calcularDistanciaGeneral();

    const general = destinoGeneral();
    colocar(camera, controls, { ...general, azimut: 75, polar: 30, radio: general.radio * 1.35 });
    await precompilar(scene, camera, renderer, composer);
    estado.listo = true;
    dibujar();
    interfaz.terminarCarga();
    irA(camera, controls, general, 2);
  })
  .catch((error) => {
    console.error('Error al cargar el modelo:', error);
    interfaz.errorCarga();
  });

const medirCalidad = crearCalidad(bloom, redimensionar);
let cuadro = 0;

function dibujar() {
  cuadro += 1;
  luces.actualizarSombras(cuadro);
  controls.update();
  composer.render();
}

function animate(tiempo) {
  requestAnimationFrame(animate);
  if (!estado.listo) return;
  medirCalidad(tiempo);
  dibujar();
}

requestAnimationFrame(animate);

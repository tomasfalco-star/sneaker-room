import gsap from 'gsap';

export function crearInterfaz() {
  const cargador = document.getElementById('cargador');
  const cargadorPorcentaje = document.getElementById('cargador-porcentaje');
  const cargadorBarra = document.getElementById('cargador-barra');
  const etiqueta = document.getElementById('etiqueta');
  const etiquetaTitulo = document.getElementById('etiqueta-titulo');
  const etiquetaPista = document.getElementById('etiqueta-pista');
  const aviso = document.getElementById('aviso');
  const modales = document.querySelectorAll('.modal');
  const instancias = new Map();

  function instancia(id) {
    if (!instancias.has(id)) {
      instancias.set(id, window.bootstrap.Modal.getOrCreateInstance(document.getElementById(id)));
    }
    return instancias.get(id);
  }

  function progreso(valor) {
    cargadorPorcentaje.textContent = `${Math.round(valor * 100)}%`;
    cargadorBarra.style.transform = `scaleX(${valor})`;
  }

  function terminarCarga() {
    progreso(1);
    cargador.classList.add('oculto');
  }

  function errorCarga() {
    cargadorPorcentaje.textContent = 'No se pudo cargar el modelo';
  }

  function mostrarEtiqueta(titulo, pista, x, y) {
    etiquetaTitulo.textContent = titulo;
    etiquetaPista.textContent = pista;
    const ancho = etiqueta.offsetWidth;
    const izquierda = Math.min(x + 18, window.innerWidth - ancho - 12);
    etiqueta.style.transform = `translate(${izquierda}px, ${y + 18}px)`;
    etiqueta.classList.add('visible');
  }

  function ocultarEtiqueta() {
    etiqueta.classList.remove('visible');
  }

  function mostrarAviso(texto) {
    aviso.textContent = texto;
    gsap.fromTo(aviso, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out' });
    gsap.to(aviso, { autoAlpha: 0, y: 16, duration: 0.4, delay: 2.6, ease: 'power2.in' });
  }

  function abrirModal(id) {
    ocultarEtiqueta();
    instancia(id).show();
  }

  function hayModalAbierto() {
    return document.body.classList.contains('modal-open');
  }

  function alCerrarModal(callback) {
    modales.forEach((modal) => modal.addEventListener('hidden.bs.modal', callback));
  }

  function alElegirObjeto(callback) {
    document.querySelectorAll('[data-objeto]').forEach((boton) => {
      boton.addEventListener('click', () => callback(boton.dataset.objeto));
    });
  }

  function alPedirAccion(callback) {
    document.querySelectorAll('[data-accion]').forEach((boton) => {
      boton.addEventListener('click', () => callback(boton.dataset.accion));
    });
  }

  return {
    progreso,
    terminarCarga,
    errorCarga,
    mostrarEtiqueta,
    ocultarEtiqueta,
    mostrarAviso,
    abrirModal,
    hayModalAbierto,
    alCerrarModal,
    alElegirObjeto,
    alPedirAccion
  };
}

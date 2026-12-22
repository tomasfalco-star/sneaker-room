import * as THREE from 'three';
import gsap from 'gsap';

export function crearNeon(grupo, luz) {
  const materiales = [];
  grupo.traverse((child) => {
    if (child.isMesh && child.material.emissiveIntensity > 1) {
      child.material = child.material.clone();
      materiales.push({ material: child.material, base: child.material.emissiveIntensity });
    }
  });

  const base = luz.intensity;
  const nivel = { parpadeo: 1, resalte: 1 };

  function aplicar() {
    const factor = nivel.parpadeo * nivel.resalte;
    luz.intensity = base * factor;
    materiales.forEach((m) => {
      m.material.emissiveIntensity = m.base * factor;
    });
  }

  const linea = gsap.timeline({ repeat: -1, repeatDelay: 2.8, onUpdate: aplicar });
  linea
    .to(nivel, { parpadeo: 0.2, duration: 0.05 })
    .to(nivel, { parpadeo: 1, duration: 0.05 })
    .to(nivel, { parpadeo: 0.35, duration: 0.06 })
    .to(nivel, { parpadeo: 1, duration: 0.14 })
    .to(nivel, { parpadeo: 0.5, duration: 0.05 })
    .to(nivel, { parpadeo: 1, duration: 0.1 });

  function resaltar(activo) {
    gsap.to(nivel, { resalte: activo ? 1.7 : 1, duration: 0.3, ease: 'power2.out', onUpdate: aplicar, overwrite: 'auto' });
  }

  function destello() {
    gsap.timeline({ onUpdate: aplicar })
      .to(nivel, { resalte: 2.6, duration: 0.15, ease: 'power2.out' })
      .to(nivel, { resalte: 1.7, duration: 0.6, ease: 'power2.inOut' });
  }

  return { resaltar, destello };
}

export function crearFlotacion(grupo) {
  const altura = grupo.position.y;
  const giro = { base: grupo.rotation.y };
  let oscilacion = null;

  gsap.to(grupo.position, { y: altura + 0.07, duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  function oscilar() {
    giro.base = grupo.rotation.y;
    oscilacion = gsap.to(grupo.rotation, { y: giro.base + 0.5, duration: 3.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  function girar() {
    if (oscilacion) oscilacion.kill();
    gsap.to(grupo.rotation, {
      y: grupo.rotation.y + Math.PI * 2,
      duration: 1.6,
      ease: 'power3.inOut',
      onComplete: oscilar
    });
  }

  oscilar();

  return { girar };
}

export function saltarPar(par) {
  if (gsap.isTweening(par.position)) return;
  const alto = par.position.y;
  const giro = par.rotation.y;
  gsap.timeline()
    .to(par.position, { y: alto + 0.35, duration: 0.45, ease: 'power2.out' })
    .to(par.rotation, { y: giro + Math.PI * 2, duration: 1.1, ease: 'power2.inOut' }, '<')
    .to(par.position, { y: alto, duration: 0.65, ease: 'bounce.out' }, '-=0.4')
    .set(par.rotation, { y: giro });
}

export function olaEstante(grupo) {
  const zapas = [];
  grupo.traverse((child) => {
    if (child.name.startsWith('zapa_estante')) zapas.push(child);
  });
  zapas.forEach((zapa) => {
    if (zapa.userData.altura === undefined) zapa.userData.altura = zapa.position.y;
  });
  gsap.timeline()
    .to(zapas.map((zapa) => zapa.position), {
      y: (i) => zapas[i].userData.altura + 0.06,
      duration: 0.22,
      ease: 'power2.out',
      stagger: 0.05
    })
    .to(zapas.map((zapa) => zapa.position), {
      y: (i) => zapas[i].userData.altura,
      duration: 0.4,
      ease: 'bounce.out',
      stagger: 0.05
    }, 0.22);
}

export function resaltarMateriales(grupo, color) {
  const items = [];
  grupo.traverse((child) => {
    if (child.isMesh && child.material.emissive && !(child.material.emissiveIntensity > 1)) {
      child.material = child.material.clone();
      child.material.emissive = new THREE.Color(color);
      child.material.emissiveIntensity = 0;
      items.push(child.material);
    }
  });

  return (activo) => {
    items.forEach((material) => {
      gsap.to(material, { emissiveIntensity: activo ? 0.55 : 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    });
  };
}

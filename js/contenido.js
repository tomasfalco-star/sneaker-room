export const OBJETOS = {
  Zapatilla: {
    etiqueta: 'Yeezy Boost 350 V2',
    pista: 'Ver ficha técnica',
    accion: { tipo: 'modal', id: 'modalZapatilla' },
    vista: { azimut: 30, polar: 68, ajuste: 1.9 }
  },
  Caja: {
    etiqueta: 'Air Jordan 1',
    pista: 'Ir a nike.com.ar',
    accion: { tipo: 'enlace', url: 'https://www.nike.com.ar/' },
    vista: { azimut: 48, polar: 64, ajuste: 2.1 }
  },
  Cartel: {
    etiqueta: 'Cartel DROP',
    pista: 'Calendario de drops',
    accion: { tipo: 'modal', id: 'modalCartel' },
    vista: { azimut: 12, polar: 80, ajuste: 1.35 },
    neon: true
  },
  Estante: {
    etiqueta: 'Pared de colección',
    pista: 'Ver la colección',
    accion: { tipo: 'modal', id: 'modalEstante' },
    vista: { azimut: 6, polar: 78, ajuste: 1.15 }
  }
};

export const LIMITES = {
  azimutMin: -15,
  azimutMax: 85,
  polarMin: 22,
  polarMax: 82,
  distanciaMin: 2.6
};

// BELENTANI OMEGA — Canonical Multilingual Layer (PT -> ES -> EN -> CA)
export const LANG_ORDER = ['pt', 'es', 'en', 'ca'];

export const STRINGS = {
  pt: {
    subtitle: 'THE JUDAS EXPERIENCE · UNIVERSO VIVO OMEGA',
    enterCore: 'ENTRAR NO NÚCLEO',
    fullSystem: 'SISTEMA COMPLETO',
    startJourney: 'INICIAR VIAGEM / 04:20',
    freeExplore: 'EXPLORAÇÃO LIVRE',
    atlasTitle: 'OS OITO MUNDOS',
    galleryTitle: 'GALERIA DE FOTOS · GOOGLE DRIVE',
    shaderTitle: 'LABORATÓRIO GLSL 4D',
    cliTitle: 'TERMINAL JUDAS@OMEGA',
    backCore: '← REGRESSAR AO NÚCLEO',
    freeFlight: 'VOO LIVRE'
  },
  es: {
    subtitle: 'THE JUDAS EXPERIENCE · LIVING UNIVERSE OMEGA',
    enterCore: 'ENTRAR AL NÚCLEO',
    fullSystem: 'VER SISTEMA COMPLETO',
    startJourney: 'INICIAR VIAJE / 04:20',
    freeExplore: 'EXPLORACIÓN LIBRE',
    atlasTitle: 'LOS OCHO MUNDOS',
    galleryTitle: 'GALERÍA DE FOTOS · GOOGLE DRIVE',
    shaderTitle: 'LABORATORIO GLSL 4D',
    cliTitle: 'TERMINAL JUDAS@OMEGA',
    backCore: '← REGRESAR AL NÚCLEO',
    freeFlight: 'VUELO LIBRE'
  },
  en: {
    subtitle: 'THE JUDAS EXPERIENCE · LIVING UNIVERSE OMEGA',
    enterCore: 'ENTER THE CORE',
    fullSystem: 'FULL SYSTEM VIEW',
    startJourney: 'START JOURNEY / 04:20',
    freeExplore: 'FREE EXPLORATION',
    atlasTitle: 'THE EIGHT WORLDS',
    galleryTitle: 'PHOTO GALLERY · GOOGLE DRIVE',
    shaderTitle: '4D GLSL SHADER LAB',
    cliTitle: 'JUDAS@OMEGA TERMINAL',
    backCore: '← RETURN TO CORE',
    freeFlight: 'FREE FLIGHT'
  },
  ca: {
    subtitle: 'THE JUDAS EXPERIENCE · UNIVERS VIU OMEGA',
    enterCore: 'ENTRAR AL NUCLI',
    fullSystem: 'SISTEMA COMPLET',
    startJourney: 'INICIAR VIATGE / 04:20',
    freeExplore: 'EXPLORACIÓ LLIURE',
    atlasTitle: 'ELS VUIT MONS',
    galleryTitle: 'GALERIA DE FOTOS · GOOGLE DRIVE',
    shaderTitle: 'LABORATORI GLSL 4D',
    cliTitle: 'TERMINAL JUDAS@OMEGA',
    backCore: '← TORNAR AL NUCLI',
    freeFlight: 'VOL LLIURE'
  }
};

export function getStrings(lang = 'pt') {
  return STRINGS[lang] || STRINGS.pt;
}

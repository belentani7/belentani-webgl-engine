import type { Lang } from './state'

export const t = (lang: Lang, key: string) => (dict[lang][key] || dict.es[key] || key)
export const languages: Lang[] = ['es', 'pt', 'en', 'ca']
export const pentada = ['Pedro', 'Marcos', 'Santos', 'Belentani', 'The Human']
export const chapterTitles = ['Génesis', 'Traición', 'La Deuda', 'Redención']

const base: Record<string, string> = {
  deck: 'CONTROL DECK', soundOn: 'SONIDO · ON', soundOff: 'SONIDO · OFF', title: 'UNA GALAXIA QUE SE RECORRE',
  hint: 'arrastrar = órbita · rueda = navegar · teclado 1–4 = actos', particles: 'partículas', branches: 'ramas', spin: 'spin', radius: 'radio', chaos: 'caos', size: 'tamaño', bloom: 'bloom', drift: 'deriva', quality: 'calidad', palette: 'paleta',
  auto: 'auto-órbita', grid: 'rejilla', ghost: 'modo fantasma', reset: 'reiniciar', random: 'mutar', export: 'exportar JSON', capture: 'capturar PNG',
  pentada: 'PENTADA', pentadaSub: 'integra los cinco fragmentos', signal: 'GHOST SIGNAL', signalSub: 'tres enigmas · una transmisión enterrada',
  frequency: 'Frecuencia oculta', sequence: 'Secuencia de glifos', transmission: 'Transmisión enterrada', hold: 'MANTÉN PULSADO', decoded: 'SEÑAL DECODIFICADA', doors: 'LAS PUERTAS DEL UNIVERSO',
  genesis: 'Antes del sistema, la voz. Un cuerpo, una memoria, una frecuencia que ninguna era puede borrar. La galaxia se enciende por primera vez.',
  betrayal: 'Dos frecuencias colisionan. El caos no es el enemigo: es el material. Lo que se rompe se vuelve lenguaje; el lenguaje se vuelve sonido.',
  debt: 'Amar no siempre significa poder sostener lo amado. La deuda no se paga: se atraviesa. Cada versión de esta era es una puerta distinta.',
  redemption: 'La integración no es un reinicio. Nada de lo que se rompe desaparece: a veces encuentra otra forma de emitir luz.'
}
const dict: Record<Lang, Record<string,string>> = {
  es: base,
  pt: { ...base, title:'UMA GALÁXIA QUE SE PERCORRE', deck:'CONTROL DECK', soundOn:'SOM · ON', soundOff:'SOM · OFF', hint:'arrastar = orbitar · roda = percorrer · teclado 1–4 = atos', doors:'AS PORTAS DO UNIVERSO', pentadaSub:'integra os cinco fragmentos', signalSub:'três enigmas · uma transmissão enterrada', hold:'MANTÉM PREMIDO', decoded:'SINAL DECODIFICADO' },
  en: { ...base, title:'A GALAXY YOU WALK THROUGH', soundOn:'SOUND · ON', soundOff:'SOUND · OFF', hint:'drag = orbit · wheel = traverse · keyboard 1–4 = acts', doors:'THE DOORS OF THE UNIVERSE', pentadaSub:'integrate the five fragments', signalSub:'three enigmas · one buried transmission', hold:'HOLD', decoded:'SIGNAL DECODED' },
  ca: { ...base, title:'UNA GALÀXIA QUE ES RECORRE', soundOn:'SO · ON', soundOff:'SO · OFF', hint:'arrossegar = orbitar · rodeta = recórrer · teclat 1–4 = actes', doors:'LES PORTES DE L’UNIVERS', pentadaSub:'integra els cinc fragments', signalSub:'tres enigmes · una transmissió enterrada', hold:'MANTÉ PREMUT', decoded:'SENYAL DESCODIFICAT' }
}

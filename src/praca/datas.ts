import { inicioDaSemana } from '../game/semana';
import { idiomaAtual, localDoIdioma } from '../idioma';

const FUSO = 'America/Sao_Paulo'; // a semana vira à meia-noite de Brasília para todo mundo
const dia = (ms: number) => new Date(ms).toLocaleDateString('pt-BR', { day: 'numeric', timeZone: FUSO });
const diaEMes = (ms: number) => new Date(ms).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', timeZone: FUSO });

/** "21 a 27 de dezembro" */
export function datasDaSemana(semana: number): string {
  const de = inicioDaSemana(semana);
  const ate = inicioDaSemana(semana + 1) - 3_600_000;
  if (idiomaAtual() !== 'pt') return new Intl.DateTimeFormat(localDoIdioma(), { day: 'numeric', month: 'long', timeZone: FUSO }).formatRange(de, ate);
  const mesmoMes = diaEMes(de).split(' ').pop() === diaEMes(ate).split(' ').pop();
  return `${mesmoMes ? dia(de) : diaEMes(de)} a ${diaEMes(ate)}`;
}

export function faltaParaVirar(semana: number, agora = Date.now()): string {
  const horas = Math.max(1, Math.ceil((inicioDaSemana(semana + 1) - agora) / 3_600_000));
  if (horas < 24) return `muda em ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `muda em ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
}

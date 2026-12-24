import type { ImgHTMLAttributes } from 'react';
import { arte } from '../arte';
import type { ClasseId, HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';

interface Props extends ImgHTMLAttributes<HTMLImageElement> {
  heroi: HeroiId;
  /** Força uma roupa: '' é a de antes da promoção. Sem isto, vale a de hoje. */
  classe?: ClasseId | '';
}

/** `leva`: o instrumento nas costas, para somar ao corpo da luta. `comInstrumento` só existe no herói inteiro. */
export const nomeDaArte = (tipo: 'heroi' | 'rosto' | 'corpo' | 'arma' | 'leva', heroi: HeroiId, classe: ClasseId | '', comInstrumento = false) => `${tipo}-${heroi}${classe && `-${classe}`}${comInstrumento ? '-i' : ''}`;

function Imagem({ tipo, heroi, classe, ...resto }: Props & { tipo: 'heroi' | 'rosto' }) {
  const atual = useJogo((s) => s.estado.classes.caminho[heroi]);
  // o grupo de hoje leva o que já recuperou; roupa forçada é de outra época ou de outra pessoa
  const leva = useJogo((s) => tipo === 'heroi' && classe === undefined && s.estado.instrumentos.niveis[heroi] > 0);
  return <img src={arte(nomeDaArte(tipo, heroi, classe ?? atual, leva))} alt="" {...resto} />;
}

/** O herói de corpo inteiro, com a roupa da classe dele. */
export const Figura = (p: Props) => <Imagem tipo="heroi" {...p} />;

/** O retrato quadrado, com a roupa da classe dele. */
export const Rosto = (p: Props) => <Imagem tipo="rosto" {...p} />;

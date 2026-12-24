import type { ImgHTMLAttributes } from 'react';
import { arte } from '../arte';
import type { ClasseId, HeroiId } from '../game/types';
import { useJogo } from '../store/jogo';

interface Props extends ImgHTMLAttributes<HTMLImageElement> {
  heroi: HeroiId;
  /** Força uma roupa: '' é a de antes da promoção. Sem isto, vale a de hoje. */
  classe?: ClasseId | '';
}

export const nomeDaArte = (tipo: 'heroi' | 'rosto' | 'corpo' | 'arma', heroi: HeroiId, classe: ClasseId | '') => `${tipo}-${heroi}${classe && `-${classe}`}`;

function Imagem({ tipo, heroi, classe, ...resto }: Props & { tipo: 'heroi' | 'rosto' }) {
  const atual = useJogo((s) => s.estado.classes.caminho[heroi]);
  return <img src={arte(nomeDaArte(tipo, heroi, classe ?? atual))} alt="" {...resto} />;
}

/** O herói de corpo inteiro, com a roupa da classe dele. */
export const Figura = (p: Props) => <Imagem tipo="heroi" {...p} />;

/** O retrato quadrado, com a roupa da classe dele. */
export const Rosto = (p: Props) => <Imagem tipo="rosto" {...p} />;

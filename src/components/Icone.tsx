import { ICONES, type NomeIcone } from '../game/data/icones';

interface Props {
  nome: NomeIcone;
  tam?: number;
  classe?: string;
  /** Preencha só quando o ícone aparecer sem texto ao lado. */
  rotulo?: string;
}

export function Icone({ nome, tam = 20, classe = '', rotulo }: Props) {
  return (
    <svg
      className={`icone ${classe}`}
      width={tam}
      height={tam}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={rotulo ? 'img' : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
      dangerouslySetInnerHTML={{ __html: ICONES[nome] }}
    />
  );
}

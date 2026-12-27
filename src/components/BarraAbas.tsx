import { useEffect, useState } from 'react';
import type { NomeIcone } from '../game/data/icones';
import { NOS_ECO } from '../game/data/arvore';
import { podePromover } from '../game/classes';
import { IDS_HEROIS } from '../game/data/herois';
import { podeEscolherDueto } from '../game/duetos';
import { podeComprarNo } from '../game/partitura';
import { alguemVestido, licoesLigadas, temPecaMelhor } from '../game/licoes';
import { temMetalParaComprar } from '../game/metal';
import { boaHoraDoSino } from '../game/horaDoSino';
import { useEstado, useJogo, type Aba } from '../store/jogo';
import { Icone } from './Icone';

export const ABAS: { id: Aba; rotulo: string; icone: NomeIcone; tecla: string }[] = [
  { id: 'torre', rotulo: 'Torre', icone: 'torre', tecla: 'T' },
  { id: 'herois', rotulo: 'Heróis', icone: 'espadas', tecla: 'H' },
  { id: 'vila', rotulo: 'Vila', icone: 'vila', tecla: 'V' },
  { id: 'mochila', rotulo: 'Mochila', icone: 'mochila', tecla: 'M' },
  { id: 'sino', rotulo: 'Sino', icone: 'sino', tecla: 'S' },
];

const DICA_DA_ABA: Record<Aba, string> = {
  torre: 'A luta',
  herois: 'Níveis, classes e duetos de cada herói',
  vila: 'Seis construções que dão ouro e deixam o grupo mais forte',
  mochila: 'Equipamentos e relíquias',
  sino: 'Recomeçar mais forte, e gastar os Ecos que isso rende',
};

/** Tocar na aba em que já se está leva a tela de volta ao começo. */
function voltarAoTopo(): void {
  document.querySelector('.conteudo')?.scrollTo({ top: 0, behavior: 'smooth' });
}

export function BarraAbas({ aba, semTorre }: { aba: Aba; semTorre: boolean }) {
  const naSemana = useJogo((s) => s.guardado !== null);
  const sair = useJogo((s) => s.sairDaSemana);
  const [certeza, setCerteza] = useState(false);
  const setAba = useJogo((s) => s.setAba);
  const itensNovos = useEstado((s) => !s.configuracoes.equiparSozinho && s.inventario.some((i) => i.novo) && temPecaMelhor(s));
  // na primeira subida, a lição já traz a peça para a luta
  const semVestir = useEstado((s) => licoesLigadas(s) && !alguemVestido(s));
  const reliquiaNova = useEstado((s) => s.reliquias.novas.length > 0);
  const sinoPronto = useEstado((s) => temMetalParaComprar(s) || NOS_ECO.some((n) => podeComprarNo(s, n.id)));
  // com Ecos sobrando a nota mais barata cabe quase sempre: a bolinha só volta quando chegam Ecos novos
  const ecos = useEstado((s) => s.ecos + s.metal.bronze);
  const [vistos, setVistos] = useState(-1);
  useEffect(() => {
    if (aba === 'sino') setVistos(ecos);
  }, [aba, ecos]);
  // depois do primeiro Sino a bolinha fica até os Ecos acabarem: ainda não é hábito gastar
  const aprendendo = useEstado((s) => s.estatisticas.prestigios === 1);
  const boaHora = useEstado(boaHoraDoSino);
  const faltaDueto = useEstado(podeEscolherDueto);
  const alguemPromove = useEstado((s) => IDS_HEROIS.some((id) => podePromover(s, id)));
  const alguemVoltou = useEstado((s) => s.expedicoes.some((e) => e.resta <= 0));
  const mercadoraNova = useEstado((s) => s.mercador.visita !== null && !s.mercador.visita.vista);
  const bolinhas: Partial<Record<Aba, boolean>> = { herois: (faltaDueto || alguemPromove) && aba !== 'herois', mochila: (itensNovos && !semVestir || reliquiaNova) && aba !== 'mochila', vila: alguemVoltou || mercadoraNova, sino: ((sinoPronto && (ecos > vistos || aprendendo)) || boaHora) && aba !== 'sino' };
  return (
    <nav className="abas" aria-label="Navegação">
      {ABAS.filter((a) => !(semTorre && a.id === 'torre') && !(naSemana && a.id !== 'torre' && a.id !== 'herois')).map((a) => (
        <button
          key={a.id}
          data-aba={a.id}
          data-dica={DICA_DA_ABA[a.id]}
          className={`aba ${aba === a.id ? 'ativa' : ''} ${a.id === 'sino' && boaHora ? 'boa-hora' : ''}`}
          onPointerDown={() => (aba === a.id ? voltarAoTopo() : setAba(a.id))}
          onClick={() => setAba(a.id)}
          aria-label={a.id === 'sino' && boaHora ? 'Sino, boa hora para tocar' : undefined}
          aria-current={aba === a.id ? 'page' : undefined}
        >
          <Icone nome={a.icone} tam={24} />
          <span className="aba-rotulo">{a.rotulo}</span>
          {bolinhas[a.id] && <span className="bolinha" />}
        </button>
      ))}
      {naSemana && (
        <button className="aba aba-sair" onBlur={() => setCerteza(false)} onClick={() => (certeza ? sair() : setCerteza(true))}>
          <Icone nome={certeza ? 'ok' : 'fechar'} tam={24} />
          <span className="aba-rotulo">{certeza ? 'Encerrar mesmo' : 'Encerrar'}</span>
        </button>
      )}
    </nav>
  );
}

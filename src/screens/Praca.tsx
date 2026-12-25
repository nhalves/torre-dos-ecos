import { nomeDaPeca } from '../game/data/itens';
import { useEffect, useRef, useState } from 'react';
import { arte } from '../arte';
import { chaveDaPauta, compassoDoEnsaio, ensaiar, pautaDaChave } from '../audio/som';
import { FiguraItem } from '../components/FiguraItem';
import { Icone } from '../components/Icone';
import { Painel } from '../components/Painel';
import { Figura, Rosto } from '../components/Retrato';
import { Tira } from '../components/Tira';
import { Segmentos } from '../components/Segmentos';
import { useFormato } from '../components/useFormato';
import { codigoDoGrupo, placarDaSemana, type ResultadoDeAmigo } from '../game/amigos';
import { ANDAR_MANHA, AMIGO_BONUS, AMIGOS_MAX, COMPASSO_S, NOME_MAX, PAUTA_COMPASSOS, SEMANA_ANDAR, SEMANA_CHAVES, SEMANA_TENTATIVA_S } from '../game/config';
import { CLASSE_POR_ID } from '../game/data/classes';
import { DUETO_POR_ID } from '../game/data/duetos';
import type { NomeIcone } from '../game/data/icones';
import { RELIQUIA_POR_ID } from '../game/data/reliquias';
import { REFRAO_POR_ID } from '../game/data/refroes';
import { TEMAS } from '../game/data/temas';
import { CIDADE_POR_ID } from '../game/data/cidades';
import { andarDaCidade, cidadeAberta } from '../game/estrada';
import { finalVisto } from '../game/desafios';
import { pautaAberta } from '../game/pauta';
import { minutoGuardado } from '../game/reflexos';
import { condicoesDaSemana, fragmentosDaSemana, grupoDaSemana, nomeDaTorre, semanaAtual, semanaDe, semanaLiberada, torreDaSemana, type TorreDaSemana } from '../game/semana';
import type { Amigo, Casa, GameState, NoiteDeAmigo } from '../game/types';
import { arquivoDoCartao, desenharCartao, type TipoCartao } from '../praca/cartao';
import { datasDaSemana, faltaParaVirar } from '../praca/datas';
import { mandarTexto, mensagemDoEco } from '../praca/mandar';
import { PODE_VIRAR_APP } from '../pwa';
import { useEstado, useJogo, type AbaPraca, type FimDeTentativa } from '../store/jogo';
import { useNoite } from '../store/noite';
import { EntradaDesafios } from './Desafios';
import { FiguraReliquia } from './Reliquias';

const MINUTOS = SEMANA_TENTATIVA_S / 60;
const SITUACAO_CODIGO: Record<ResultadoDeAmigo, string> = {
  novo: '',
  atualizado: '',
  invalido: 'Não achei um código inteiro aí. Copie a mensagem toda e cole de novo.',
  voce: 'Este é o seu próprio código. Mande para alguém.',
  cheio: `A praça está cheia: cabem ${AMIGOS_MAX} ecos. Tire alguém da lista primeiro.`,
};

/** A praça abre com o andar da torre da semana ou com o primeiro código recebido. */
export const pracaAberta = (s: GameState): boolean => semanaLiberada(s) || s.praca.amigos.length > 0;

/** Porta da praça: na Vila e na coluna do computador. */
export function EntradaPraca({ classe }: { classe: string }) {
  const aberta = useEstado(pracaAberta);
  const liberada = useEstado(semanaLiberada);
  const semana = semanaDe(Date.now());
  const melhor = useJogo((s) => semanaAtual(s.estado, semana).melhor);
  const estreia = useEstado((s) => semanaLiberada(s) && s.praca.semana.tentativas === 0);
  const abrir = useJogo((s) => s.abrirPraca);
  if (!aberta) return null;
  return (
    <button className={classe} onClick={() => abrir(liberada ? 'semana' : 'amigos')}>
      <Icone nome="bandeira" tam={24} />
      <span>
        Praça
        <small>{!liberada ? 'Ecos de amigos' : melhor > 0 ? `Semana: andar ${melhor}` : 'Torre da semana'}</small>
      </span>
      {estreia && <span className="bolinha" />}
    </button>
  );
}

export function Praca() {
  const aba = useJogo((s) => s.abaPraca);
  const abrir = useJogo((s) => s.abrirPraca);
  return (
    <>
      <Segmentos<AbaPraca>
        rotulo="Partes da praça"
        valor={aba}
        aoMudar={abrir}
        opcoes={[
          { valor: 'semana', rotulo: 'Semana' },
          { valor: 'amigos', rotulo: 'Amigos' },
          { valor: 'cartao', rotulo: 'Cartão' },
        ]}
      />
      {aba === 'semana' && <Semana />}
      {aba === 'amigos' && <Amigos />}
      {aba === 'cartao' && <Cartao />}
    </>
  );
}

// ---------- Torre da semana ----------

function Semana() {
  const estado = useJogo((s) => s.estado);
  const semana = semanaDe(Date.now());
  const t = torreDaSemana(semana);
  const jogada = semanaAtual(estado, semana);
  const regra = TEMAS[t.regiao].regra;
  const antigas = [...(estado.praca.semana.semana !== semana ? [estado.praca.semana] : []), ...estado.praca.historico].filter((j) => j.tentativas > 0);
  return (
    <>
      <div className="semana-capa" style={{ backgroundImage: `url(${arte(`fundo${t.regiao}l`)})` }}>
        <div className="semana-nome">
          <h3>{nomeDaTorre(t)}</h3>
          <span>
            {datasDaSemana(semana)}, {faltaParaVirar(semana)}
          </span>
        </div>
        <div className="semana-grupo">
          {grupoDaSemana(t).map(({ heroi, classe }) => (
            <Figura key={heroi.id} heroi={heroi.id} classe={classe} alt={`${heroi.nome}, ${CLASSE_POR_ID[classe].nome}`} draggable={false} />
          ))}
        </div>
      </div>
      <p>
        Uma subida de {MINUTOS} minutos com um grupo emprestado, igual para todo mundo. Tente quantas vezes quiser: vale o andar mais alto.
      </p>
      <ul className="semana-regras">
        {regra && <Regra icone="torre" nome={regra.nome} texto={regra.texto} />}
        {t.andar > ANDAR_MANHA && (
          <Regra icone="sino" nome="Quem mora lá pergunta" texto="Cada chefe para no meio da luta com uma pergunta. Acerte de primeira e enfrente metade dos monstros até o próximo." />
        )}
        {condicoesDaSemana(t).map((c) => (
          <Regra key={c.id} icone={c.icone} nome={c.nome} texto={c.texto} classe={c.tipo} />
        ))}
      </ul>
      <Metas t={t} melhor={jogada.melhor} pagas={jogada.metas} />
      <PlacarSemana semana={semana} />
      <p className="semana-proxima">
        <Icone nome="bandeira" tam={20} classe="eco" /> Na segunda-feira: {nomeDaTorre(torreDaSemana(semana + 1))}
      </p>
      <details className="semana-grupo-lista">
        <summary>O que a praça empresta</summary>
        <ul>
          {grupoDaSemana(t).map(({ heroi, classe }) => (
            <li key={heroi.id}>
              <Rosto heroi={heroi.id} classe={classe} />
              <span>
                <strong>{heroi.nome}</strong>, {CLASSE_POR_ID[classe].nome}
              </span>
            </li>
          ))}
          {t.reliquias.map((id) => (
            <li key={id}>
              <FiguraReliquia id={id} tam={44} />
              <span>
                <strong>{RELIQUIA_POR_ID[id].nome}.</strong> {RELIQUIA_POR_ID[id].efeito}
              </span>
            </li>
          ))}
          {t.duetos.map((id) => (
            <li key={id}>
              <Icone nome="pergaminho" tam={26} classe="eco" />
              <span>
                Dueto <strong>{DUETO_POR_ID[id].nome}</strong>
              </span>
            </li>
          ))}
          {t.refroes.map((id) => (
            <li key={id}>
              <Icone nome={REFRAO_POR_ID[id].icone} tam={26} classe="eco" />
              <span>
                <strong>{REFRAO_POR_ID[id].nome}.</strong> {REFRAO_POR_ID[id].efeito}
              </span>
            </li>
          ))}
        </ul>
      </details>
      {antigas.length > 0 && (
        <details className="semana-grupo-lista">
          <summary>Semanas passadas</summary>
          <ul>
            {antigas.map((j) => (
              <li key={j.semana}>
                <Icone nome="bandeira" tam={24} classe="eco" />
                <span>
                  <strong>{nomeDaTorre(torreDaSemana(j.semana))}, andar {j.melhor}</strong>
                  <br />
                  {datasDaSemana(j.semana)}, {j.metas} de {torreDaSemana(j.semana).metas.length} metas
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
      {finalVisto(estado) && <EntradaDesafios />}
    </>
  );
}

/** Botão preso embaixo do painel, para a tentativa estar sempre à mão. */
export function RodapePraca() {
  const estado = useJogo((s) => s.estado);
  const aba = useJogo((s) => s.abaPraca);
  const entrar = useJogo((s) => s.entrarNaSemana);
  if (aba !== 'semana') return null;
  if (!semanaLiberada(estado)) return <p className="semana-fechada"><Icone nome="cadeado" tam={20} /> A torre da semana abre com recorde no andar {SEMANA_ANDAR}.</p>;
  const { tentativas } = semanaAtual(estado, semanaDe(Date.now()));
  return (
    <button className="botao botao-eco cresce" onClick={entrar}>
      {tentativas > 0 ? 'Subir de novo' : 'Subir a torre'} ({MINUTOS} minutos)
    </button>
  );
}

function Regra({ icone, nome, texto, classe = '' }: { icone: NomeIcone; nome: string; texto: string; classe?: string }) {
  return (
    <li className={classe}>
      <span className="semana-icone">
        <Icone nome={icone} tam={24} />
      </span>
      <span>
        <strong>{nome}.</strong> {texto}
      </span>
    </li>
  );
}

/** As três metas em uma escada, com o prêmio de cada uma. */
function Metas({ t, melhor, pagas }: { t: TorreDaSemana; melhor: number; pagas: number }) {
  const fmt = useFormato();
  const fragmentos = useEstado(fragmentosDaSemana);
  const premios: { icone: NomeIcone; texto: string }[] = [
    { icone: 'fragmento', texto: `${fmt(fragmentos)} fragmentos` },
    { icone: 'chave', texto: `${SEMANA_CHAVES} chaves` },
    { icone: 'arma', texto: 'Peça Lendária' },
  ];
  return (
    <div>
      <div className="linha-entre semana-titulo">
        <h3>Metas da semana</h3>
        <span className="texto-2">{melhor > 0 ? `Seu melhor: andar ${melhor}` : `Começa no andar ${t.andar}`}</span>
      </div>
      <ol className="semana-metas">
        {t.metas.map((m, i) => (
          <li key={m} className={i < pagas ? 'feita' : ''}>
            <span className="semana-meta-andar">{m}</span>
            <Icone nome={i < pagas ? 'ok' : premios[i].icone} tam={22} />
            <span>{premios[i].texto}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PlacarSemana({ semana }: { semana: number }) {
  const estado = useJogo((s) => s.estado);
  const abrir = useJogo((s) => s.abrirPraca);
  const linhas = placarDaSemana(estado, semana);
  const amigos = linhas.filter((l) => !l.voce).length;
  if (amigos === 0) {
    return (
      <button className="semana-chamar" onClick={() => abrir('amigos')}>
        <Icone nome="amigos" tam={24} classe="eco" />
        <span className="cresce">Troque códigos com um amigo e o resultado dele nesta torre aparece aqui.</span>
        <Icone nome="direita" />
      </button>
    );
  }
  return (
    <div>
      <div className="semana-titulo">
        <h3>Entre amigos</h3>
      </div>
      <ol className="semana-placar">
        {linhas.map((l, i) => (
          <li key={l.id} className={l.voce ? 'voce' : ''}>
            <span>{i + 1}</span>
            <strong className="cresce">{l.voce ? 'Você' : l.nome}</strong>
            <span>andar {l.andar}</span>
          </li>
        ))}
      </ol>
      <p className="texto-2">Mande o seu código de novo depois de subir, para o placar dos outros mudar também.</p>
    </div>
  );
}

// ---------- Ecos de amigos ----------

const NA_PRACA: [number, number][] = [[50, 94], [28, 86], [72, 86], [16, 74], [84, 74]];

function Amigos() {
  const estado = useJogo((s) => s.estado);
  const mudarNome = useJogo((s) => s.mudarNome);
  const receber = useJogo((s) => s.receberAmigo);
  const avisar = useJogo((s) => s.avisar);
  const [nome, setNome] = useState(estado.praca.nome);
  const [colado, setColado] = useState('');
  const [erro, setErro] = useState('');
  const [mostrar, setMostrar] = useState('');
  const campo = useRef<HTMLTextAreaElement>(null);
  const { amigos, junto } = estado.praca;
  // quem sobe junto fica na frente
  const naPraca = [...amigos].sort((a, b) => Number(b.id === junto) - Number(a.id === junto) || b.andar - a.andar).slice(0, NA_PRACA.length);

  const mandar = async () => {
    mudarNome(nome);
    const { estado: agora } = useJogo.getState();
    if (!agora.praca.nome) return;
    const recorde = Math.max(agora.andarMax, agora.estatisticas.andarMaxHistorico);
    const texto = mensagemDoEco(codigoDoGrupo(agora, semanaDe(Date.now())), recorde);
    const r = await mandarTexto(texto);
    if (r === 'copiado') avisar('Mensagem copiada. Cole na conversa com seu amigo.', 'bom', { icone: 'enviar' });
    setMostrar(r === 'falhou' ? texto : '');
  };
  useEffect(() => {
    if (mostrar) campo.current?.select();
  }, [mostrar]);
  // depois do minuto, a praça também dorme quando é noite para quem joga
  const hora = new Date().getHours();
  const deNoite = useJogo((s) => minutoGuardado(s.estado)) && (hora >= 19 || hora < 6);

  const colar = () => {
    const r = receber(colado);
    setErro(SITUACAO_CODIGO[r]);
    if (r === 'novo' || r === 'atualizado') setColado('');
  };

  return (
    <>
      <div className="praca-cena" style={{ backgroundImage: `url(${arte(deNoite ? 'praca-noite' : 'praca')})` }} aria-hidden="true">
        {naPraca.map((a, i) => (
          <span key={a.id} className={`praca-amigo ${a.id === junto ? 'junto' : ''}`} style={{ left: `${NA_PRACA[i][0]}%`, bottom: `${100 - NA_PRACA[i][1]}%`, zIndex: 10 - i }}>
            <em>{a.nome}</em>
            <Figura heroi={a.herois[a.herois.length - 1]} classe={a.classes[a.classes.length - 1]} draggable={false} />
          </span>
        ))}
      </div>
      <p>
        O eco de um amigo sobe com o seu grupo e soma {Math.round(AMIGO_BONUS * 100)}% de dano, até o andar aonde ele chegou. Dali em diante, você passou dele.
      </p>
      <form
        className="praca-mandar"
        onSubmit={(e) => {
          e.preventDefault();
          void mandar();
        }}
      >
        <label htmlFor="nome-praca">Seu nome na praça</label>
        <div>
          <input id="nome-praca" value={nome} maxLength={NOME_MAX} autoComplete="off" placeholder="Como te chamam" onChange={(e) => setNome(e.target.value)} onBlur={() => nome.trim() && mudarNome(nome)} />
          <button className="botao botao-eco" disabled={!nome.trim()}>
            <span className="com-icone">
              <Icone nome="enviar" tam={20} /> Mandar meu eco
            </span>
          </button>
        </div>
        <small className="texto-2">Quem receber vê este nome, o seu recorde e o seu grupo{estado.estrada.mostra ? ', pode ouvir a sua música e tentar superar a da sua última cidade' : pautaAberta(estado) ? ', e pode ouvir a sua música' : ''}. Mais nada.</small>
      </form>
      {mostrar && (
        <label className="praca-copiar">
          Copie esta mensagem e mande para seu amigo:
          <textarea ref={campo} readOnly rows={5} value={mostrar} />
        </label>
      )}
      <form
        className="praca-mandar"
        onSubmit={(e) => {
          e.preventDefault();
          colar();
        }}
      >
        <label htmlFor="codigo-praca">Recebeu um eco?</label>
        <div>
          <input
            id="codigo-praca"
            value={colado}
            autoComplete="off"
            placeholder="Cole a mensagem aqui"
            aria-describedby="codigo-erro"
            onChange={(e) => {
              setColado(e.target.value);
              setErro('');
            }}
          />
          <button className="botao botao-sec" disabled={!colado.trim()}>
            Receber
          </button>
        </div>
        <small id="codigo-erro" className="negativo" role="status">
          {erro}
        </small>
      </form>
      {amigos.length > 0 && (
        <ul className="praca-lista">
          {amigos.map((a) => (
            <LinhaDeAmigo key={a.id} a={a} junto={a.id === junto} recorde={Math.max(estado.andarMax, estado.estatisticas.andarMaxHistorico)} />
          ))}
        </ul>
      )}
    </>
  );
}

function LinhaDeAmigo({ a, junto, recorde }: { a: Amigo; junto: boolean; recorde: number }) {
  const chamar = useJogo((s) => s.chamarAmigo);
  const tirar = useJogo((s) => s.tirarAmigo);
  const [certeza, setCerteza] = useState(false);
  return (
    <li className={junto ? 'junto' : ''}>
      <Rosto heroi={a.herois[a.herois.length - 1]} classe={a.classes[a.classes.length - 1]} />
      <span className="cresce">
        <strong>{a.nome}</strong>
        <small>
          Andar {a.andar}
          {recorde > a.andar ? ', você já passou' : recorde === a.andar ? ', empatado com você' : `, ${a.andar - recorde} na sua frente`}
        </small>
      </span>
      <button className={`botao ${junto ? 'botao-eco' : 'botao-sec'}`} aria-pressed={junto} aria-label={junto ? `O eco de ${a.nome} sobe junto. Dispensar` : `Chamar o eco de ${a.nome}`} onClick={() => chamar(a.id)}>
        {junto ? 'Sobe junto' : 'Chamar'}
      </button>
      <button className={`praca-tirar ${certeza ? 'certeza' : ''}`} aria-label={certeza ? `Confirmar: tirar ${a.nome} da praça` : `Tirar ${a.nome} da praça`} onBlur={() => setCerteza(false)} onClick={() => (certeza ? tirar(a.id) : setCerteza(true))}>
        {certeza ? 'Tirar?' : <Icone nome="lixeira" tam={22} />}
      </button>
      {a.musica.length > 0 && <MusicaDeAmigo nome={a.nome} casas={a.musica} />}
      {a.noite && <NoiteDoAmigo a={a} noite={a.noite} />}
    </li>
  );
}

/** A música que essa pessoa tocou em outra cidade, para ouvir e tentar superar. */
function NoiteDoAmigo({ a, noite }: { a: Amigo; noite: NoiteDeAmigo }) {
  const desafiar = useNoite((s) => s.desafiar);
  const aberta = useJogo((s) => cidadeAberta(s.estado, noite.cidade));
  const def = CIDADE_POR_ID[noite.cidade];
  return (
    <div className="praca-noite" style={{ backgroundImage: `linear-gradient(90deg, rgba(10, 26, 29, 0.94) 30%, rgba(10, 26, 29, 0.55)), url(${arte(`cidade-${noite.cidade}`)})` }}>
      <span className="cresce">
        <strong>{a.superou ? `Você superou a noite em ${def.nome}` : `Tocou em ${def.nome}`}</strong>
        <small>{aberta ? (a.superou ? 'Dá para tocar de novo por gosto.' : 'A praça aplaudiu. E a sua música, junta mais?') : `Essa cidade escreve para você no andar ${andarDaCidade(noite.cidade)}.`}</small>
      </span>
      {aberta && (
        <button className={`botao ${a.superou ? 'botao-sec' : 'botao-eco'}`} aria-label={`Tocar contra a música de ${a.nome} em ${def.nome}`} onClick={() => desafiar(a.id)}>
          {a.superou ? 'De novo' : 'Superar'}
        </button>
      )}
    </div>
  );
}

/** A pauta que veio no código: toca uma vez, para ouvir como o outro grupo soa. */
function MusicaDeAmigo({ nome, casas }: { nome: string; casas: readonly Casa[] }) {
  const mudo = useJogo((s) => s.estado.configuracoes.volumeMusica <= 0);
  const [vez, setVez] = useState<number | null>(null);
  const ouvindo = vez !== null;
  const chave = chaveDaPauta(casas);
  useEffect(() => {
    if (!ouvindo) return;
    ensaiar(pautaDaChave(chave));
    const inicio = performance.now();
    const id = window.setInterval(() => setVez(performance.now() - inicio < PAUTA_COMPASSOS * COMPASSO_S * 1000 ? (compassoDoEnsaio() ?? 0) : null), 80);
    return () => {
      window.clearInterval(id);
      ensaiar(null);
    };
  }, [ouvindo, chave]);
  return (
    <div className="praca-musica">
      <Tira casas={casas} vez={vez} />
      <button className="botao botao-sec" disabled={mudo} aria-pressed={ouvindo} aria-label={ouvindo ? `Parar a música de ${nome}` : `Ouvir a música de ${nome}`} onClick={() => setVez(ouvindo ? null : 0)}>
        <Icone nome={mudo ? 'mudo' : ouvindo ? 'pausa' : 'som'} tam={20} /> {ouvindo ? 'Parar' : 'Ouvir'}
      </button>
    </div>
  );
}

// ---------- Cartão ----------

function Cartao() {
  const nome = useJogo((s) => s.estado.praca.nome);
  const avisar = useJogo((s) => s.avisar);
  const semana = semanaDe(Date.now());
  const jogou = useJogo((s) => semanaAtual(s.estado, semana).melhor > 0);
  const [tipo, setTipo] = useState<TipoCartao>('subida');
  const [imagem, setImagem] = useState('');
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    let vale = true;
    setFalhou(false);
    desenharCartao(useJogo.getState().estado, tipo, semana).then(
      (x) => vale && setImagem(x),
      () => vale && setFalhou(true),
    );
    return () => {
      vale = false;
    };
  }, [tipo, semana, nome]);

  const [arquivo, setArquivo] = useState<File | null>(null);
  useEffect(() => {
    if (imagem) void arquivoDoCartao(imagem).then(setArquivo);
  }, [imagem]);
  const podeMandar = arquivo !== null && PODE_VIRAR_APP && navigator.canShare?.({ files: [arquivo] });

  const mandar = async () => {
    if (!arquivo) return;
    try {
      await navigator.share({ files: [arquivo] });
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') avisar('Não deu para mandar daqui. Baixe a imagem.', 'ruim');
    }
  };
  return (
    <>
      {jogou && (
        <Segmentos<TipoCartao>
          rotulo="Qual cartão"
          valor={tipo}
          aoMudar={setTipo}
          opcoes={[
            { valor: 'subida', rotulo: 'Esta subida' },
            { valor: 'semana', rotulo: 'Torre da semana' },
          ]}
        />
      )}
      <div className="cartao-moldura">
        {falhou ? <p>Não deu para desenhar o cartão neste navegador.</p> : imagem ? <img src={imagem} alt="Cartão da subida, com o andar, o grupo e as relíquias" /> : <span className="texto-2">Desenhando</span>}
      </div>
      {!nome && <p className="texto-2">Escreva seu nome na aba Amigos e ele aparece no cartão.</p>}
      {PODE_VIRAR_APP ? (
        <div className="cartao-acoes">
          {podeMandar && (
            <button className="botao botao-eco cresce" onClick={() => void mandar()}>
              <span className="com-icone">
                <Icone nome="enviar" tam={20} /> Mandar
              </span>
            </button>
          )}
          {imagem && (
            <a className={`botao cresce ${podeMandar ? 'botao-sec' : 'botao-eco'}`} href={imagem} download="torre-dos-ecos.jpg">
              <span className="com-icone">
                <Icone nome="baixar" tam={20} /> Baixar
              </span>
            </a>
          )}
        </div>
      ) : (
        <p className="texto-2">Nesta página de teste, segure a imagem (ou clique com o botão direito) para salvar.</p>
      )}
    </>
  );
}

// ---------- Fim de uma tentativa ----------

export function FimDaSemana() {
  const fim = useJogo((s) => s.fimDeTentativa);
  if (!fim) return null;
  return <Fim key={fim.andar} fim={fim} />;
}

function Fim({ fim }: { fim: FimDeTentativa }) {
  const fmt = useFormato();
  const fechar = useJogo((s) => s.fecharFim);
  const entrar = useJogo((s) => s.entrarNaSemana);
  const abrir = useJogo((s) => s.abrirPraca);
  const t = torreDaSemana(fim.semana);
  const subiu = fim.andar - t.andar;
  const proxima = t.metas[fim.metas];
  const faltou = proxima === undefined ? 0 : Math.max(1, proxima - Math.max(fim.andar, fim.melhorAntes));
  return (
    <Painel
      titulo={fim.recorde ? (fim.melhorAntes > 0 ? 'Novo melhor da semana' : 'Primeira marca da semana') : 'Fim da subida'}
      aoFechar={fechar}
      classe="painel-resultado"
      rodape={
        <>
          <button className="botao botao-sec" onClick={fechar}>
            Voltar à torre
          </button>
          <button className="botao botao-eco cresce" onClick={entrar}>
            Subir de novo
          </button>
        </>
      }
    >
      <div className="semana-capa fim" style={{ backgroundImage: `url(${arte(`fundo${t.regiao}l`)})` }}>
        <div className="fim-andar">
          <span>Andar</span>
          <strong>{fim.andar}</strong>
          <span>{subiu === 0 ? 'Nenhum andar vencido' : subiu === 1 ? 'Um andar vencido' : `${subiu} andares vencidos`} em {fim.segundos < 90 ? `${Math.round(fim.segundos)} segundos` : `${Math.round(fim.segundos / 60)} minutos`}</span>
        </div>
      </div>
      <Metas t={t} melhor={Math.max(fim.andar, fim.melhorAntes)} pagas={fim.metas} />
      {fim.metasNovas > 0 && (
        <p>
          <strong>Os prêmios já são seus.</strong> {fim.fragmentos > 0 && `+${fmt(fim.fragmentos)} fragmentos. `}{fim.metas >= 2 && fim.metas - fim.metasNovas < 2 && `+${SEMANA_CHAVES} chaves das câmaras. `}
          {fim.peca && 'A peça Lendária está na Mochila:'}
        </p>
      )}
      {fim.peca && (
        <div className={`peca-ganha r-${fim.peca.raridade}`}>
          <FiguraItem item={fim.peca} tam={96} />
          <strong>{nomeDaPeca(fim.peca.nome)}</strong>
        </div>
      )}
      <p>
        {proxima !== undefined
          ? faltou === 1
            ? 'Faltou um andar para a próxima meta.'
            : `Faltaram ${faltou} andares para a próxima meta.`
          : 'As três metas desta semana estão cumpridas. Agora é só pelo andar.'}
        {fim.ouro > 0 && ` Enquanto isso, o seu grupo juntou ${fmt(fim.ouro)} de ouro na torre.`}
      </p>
      <button
        className="semana-chamar"
        onClick={() => {
          fechar();
          abrir('cartao');
        }}
      >
        <Icone nome="enviar" tam={24} classe="eco" />
        <span className="cresce">Fazer um cartão com este resultado</span>
        <Icone nome="direita" />
      </button>
    </Painel>
  );
}

import { Palavras } from '../../components/Palavras';
import { Alternar } from '../../components/Alternar';
import { BaixarBackup } from '../../components/Backup';
import { CopiasDoSave } from '../../components/CopiasDoSave';
import { Dobra } from '../../components/Dobra';
import { EscolherIdioma } from '../../components/EscolherIdioma';
import { Segmentos } from '../../components/Segmentos';
import { Volumes } from '../../components/Som';
import { useFormato } from '../../components/useFormato';
import { Icone } from '../../components/Icone';
import { alternarTelaCheia, PODE_ACENDER, PODE_ENCHER, useTelaCheia } from '../../components/tela';
import { useEffect, useState, type ReactNode } from 'react';
import { bancadaAberta } from '../../game/bancada';
import { gastarLiberado } from '../../game/automatico';
import { formatarTempo } from '../../game/format';
import { resumoDoTeste } from '../../game/resumo';
import { LICOES_PARA_REVER } from '../../game/licoes';
import { CODIGO_SAVE_MAX, exportarBase64, importarBase64 } from '../../game/save';
import type { Configuracoes, Efeitos, GameState, Notacao } from '../../game/types';
import { atualizarJogo, instalar, jaInstalado, ouvirInstalacao, PODE_BAIXAR, PODE_VIRAR_APP, podeInstalar, versaoNovaPronta } from '../../pwa';
import { useJogo } from '../../store/jogo';
import { mudarPreferencias, usePreferencias } from '../../store/preferencias';
import { ATALHOS } from '../../useAtalhos';
import { AUTO } from '../TelaMochila';
import { AjusteDoSom } from './AjusteDoSom';

export const VERSAO_JOGO = '9.2.1';

const EFEITOS: { valor: Efeitos; rotulo: string }[] = [
  { valor: 'auto', rotulo: 'Automático' },
  { valor: 'completo', rotulo: 'Completo' },
  { valor: 'leve', rotulo: 'Leve' },
];

export function SecaoInstalar() {
  const [, atualizar] = useState(0);
  const [ajuda, setAjuda] = useState(false);
  useEffect(() => ouvirInstalacao(() => atualizar((n) => n + 1)), []);
  if (jaInstalado()) return <p className="texto-2">O jogo já está instalado neste aparelho.</p>;
  return (
    <>
      <button
        className="botao botao-sec botao-largo"
        onClick={async () => {
          if (podeInstalar()) await instalar();
          else setAjuda(true);
        }}
      >
        <span className="com-icone"><Icone nome="celular" /> Instalar o jogo</span>
      </button>
      {ajuda && (
        <div className="cartao texto-2 ajuda-instalar">
          <p>
            <strong>Android (Chrome):</strong> toque no menu ⋮ do navegador e escolha <em>"Instalar app"</em> ou <em>"Adicionar à tela inicial"</em>.
          </p>
          <p>
            <strong>iPhone (Safari):</strong> toque em Compartilhar (□↑) e depois em <em>"Adicionar à Tela de Início"</em>.
          </p>
          <p>
            <strong>PC (Chrome/Edge):</strong> clique no ícone de instalar na barra de endereço.
          </p>
        </div>
      )}
    </>
  );
}

/** Quem testa cola este resumo no comentário. Nada é enviado sozinho. */
function AjudarNoTeste() {
  const avisar = useJogo((s) => s.avisar);
  const copiar = () => {
    const jogo = useJogo.getState();
    const resumo = resumoDoTeste(jogo.guardado ?? jogo.estado, VERSAO_JOGO, { largura: innerWidth, altura: innerHeight, navegador: navigator.userAgent });
    navigator.clipboard.writeText(resumo).then(
      () => avisar('Resumo copiado. Cole junto com a sua opinião.', 'bom'),
      () => avisar('Não deu para copiar aqui.', 'ruim'),
    );
  };
  return (
    <>
      <p className="texto-2">Algo travou, confundiu ou agradou? Conte. O resumo leva a versão, o andar, o tempo de jogo, a tela e o navegador, e nada é enviado sozinho.</p>
      <button className="botao botao-sec botao-largo" onClick={copiar}>
        <span className="com-icone"><Icone nome="pergaminho" /> Copiar resumo do teste</span>
      </button>
      <a className="botao botao-sec botao-largo" href="https://github.com/nhalves/torre-dos-ecos/issues/new/choose" target="_blank" rel="noopener noreferrer">
        Contar no GitHub
      </a>
    </>
  );
}

function VersaoNova() {
  const [pronta, setPronta] = useState(versaoNovaPronta);
  useEffect(() => ouvirInstalacao(() => setPronta(versaoNovaPronta())), []);
  if (!pronta) return null;
  return (
    <button
      className="botao botao-largo"
      onClick={() => {
        useJogo.getState().salvar();
        void atualizarJogo();
      }}
    >
      Atualizar para a versão nova
    </button>
  );
}

type Folha = 'geral' | 'jogo' | 'progresso' | 'ajuda';
const FOLHAS: { valor: Folha; rotulo: string }[] = [
  { valor: 'geral', rotulo: 'Geral' },
  { valor: 'jogo', rotulo: 'Automático' },
  { valor: 'progresso', rotulo: 'Progresso' },
  { valor: 'ajuda', rotulo: 'Ajuda' },
];

/** Opções do mesmo assunto em um cartão só, separadas por linhas. */
function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="config-bloco">
      <h3>{titulo}</h3>
      <div className="config-lista">{children}</div>
    </section>
  );
}

/** Escolha entre poucas opções, dentro de um bloco. */
function Escolha<T extends string>({ rotulo, descricao, opcoes, valor, aoMudar }: { rotulo: string; descricao?: string; opcoes: { valor: T; rotulo: ReactNode }[]; valor: T; aoMudar: (v: T) => void }) {
  return (
    <div className="config-escolha">
      <div className="nome">{rotulo}</div>
      {descricao && <div className="texto-2">{descricao}</div>}
      <Segmentos rotulo={rotulo} opcoes={opcoes} valor={valor} aoMudar={aoMudar} />
    </div>
  );
}

const NOTACOES: { valor: Notacao; rotulo: ReactNode }[] = [
  { valor: 'sufixos', rotulo: <>1,23M</> },
  { valor: 'cientifica', rotulo: <>1,23e6</> },
];

/** Só onde o aparelho vibra de verdade: iPhone e computador não vibram. */
const VIBRA = 'vibrate' in navigator && window.matchMedia('(pointer: coarse)').matches;

function Geral() {
  const c = useJogo((s) => s.estado.configuracoes);
  const setConfig = useJogo((s) => s.setConfig);
  const prefs = usePreferencias();
  const cheia = useTelaCheia();
  return (
    <>
      <Bloco titulo="Som">
        <div className="volumes">
          <Volumes />
        </div>
        <AjusteDoSom />
        {VIBRA && <Alternar rotulo="Vibração" descricao="Vibra ao tocar, vencer chefes e achar Lendários" ligado={c.vibracao} aoMudar={() => setConfig({ vibracao: !c.vibracao })} />}
      </Bloco>
      <Bloco titulo="Tela">
        <Alternar rotulo="Texto maior" descricao="Aumenta as letras das telas, dos painéis e dos avisos neste aparelho" ligado={prefs.textoGrande} aoMudar={() => mudarPreferencias({ textoGrande: !prefs.textoGrande })} />
        {PODE_ENCHER && !jaInstalado() && <Alternar rotulo="Tela cheia" descricao="Esconde a barra do navegador" ligado={cheia} aoMudar={alternarTelaCheia} />}
        {PODE_ACENDER && <Alternar rotulo="Manter a tela acesa" descricao="O aparelho não apaga a tela enquanto o jogo está aberto. Gasta mais bateria." ligado={prefs.telaAcesa} aoMudar={() => mudarPreferencias({ telaAcesa: !prefs.telaAcesa })} />}
        <Alternar rotulo="Números flutuantes" descricao="Mostra o dano ao tocar no monstro" ligado={c.numerosFlutuantes} aoMudar={() => setConfig({ numerosFlutuantes: !c.numerosFlutuantes })} />
        <Escolha rotulo="Efeitos visuais" descricao="Use Leve se o jogo travar ou esquentar o aparelho." opcoes={EFEITOS} valor={c.efeitos} aoMudar={(efeitos) => setConfig({ efeitos })} />
        <Escolha rotulo="Notação dos números" opcoes={NOTACOES} valor={c.notacao} aoMudar={(notacao) => setConfig({ notacao })} />
      </Bloco>
      <Bloco titulo="Idioma">
        <div className="config-escolha">
          <div className="texto-2">O jogo abre de novo no idioma escolhido, do ponto em que você está.</div>
          <EscolherIdioma />
        </div>
      </Bloco>
    </>
  );
}

function Automatico() {
  const estado = useJogo((s) => s.estado);
  const setConfig = useJogo((s) => s.setConfig);
  const c = estado.configuracoes;
  const alternar = (chave: keyof Configuracoes) => setConfig({ [chave]: !c[chave] } as Partial<Configuracoes>);
  return (
    <>
      <Bloco titulo="O grupo faz sozinho">
        <Alternar rotulo="Habilidades automáticas" descricao="O grupo usa sozinho, com 70% da força" ligado={c.habilidadesAuto} aoMudar={() => alternar('habilidadesAuto')} />
        <Alternar rotulo="Voltar ao chefe sozinho" descricao="O grupo tenta de novo quando fica forte o bastante, ou a cada 2 minutos" ligado={c.voltarSozinho} aoMudar={() => alternar('voltarSozinho')} />
        {gastarLiberado(estado) && <Alternar rotulo="Gastar ouro sozinho" descricao="O grupo faz a melhor compra sempre que o ouro dá" ligado={c.gastarSozinho} aoMudar={() => alternar('gastarSozinho')} />}
        <Alternar rotulo="Equipar sozinho" descricao="O grupo veste a peça melhor assim que ela aparece, sem desmontar nada" ligado={c.equiparSozinho} aoMudar={() => alternar('equiparSozinho')} />
        {bancadaAberta(estado) && <Alternar rotulo="Fundir sozinho" descricao="Cinco peças paradas viram uma melhor, sempre que os fragmentos sobram" ligado={c.fundirSozinho} aoMudar={() => alternar('fundirSozinho')} />}
        <Escolha rotulo="Desmontar sozinho" descricao="Peças novas que não melhoram ninguém viram fragmentos." opcoes={AUTO} valor={c.desmontarAuto} aoMudar={(desmontarAuto) => setConfig({ desmontarAuto })} />
      </Bloco>
      <Bloco titulo="Avisos">
        <Alternar rotulo="Confirmar antes de tocar o Sino" descricao="Pede um segundo toque antes de recomeçar a subida" ligado={c.confirmarPrestigio} aoMudar={() => alternar('confirmarPrestigio')} />
        {estado.estatisticas.prestigios < 2 && <Alternar rotulo="Lições na luta" descricao="Mostra o que fazer até você escrever a primeira nota no Sino" ligado={c.licoes} aoMudar={() => alternar('licoes')} />}
      </Bloco>
    </>
  );
}

/** O que há em um progresso, para a pessoa reconhecer qual é qual. */
function Resumo({ rotulo, estado }: { rotulo: string; estado: GameState }) {
  const fmt = useFormato();
  return (
    <div>
      <span className="texto-2">{rotulo}</span>
      <strong>Recorde {estado.estatisticas.andarMaxHistorico}</strong>
      <span>{fmt(estado.ecos)} Ecos</span>
      <span>{formatarTempo(estado.estatisticas.tempoJogadoS)} de jogo</span>
    </div>
  );
}

/** Lê a cópia, mostra o que há nela e só então troca. */
function Trazer({ atual }: { atual: GameState }) {
  const importarSave = useJogo((s) => s.importarSave);
  const avisar = useJogo((s) => s.avisar);
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState('');
  const [lido, setLido] = useState<GameState | null>(null);
  const ler = (texto: string) => {
    setCodigo(texto);
    const r = texto.trim() ? importarBase64(texto) : null;
    setLido(r?.ok ? r.estado : null);
    setErro(!r || r.ok ? '' : r.motivo === 'versaoNova' ? 'Esta cópia é de uma versão mais nova do jogo. Atualize o jogo e tente de novo.' : 'Isto não é uma cópia do jogo, ou falta um pedaço. Copie de novo, do começo ao fim.');
  };
  if (lido)
    return (
      <div className="config-escolha">
        <div className="config-troca">
          <Resumo rotulo="Agora" estado={atual} />
          <Icone nome="direita" tam={24} classe="eco" />
          <Resumo rotulo="Esta cópia" estado={lido} />
        </div>
        <p className="texto-2">O progresso de agora sai do lugar, mas fica guardado em Cópias neste aparelho.</p>
        <div className="linha">
          <button className="botao botao-sec" onClick={() => ler('')}>
            Cancelar
          </button>
          <button
            className="botao cresce"
            onClick={() => {
              if (importarSave(codigo)) avisar('Pronto: o jogo segue desta cópia.', 'bom');
            }}
          >
            Usar esta cópia
          </button>
        </div>
      </div>
    );
  return (
    <div className="config-escolha">
      <label className="botao botao-sec botao-largo campo-arquivo">
        <span className="com-icone"><Icone nome="pergaminho" /> Escolher a cópia baixada</span>
        <input
          type="file"
          accept=".txt,text/plain"
          onChange={async (e) => {
            const arquivo = e.target.files?.[0];
            e.target.value = '';
            if (arquivo) ler(arquivo.size > CODIGO_SAVE_MAX ? '?' : await arquivo.text());
          }}
        />
      </label>
      <textarea className="campo-codigo" aria-label="Código do progresso" placeholder="Ou cole o código aqui" value={codigo} onChange={(e) => ler(e.target.value)} rows={3} />
      {erro && <p className="config-erro" role="alert">{erro}</p>}
    </div>
  );
}

function Progresso() {
  // na torre da semana o grupo é emprestado: o progresso é o que ficou guardado
  const estado = useJogo((s) => s.guardado ?? s.estado);
  const apagar = useJogo((s) => s.apagarProgresso);
  const avisar = useJogo((s) => s.avisar);
  const [manual, setManual] = useState('');
  const [certeza, setCerteza] = useState(false);
  const copiar = () => {
    const codigo = exportarBase64(estado);
    navigator.clipboard.writeText(codigo).then(
      () => avisar('Código copiado. Guarde em um lugar seguro.', 'bom'),
      () => setManual(codigo),
    );
  };
  return (
    <>
      <Bloco titulo="Guardar uma cópia">
        <div className="config-escolha">
          <p className="texto-2">O progresso fica salvo neste navegador. Guarde uma cópia de vez em quando: ela também leva o jogo para outro aparelho.</p>
          <BaixarBackup />
          {PODE_BAIXAR && (
            <button className="botao botao-sec botao-largo" onClick={copiar}>
              <span className="com-icone"><Icone nome="enviar" /> Copiar como código</span>
            </button>
          )}
          {manual && (
            <>
              <p className="texto-2">O navegador não deixou copiar. Selecione o código e copie.</p>
              <textarea className="campo-codigo" readOnly aria-label="Código do progresso" value={manual} onFocus={(e) => e.currentTarget.select()} rows={4} />
            </>
          )}
        </div>
      </Bloco>
      <Bloco titulo="Trazer uma cópia">
        <Trazer atual={estado} />
      </Bloco>
      <CopiasDoSave />
      {PODE_VIRAR_APP && (
        <Dobra icone="celular" titulo="Instalar o jogo">
          <SecaoInstalar />
        </Dobra>
      )}
      <Dobra icone="lixeira" titulo="Apagar o progresso">
        <p>Apaga ouro, heróis, peças, Ecos e conquistas, e o jogo recomeça da abertura. Dá para voltar atrás em Cópias neste aparelho, até você trocar ou apagar de novo.</p>
        {certeza ? (
          <div className="linha">
            <button className="botao botao-sec cresce" onClick={() => setCerteza(false)}>
              Cancelar
            </button>
            <button
              className="botao botao-perigo cresce"
              onClick={() => {
                apagar();
                avisar('Progresso apagado. Boa sorte na nova jornada!', 'info');
              }}
            >
              Apagar tudo
            </button>
          </div>
        ) : (
          <button className="botao botao-sec botao-largo texto-perigo" onClick={() => setCerteza(true)}>
            Apagar progresso
          </button>
        )}
      </Dobra>
    </>
  );
}

function Ajuda() {
  const abrirPainel = useJogo((s) => s.abrirPainel);
  const [toquesVersao, setToquesVersao] = useState(0);
  return (
    <>
      <Dobra icone="ajuda" titulo="Ver as lições de novo">
        <ol className="licoes-rever">
          {LICOES_PARA_REVER.map((l) => (
            <li key={l.nome}>
              <strong>{l.nome}</strong>
              <span className="texto-2">{l.texto}</span>
            </li>
          ))}
        </ol>
      </Dobra>
      <Palavras />
      {window.matchMedia('(pointer: fine)').matches && (
        <Dobra icone="toque" titulo="Atalhos do teclado">
          <dl className="atalhos">
            {ATALHOS.map(([tecla, acao]) => (
              <div key={tecla}>
                <dt>{tecla}</dt>
                <dd>{acao}</dd>
              </div>
            ))}
          </dl>
        </Dobra>
      )}
      <Bloco titulo="Contar o que achou">
        <div className="config-escolha">
          <AjudarNoTeste />
        </div>
      </Bloco>
      <button
        className="versao"
        onClick={() => {
          const n = toquesVersao + 1;
          setToquesVersao(n);
          if (n >= 7) {
            setToquesVersao(0);
            abrirPainel('dev');
          }
        }}
      >
        Torre dos Ecos v{VERSAO_JOGO} · feito para jogar offline
      </button>
    </>
  );
}

export function PainelConfiguracoes() {
  const [folha, setFolha] = useState<Folha>('geral');
  return (
    <>
      <VersaoNova />
      <Segmentos rotulo="Parte das configurações" opcoes={FOLHAS} valor={folha} aoMudar={setFolha} />
      {folha === 'geral' && <Geral />}
      {folha === 'jogo' && <Automatico />}
      {folha === 'progresso' && <Progresso />}
      {folha === 'ajuda' && <Ajuda />}
    </>
  );
}

import { Alternar } from '../../components/Alternar';
import { BaixarBackup } from '../../components/Backup';
import { EscolherIdioma } from '../../components/EscolherIdioma';
import { Icone } from '../../components/Icone';
import { alternarTelaCheia, PODE_ACENDER, PODE_ENCHER, useTelaCheia } from '../../components/tela';
import { useEffect, useState } from 'react';
import { gastarLiberado } from '../../game/automatico';
import { resumoDoTeste } from '../../game/resumo';
import { LICOES_PARA_REVER } from '../../game/licoes';
import { CODIGO_SAVE_MAX, exportarBase64 } from '../../game/save';
import type { Configuracoes, Efeitos } from '../../game/types';
import { atualizarJogo, instalar, jaInstalado, ouvirInstalacao, PODE_VIRAR_APP, podeInstalar, versaoNovaPronta } from '../../pwa';
import { useJogo } from '../../store/jogo';
import { lerAntesDeImportar } from '../../store/persistencia';
import { mudarPreferencias, usePreferencias } from '../../store/preferencias';
import { ATALHOS } from '../../useAtalhos';

export const VERSAO_JOGO = '7.4';

const EFEITOS: { valor: Efeitos; rotulo: string }[] = [
  { valor: 'auto', rotulo: 'Automático' },
  { valor: 'completo', rotulo: 'Completo' },
  { valor: 'leve', rotulo: 'Leve' },
];

function Volume({ rotulo, valor, aoMudar }: { rotulo: string; valor: number; aoMudar: (v: number) => void }) {
  return (
    <label className="volume">
      <Icone nome={valor > 0 ? 'som' : 'mudo'} />
      <span className="nome">{rotulo}</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(valor * 100)} onChange={(e) => aoMudar(Number(e.target.value) / 100)} />
      <span className="volume-valor">{Math.round(valor * 100)}</span>
    </label>
  );
}

export function SecaoInstalar() {
  const [, atualizar] = useState(0);
  const [ajuda, setAjuda] = useState(false);
  useEffect(() => ouvirInstalacao(() => atualizar((n) => n + 1)), []);
  if (jaInstalado()) return <p className="texto-2">O jogo já está instalado neste aparelho.</p>;
  return (
    <>
      <button
        className="botao botao-ouro botao-largo"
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
    const resumo = resumoDoTeste(useJogo.getState().estado, VERSAO_JOGO, { largura: innerWidth, altura: innerHeight, navegador: navigator.userAgent });
    navigator.clipboard.writeText(resumo).then(
      () => avisar('Resumo copiado. Cole junto com a sua opinião.', 'bom'),
      () => avisar('Não deu para copiar aqui.', 'ruim'),
    );
  };
  return (
    <>
      <h3 className="subtitulo">Ajudar no teste</h3>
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
      className="botao botao-ouro botao-largo"
      onClick={() => {
        useJogo.getState().salvar();
        void atualizarJogo();
      }}
    >
      Atualizar para a versão nova
    </button>
  );
}

export function PainelConfiguracoes() {
  const estado = useJogo((s) => s.estado);
  const setConfig = useJogo((s) => s.setConfig);
  const importarSave = useJogo((s) => s.importarSave);
  const desfazer = useJogo((s) => s.desfazerImportacao);
  const [temAnterior] = useState(() => lerAntesDeImportar() !== null);
  const apagar = useJogo((s) => s.apagarProgresso);
  const abrirPainel = useJogo((s) => s.abrirPainel);
  const avisar = useJogo((s) => s.avisar);
  const c = estado.configuracoes;
  const prefs = usePreferencias();
  const cheia = useTelaCheia();
  const [exportado, setExportado] = useState('');
  const [importando, setImportando] = useState('');
  const [mostrarImportar, setMostrarImportar] = useState(false);
  const [etapaApagar, setEtapaApagar] = useState(0);
  const [toquesVersao, setToquesVersao] = useState(0);

  const alternar = (chave: keyof Configuracoes) => setConfig({ [chave]: !c[chave] } as Partial<Configuracoes>);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(exportado);
      avisar('Código copiado!', 'bom');
    } catch {
      avisar('Não deu para copiar: selecione o texto e copie manualmente.', 'ruim');
    }
  };

  return (
    <>
      <h3 className="subtitulo">Idioma</h3>
      <div className="cartao">
        <div className="texto-2">O jogo abre de novo no idioma escolhido, do ponto em que você está.</div>
        <EscolherIdioma classe="com-folga" />
      </div>

      <h3 className="subtitulo">Som</h3>
      <div className="cartao volumes">
        <Volume rotulo="Música" valor={c.volumeMusica} aoMudar={(volumeMusica) => setConfig({ volumeMusica })} />
        <Volume rotulo="Efeitos" valor={c.volumeEfeitos} aoMudar={(volumeEfeitos) => setConfig({ volumeEfeitos })} />
      </div>

      <h3 className="subtitulo">Tela</h3>
      <Alternar rotulo="Texto maior" descricao="Aumenta as letras das telas, dos painéis e dos avisos neste aparelho" ligado={prefs.textoGrande} aoMudar={() => mudarPreferencias({ textoGrande: !prefs.textoGrande })} />
      {PODE_ACENDER && <Alternar rotulo="Manter a tela acesa" descricao="O aparelho não apaga a tela enquanto o jogo está aberto. Gasta mais bateria." ligado={prefs.telaAcesa} aoMudar={() => mudarPreferencias({ telaAcesa: !prefs.telaAcesa })} />}
      {PODE_ENCHER && !jaInstalado() && <Alternar rotulo="Tela cheia" descricao="Esconde a barra do navegador" ligado={cheia} aoMudar={alternarTelaCheia} />}
      <div className="cartao">
        <div className="nome">Efeitos visuais</div>
        <div className="texto-2">Use Leve se o jogo travar ou esquentar o aparelho.</div>
        <div className="seletor" style={{ marginTop: 8 }}>
          {EFEITOS.map((e) => (
            <button key={e.valor} className={c.efeitos === e.valor ? 'ativo' : ''} aria-pressed={c.efeitos === e.valor} onClick={() => setConfig({ efeitos: e.valor })}>
              {e.rotulo}
            </button>
          ))}
        </div>
      </div>
      <Alternar rotulo="Números flutuantes" descricao="Mostra o dano ao tocar no monstro" ligado={c.numerosFlutuantes} aoMudar={() => alternar('numerosFlutuantes')} />
      <div className="cartao">
        <div className="nome">Notação dos números</div>
        <div className="seletor" style={{ marginTop: 8 }}>
          <button className={c.notacao === 'sufixos' ? 'ativo' : ''} aria-pressed={c.notacao === 'sufixos'} onClick={() => setConfig({ notacao: 'sufixos' })}>
            1,23M
          </button>
          <button className={c.notacao === 'cientifica' ? 'ativo' : ''} aria-pressed={c.notacao === 'cientifica'} onClick={() => setConfig({ notacao: 'cientifica' })}>
            1,23e6
          </button>
        </div>
      </div>

      <h3 className="subtitulo">Jogo</h3>
      <Alternar rotulo="Habilidades automáticas" descricao="O grupo usa sozinho, com 70% da força" ligado={c.habilidadesAuto} aoMudar={() => alternar('habilidadesAuto')} />
      <Alternar rotulo="Equipar sozinho" descricao="O grupo veste a peça melhor assim que ela aparece, sem desmontar nada" ligado={c.equiparSozinho} aoMudar={() => alternar('equiparSozinho')} />
      {gastarLiberado(estado) && <Alternar rotulo="Gastar ouro sozinho" descricao="O grupo faz a melhor compra sempre que o ouro dá" ligado={c.gastarSozinho} aoMudar={() => alternar('gastarSozinho')} />}
      <Alternar rotulo="Voltar ao chefe sozinho" descricao="O grupo tenta de novo quando fica forte o bastante, ou a cada 2 minutos" ligado={c.voltarSozinho} aoMudar={() => alternar('voltarSozinho')} />
      <Alternar rotulo="Vibração" descricao="Vibra ao tocar, vencer chefes e achar Lendários" ligado={c.vibracao} aoMudar={() => alternar('vibracao')} />
      <Alternar rotulo="Confirmar antes de tocar o Sino" descricao="Pede um segundo toque antes de recomeçar a subida" ligado={c.confirmarPrestigio} aoMudar={() => alternar('confirmarPrestigio')} />

      <h3 className="subtitulo">Como jogar</h3>
      {estado.estatisticas.prestigios === 0 && <Alternar rotulo="Lições na luta" descricao="Mostra o que fazer até o primeiro Sino" ligado={c.licoes} aoMudar={() => alternar('licoes')} />}
      <details className="cartao licoes-rever">
        <summary>Ver as lições de novo</summary>
        <ol>
          {LICOES_PARA_REVER.map((l) => (
            <li key={l.nome}>
              <strong>{l.nome}</strong>
              <span className="texto-2">{l.texto}</span>
            </li>
          ))}
        </ol>
      </details>

      {window.matchMedia('(pointer: fine)').matches && (
        <>
          <h3 className="subtitulo">Atalhos do teclado</h3>
          <dl className="atalhos">
            {ATALHOS.map(([tecla, acao]) => (
              <div key={tecla}>
                <dt>{tecla}</dt>
                <dd>{acao}</dd>
              </div>
            ))}
          </dl>
        </>
      )}

      {PODE_VIRAR_APP && (
        <>
          <h3 className="subtitulo">Aplicativo</h3>
          <SecaoInstalar />
        </>
      )}

      <AjudarNoTeste />

      <h3 className="subtitulo">Save</h3>
      <p className="texto-2">O progresso fica salvo neste navegador. Guarde uma cópia de vez em quando: ela também leva o jogo para outro aparelho.</p>
      <BaixarBackup />
      <button className="botao botao-sec botao-largo" onClick={() => setExportado(exportarBase64(estado))}>
        <span className="com-icone"><Icone nome="enviar" /> Copiar como código</span>
      </button>
      {exportado && (
        <>
          <textarea className="campo-codigo" readOnly value={exportado} onFocus={(e) => e.currentTarget.select()} rows={4} />
          <button className="botao botao-largo" onClick={copiar}>
            Copiar código
          </button>
        </>
      )}
      <button className="botao botao-sec botao-largo" onClick={() => setMostrarImportar((v) => !v)}>
        <span className="com-icone"><Icone nome="baixar" /> Importar save</span>
      </button>
      {mostrarImportar && (
        <>
          <label className="botao botao-sec botao-largo campo-arquivo">
            <span className="com-icone"><Icone nome="pergaminho" /> Escolher a cópia baixada</span>
            <input
              type="file"
              accept=".txt,text/plain"
              onChange={async (e) => {
                const arquivo = e.target.files?.[0];
                e.target.value = '';
                if (!arquivo) return;
                if (arquivo.size > CODIGO_SAVE_MAX) avisar('Este arquivo não é uma cópia do jogo.', 'ruim');
                else setImportando(await arquivo.text());
              }}
            />
          </label>
          <textarea
            className="campo-codigo"
            aria-label="Código do save"
            placeholder="Ou cole aqui o código do save"
            value={importando}
            onChange={(e) => setImportando(e.target.value)}
            rows={4}
          />
          <p className="texto-2">Atenção: o progresso atual será substituído. Se mudar de ideia, volte a ele pelo botão que aparece aqui.</p>
          <button
            className="botao botao-largo"
            disabled={!importando.trim()}
            onClick={() => {
              if (importarSave(importando)) avisar('Save importado!', 'bom');
              else avisar('Código inválido. Confira se copiou tudo.', 'ruim');
            }}
          >
            Importar
          </button>
        </>
      )}

      {temAnterior && (
        <button
          className="botao botao-sec botao-largo"
          onClick={() => {
            if (desfazer()) avisar('Progresso anterior de volta!', 'bom');
          }}
        >
          Voltar ao progresso de antes da importação
        </button>
      )}

      <h3 className="subtitulo">Zona de perigo</h3>
      {etapaApagar === 0 && (
        <button className="botao botao-sec botao-largo texto-perigo" onClick={() => setEtapaApagar(1)}>
          <span className="com-icone"><Icone nome="lixeira" /> Apagar progresso</span>
        </button>
      )}
      {etapaApagar === 1 && (
        <div className="cartao">
          <p>Tem certeza? Tudo será apagado: ouro, heróis, itens, Ecos e conquistas.</p>
          <div className="linha" style={{ marginTop: 8 }}>
            <button className="botao botao-sec cresce" onClick={() => setEtapaApagar(0)}>
              Cancelar
            </button>
            <button className="botao botao-perigo cresce" onClick={() => setEtapaApagar(2)}>
              Sim, continuar
            </button>
          </div>
        </div>
      )}
      {etapaApagar === 2 && (
        <div className="cartao">
          <p>
            <strong>Última chance.</strong> Isso não pode ser desfeito.
          </p>
          <div className="linha" style={{ marginTop: 8 }}>
            <button className="botao botao-sec cresce" onClick={() => setEtapaApagar(0)}>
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
        </div>
      )}

      <VersaoNova />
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

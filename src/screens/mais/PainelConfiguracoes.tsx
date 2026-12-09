import { useEffect, useState } from 'react';
import { exportarBase64 } from '../../game/save';
import type { Configuracoes } from '../../game/types';
import { instalar, jaInstalado, ouvirInstalacao, podeInstalar } from '../../pwa';
import { useJogo } from '../../store/jogo';

export const VERSAO_JOGO = '1.0.0';

function Alternar({ rotulo, descricao, ligado, aoMudar }: { rotulo: string; descricao?: string; ligado: boolean; aoMudar: () => void }) {
  return (
    <button className="cartao linha alternar" role="switch" aria-checked={ligado} onClick={aoMudar}>
      <span className="cresce">
        <span className="nome">{rotulo}</span>
        {descricao && (
          <>
            <br />
            <span className="texto-2">{descricao}</span>
          </>
        )}
      </span>
      <span className={`chave ${ligado ? 'ligada' : ''}`}>
        <span />
      </span>
    </button>
  );
}

export function SecaoInstalar() {
  const [, atualizar] = useState(0);
  const [ajuda, setAjuda] = useState(false);
  useEffect(() => ouvirInstalacao(() => atualizar((n) => n + 1)), []);
  if (jaInstalado()) return <p className="texto-2">✅ O jogo já está instalado neste aparelho.</p>;
  return (
    <>
      <button
        className="botao botao-ouro botao-largo"
        onClick={async () => {
          if (podeInstalar()) await instalar();
          else setAjuda(true);
        }}
      >
        📲 Instalar o jogo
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

export function PainelConfiguracoes() {
  const estado = useJogo((s) => s.estado);
  const setConfig = useJogo((s) => s.setConfig);
  const importarSave = useJogo((s) => s.importarSave);
  const apagar = useJogo((s) => s.apagarProgresso);
  const abrirPainel = useJogo((s) => s.abrirPainel);
  const avisar = useJogo((s) => s.avisar);
  const c = estado.configuracoes;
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
      <h3 className="subtitulo">Jogo</h3>
      <Alternar rotulo="Vibração" descricao="Vibra ao tocar, vencer chefes e achar Lendários" ligado={c.vibracao} aoMudar={() => alternar('vibracao')} />
      <Alternar rotulo="Números flutuantes" descricao="Mostra o dano ao tocar no monstro" ligado={c.numerosFlutuantes} aoMudar={() => alternar('numerosFlutuantes')} />
      <Alternar rotulo="Confirmar prestígio" descricao="Pede um segundo toque antes de ecoar" ligado={c.confirmarPrestigio} aoMudar={() => alternar('confirmarPrestigio')} />
      <div className="cartao">
        <div className="nome">Notação dos números</div>
        <div className="seletor" style={{ marginTop: 8 }}>
          <button className={c.notacao === 'sufixos' ? 'ativo' : ''} onClick={() => setConfig({ notacao: 'sufixos' })}>
            1,23M
          </button>
          <button className={c.notacao === 'cientifica' ? 'ativo' : ''} onClick={() => setConfig({ notacao: 'cientifica' })}>
            1,23e6
          </button>
        </div>
      </div>

      <h3 className="subtitulo">Aplicativo</h3>
      <SecaoInstalar />

      <h3 className="subtitulo">Save</h3>
      <p className="texto-2">O progresso fica salvo neste navegador. Use o código para levar o save para outro aparelho.</p>
      <button className="botao botao-sec botao-largo" onClick={() => setExportado(exportarBase64(estado))}>
        📤 Exportar save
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
        📥 Importar save
      </button>
      {mostrarImportar && (
        <>
          <textarea
            className="campo-codigo"
            placeholder="Cole aqui o código do save"
            value={importando}
            onChange={(e) => setImportando(e.target.value)}
            rows={4}
          />
          <p className="texto-2">Atenção: o progresso atual será substituído.</p>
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

      <h3 className="subtitulo">Zona de perigo</h3>
      {etapaApagar === 0 && (
        <button className="botao botao-sec botao-largo texto-perigo" onClick={() => setEtapaApagar(1)}>
          🗑️ Apagar progresso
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

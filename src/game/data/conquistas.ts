import { noitesVencidas, temCostume } from '../costumes';
import { CIDADES } from './cidades';
import { DESAFIOS } from './desafios';
import type { NomeIcone } from './icones';
import { IDS_CONSTRUCOES } from './construcoes';
import { janelasAbertas } from '../manha';
import { ANDAR_MANHA, INSTRUMENTO_MAX, NOITES_POR_CIDADE } from '../config';
import { FRASES } from './frases';
import { PORTAS } from './portas';
import { COLECOES } from './memorias';
import { ESTILOS, REFROES } from './refroes';
import { RELIQUIAS } from './reliquias';
import { LEMBRANCAS } from './viagens';
import { IDS_HEROIS } from './herois';
import { regiaoCompleta } from '../memorias';
import { horaDaManha } from '../monstros';
import type { GameState, Slot } from '../types';

export interface ConquistaDef {
  id: string;
  nome: string;
  descricao: string;
  icone: NomeIcone;
  condicao: (s: GameState) => boolean;
}

const e = (s: GameState) => s.estatisticas;
const SLOTS: Slot[] = ['arma', 'armadura', 'amuleto'];

function maiorNivelHeroi(s: GameState): number {
  return Math.max(...IDS_HEROIS.map((id) => s.herois[id].nivel));
}

function totalConstrucoes(s: GameState): number {
  return IDS_CONSTRUCOES.reduce((t, id) => t + s.construcoes[id], 0);
}

function temItemMax(s: GameState): boolean {
  if (s.inventario.some((i) => i.melhoria >= 10)) return true;
  return IDS_HEROIS.some((id) => SLOTS.some((sl) => (s.herois[id].equip[sl]?.melhoria ?? 0) >= 10));
}

export const CONQUISTAS: ConquistaDef[] = [
  { id: 'andar10', nome: 'Primeiros Degraus', descricao: 'Alcance o andar 10', icone: 'escada', condicao: (s) => e(s).andarMaxHistorico >= 10 },
  { id: 'andar25', nome: 'Já Que Subi Até Aqui', descricao: 'Alcance o andar 25', icone: 'bussola', condicao: (s) => e(s).andarMaxHistorico >= 25 },
  { id: 'andar50', nome: 'Rato de Biblioteca', descricao: 'Alcance o andar 50', icone: 'livro', condicao: (s) => e(s).andarMaxHistorico >= 50 },
  { id: 'andar100', nome: 'Coração da Forja', descricao: 'Alcance o andar 100', icone: 'fogo', condicao: (s) => e(s).andarMaxHistorico >= 100 },
  { id: 'andar200', nome: 'Além das Nuvens', descricao: 'Alcance o andar 200', icone: 'nuvem', condicao: (s) => e(s).andarMaxHistorico >= 200 },
  { id: 'andar300', nome: 'Lado de Dentro', descricao: 'Atravesse o Mar de Dentro e chegue ao Avesso', icone: 'infinito', condicao: (s) => e(s).andarMaxHistorico > 300 },
  { id: 'chefe1', nome: 'Com Licença, Majestade', descricao: 'Derrote o primeiro chefe', icone: 'coroa', condicao: (s) => e(s).chefesDerrotados >= 1 },
  { id: 'chefe50', nome: 'Cinquenta Portas Abertas', descricao: 'Derrote 50 chefes', icone: 'alvo', condicao: (s) => e(s).chefesDerrotados >= 50 },
  { id: 'monstros1k', nome: 'Mil Ecos Soltos', descricao: 'Derrote 1.000 monstros', icone: 'espadas', condicao: (s) => e(s).monstrosDerrotados >= 1_000 },
  { id: 'monstros10k', nome: 'Barulho Bom', descricao: 'Derrote 10.000 monstros', icone: 'arma', condicao: (s) => e(s).monstrosDerrotados >= 10_000 },
  { id: 'monstros100k', nome: 'Cidade Barulhenta', descricao: 'Derrote 100.000 monstros', icone: 'caveira', condicao: (s) => e(s).monstrosDerrotados >= 100_000 },
  { id: 'toques1k', nome: 'Dedo Nervoso', descricao: 'Toque 1.000 vezes nos monstros', icone: 'toque', condicao: (s) => e(s).toques >= 1_000 },
  { id: 'ouro1m', nome: 'Bolso Furado', descricao: 'Ganhe 1 milhão de ouro no total', icone: 'ouro', condicao: (s) => e(s).ouroTotal >= 1e6 },
  { id: 'ouro1b', nome: 'Colchão Cheio', descricao: 'Ganhe 1 bilhão de ouro no total', icone: 'cofre', condicao: (s) => e(s).ouroTotal >= 1e9 },
  { id: 'ouro1t', nome: 'Cama de Dragão', descricao: 'Ganhe 1 trilhão de ouro no total', icone: 'fogo', condicao: (s) => e(s).ouroTotal >= 1e12 },
  { id: 'todosHerois', nome: 'Ninguém Falta', descricao: 'Recrute todos os heróis', icone: 'armadura', condicao: (s) => IDS_HEROIS.every((id) => s.herois[id].nivel > 0) },
  { id: 'heroi100', nome: 'Bolha no Pé', descricao: 'Leve um herói ao nível 100', icone: 'medalha', condicao: (s) => maiorNivelHeroi(s) >= 100 },
  { id: 'heroi400', nome: 'Calo de Ofício', descricao: 'Leve um herói ao nível 400', icone: 'medalha', condicao: (s) => maiorNivelHeroi(s) >= 400 },
  { id: 'construcoes100', nome: 'Já É Bairro', descricao: 'Some 30 níveis na Vila', icone: 'vila', condicao: (s) => totalConstrucoes(s) >= 30 },
  { id: 'biblioteca', nome: 'Silêncio, Por Favor', descricao: 'Construa uma Biblioteca', icone: 'livro', condicao: (s) => s.construcoes.biblioteca >= 1 },
  { id: 'itens100', nome: 'Mochila Pesada', descricao: 'Ache 100 peças', icone: 'mochila', condicao: (s) => e(s).itensObtidos >= 100 },
  { id: 'lendario1', nome: 'Esse Brilha', descricao: 'Ache a primeira peça Lendária', icone: 'estrela', condicao: (s) => e(s).lendariosObtidos >= 1 },
  { id: 'melhoria10', nome: 'Obra-Prima', descricao: 'Melhore uma peça até +10', icone: 'fragmento', condicao: temItemMax },
  { id: 'prestigio1', nome: 'O Primeiro Eco', descricao: 'Toque o Grande Sino uma vez', icone: 'eco', condicao: (s) => e(s).prestigios >= 1 },
  { id: 'prestigio10', nome: 'Eco Infinito', descricao: 'Toque o Grande Sino 10 vezes', icone: 'infinito', condicao: (s) => e(s).prestigios >= 10 },
  { id: 'ecos100', nome: 'Voz da Torre', descricao: 'Ganhe 100 Ecos no total', icone: 'som', condicao: (s) => e(s).ecosTotais >= 100 },
  { id: 'compasso50', nome: 'Bom Ouvido', descricao: 'Acerte o compasso 50 vezes', icone: 'nota', condicao: (s) => e(s).perfeitos >= 50 },
  { id: 'sequencia20', nome: 'Metrônomo', descricao: 'Faça uma sequência de 20 acertos', icone: 'alvo', condicao: (s) => e(s).melhorSequencia >= 20 },
  { id: 'golpes10', nome: 'Fora do Tom', descricao: 'Interrompa 10 golpes de chefe', icone: 'mudo', condicao: (s) => e(s).golpesInterrompidos >= 10 },
  { id: 'habilidades100', nome: 'Todo Mundo Junto', descricao: 'Use 100 habilidades', icone: 'tambor', condicao: (s) => e(s).habilidadesUsadas >= 100 },
  { id: 'duetos30', nome: 'Afinados', descricao: 'Toque 30 duetos', icone: 'nota', condicao: (s) => Object.values(s.duetosTocados).reduce((t, n) => t + n, 0) >= 30 },
  { id: 'memoria1', nome: 'Quem Estava Lá', descricao: 'Ache todas as memórias de uma região', icone: 'pergaminho', condicao: (s) => COLECOES.some((_, i) => regiaoCompleta(s, i)) },
  { id: 'memoriaTodas', nome: 'A História Inteira', descricao: 'Ache todas as memórias da torre', icone: 'livro', condicao: (s) => COLECOES.every((_, i) => regiaoCompleta(s, i)) },
  { id: 'melodias20', nome: 'De Ouvido', descricao: 'Complete 20 melodias no Céu Partido', icone: 'sino', condicao: (s) => e(s).melodias >= 20 },
  { id: 'regente', nome: 'Cara a Cara', descricao: 'Vença a Regente', icone: 'coroa', condicao: (s) => s.cenas.includes('verdade') },
  { id: 'vozes', nome: 'A Praça Ouviu', descricao: 'Traga as seis vozes de volta', icone: 'som', condicao: (s) => s.vozes >= 6 },
  { id: 'desafio1', nome: 'A Pedidos', descricao: 'Cumpra uma meta dos desafios da praça', icone: 'medalha', condicao: (s) => Object.values(s.desafiosFeitos).some((n) => n > 0) },
  { id: 'desafiosTodos', nome: 'Bis', descricao: 'Cumpra todas as metas dos desafios', icone: 'trofeu', condicao: (s) => DESAFIOS.every((d) => s.desafiosFeitos[d.id] >= d.metas.length) },
  { id: 'refundir1', nome: 'Metal Novo', descricao: 'Refunda o Grande Sino', icone: 'sino', condicao: (s) => s.metal.refundicoes >= 1 },
  { id: 'metais', nome: 'Afinado de Novo', descricao: 'Compre a quinta carta, o terceiro dueto e os dois solos com Bronze', icone: 'trofeu', condicao: (s) => s.metal.compras.refrao > 0 && s.metal.compras.dueto > 0 && s.metal.compras.solos > 0 },
  { id: 'refrao1', nome: 'Ficou na Cabeça', descricao: 'Escolha uma carta', icone: 'nota', condicao: (s) => s.refroes.conhecidos.length >= 1 },
  { id: 'despertos', nome: 'Repertório', descricao: 'Desperte os quatro estilos de carta', icone: 'estrela', condicao: (s) => ESTILOS.every((x) => s.refroes.despertos.includes(x.id)) },
  { id: 'refroesTodos', nome: 'De Cor', descricao: 'Escolha cada uma das 24 cartas', icone: 'livro', condicao: (s) => s.refroes.conhecidos.length >= REFROES.length },
  { id: 'reliquia1', nome: 'Isto Era de Alguém', descricao: 'Ache uma relíquia', icone: 'cofre', condicao: (s) => s.reliquias.achadas.length >= 1 },
  { id: 'reliquias12', nome: 'Meia Estante', descricao: 'Ache 12 relíquias', icone: 'cofre', condicao: (s) => s.reliquias.achadas.length >= 12 },
  { id: 'reliquiasTodas', nome: 'Curador', descricao: 'Ache as 24 relíquias', icone: 'trofeu', condicao: (s) => s.reliquias.achadas.length >= RELIQUIAS.length },
  { id: 'expedicao1', nome: 'Pé na Estrada', descricao: 'Complete uma expedição', icone: 'bussola', condicao: (s) => e(s).expedicoes >= 1 },
  { id: 'expedicao25', nome: 'Gente do Caminho', descricao: 'Complete 25 expedições', icone: 'mochila', condicao: (s) => e(s).expedicoes >= 25 },
  { id: 'lembrancas', nome: 'Notícias de Casa', descricao: 'Ache todas as lembranças dos heróis', icone: 'presente', condicao: (s) => LEMBRANCAS.every((l) => s.lembrancas.includes(l.id)) },
  { id: 'classe1', nome: 'Farda Nova', descricao: 'Promova um herói', icone: 'medalha', condicao: (s) => IDS_HEROIS.some((id) => s.classes.caminho[id] !== '') },
  { id: 'classesTodas', nome: 'Formatura', descricao: 'Promova os seis heróis', icone: 'trofeu', condicao: (s) => IDS_HEROIS.every((id) => s.classes.caminho[id] !== '') },
  { id: 'camara1', nome: 'Chave Certa', descricao: 'Vença o guardião de uma câmara', icone: 'chave', condicao: (s) => e(s).camaras >= 1 },
  { id: 'mercador5', nome: 'Freguesia', descricao: 'Feche 5 negócios com a mercadora', icone: 'presente', condicao: (s) => e(s).comprasMercador >= 5 },
  { id: 'camaras5', nome: 'Dono do Chaveiro', descricao: 'Vença o nível 5 das três câmaras', icone: 'cofre', condicao: (s) => SLOTS.every((p) => s.camaras.niveis[p] >= 5) },
  { id: 'historias15', nome: 'Boa Companhia', descricao: 'Ouça 15 histórias do grupo ao voltar', icone: 'fogo', condicao: (s) => s.historias.length >= 15 },
  { id: 'porta1', nome: 'Por Aqui', descricao: 'Atravesse uma porta das encruzilhadas', icone: 'escada', condicao: (s) => s.portas.conhecidas.length >= 1 },
  { id: 'portasTodas', nome: 'Porteiro', descricao: 'Conheça as 12 portas das encruzilhadas', icone: 'trofeu', condicao: (s) => s.portas.conhecidas.length >= PORTAS.length },
  { id: 'instrumento1', nome: 'Este É Meu', descricao: 'Recupere o instrumento de um herói', icone: 'nota', condicao: (s) => IDS_HEROIS.some((id) => s.instrumentos.niveis[id] > 0) },
  { id: 'instrumentosTodos', nome: 'Orquestra', descricao: 'Recupere os seis instrumentos', icone: 'trofeu', condicao: (s) => IDS_HEROIS.every((id) => s.instrumentos.niveis[id] > 0) },
  { id: 'afinacao5', nome: 'Ouvido Absoluto', descricao: 'Leve um instrumento à afinação perfeita', icone: 'medalha', condicao: (s) => IDS_HEROIS.some((id) => s.instrumentos.niveis[id] >= INSTRUMENTO_MAX) },
  { id: 'reflexo1', nome: 'Muito Prazer', descricao: 'Encontre o reflexo de um herói no Avesso', icone: 'eco', condicao: (s) => s.reflexos.length >= 1 },
  { id: 'reflexosTodos', nome: 'Doze na Escada', descricao: 'Reúna os seis reflexos', icone: 'trofeu', condicao: (s) => s.reflexos.length >= IDS_HEROIS.length },
  { id: 'minuto', nome: 'Boa Noite', descricao: 'Guarde o minuto com O Silêncio', icone: 'lua', condicao: (s) => s.cenas.includes('minuto') },
  { id: 'concerto1', nome: 'De Pé', descricao: 'Agrade uma plateia', icone: 'nota', condicao: (s) => s.musica.concertos.length >= 1 },
  { id: 'frasesTodas', nome: 'Repertório Próprio', descricao: 'Aprenda 12 frases da pauta', icone: 'livro', condicao: (s) => FRASES.filter((f) => s.musica.frases[f.id] > 0).length >= 12 },
  { id: 'musicaDaCidade', nome: 'Na Boca do Povo', descricao: 'Toque para a cidade inteira', icone: 'medalha', condicao: (s) => s.musica.daCidade.length > 0 },
  { id: 'frases24', nome: 'Cancioneiro', descricao: 'Aprenda as 24 frases da pauta', icone: 'trofeu', condicao: (s) => FRASES.every((f) => s.musica.frases[f.id] > 0) },
  { id: 'teatro1', nome: 'Na Ponta da Língua', descricao: 'Vença um chefe do teatro sem errar nenhuma resposta', icone: 'nota', condicao: (s) => e(s).decor >= 1 },
  { id: 'teatro25', nome: 'Papel Principal', descricao: 'Vença 25 chefes do teatro sem errar', icone: 'medalha', condicao: (s) => e(s).decor >= 25 },
  { id: 'teatroPano', nome: 'Cai o Pano', descricao: 'Acompanhe o pessoal do teatro até a estreia', icone: 'trofeu', condicao: (s) => s.cenas.includes('teatro-pano') },
  { id: 'manha1', nome: 'Bom Dia', descricao: 'Chegue ao Dia Seguinte, acima do andar 1300', icone: 'alvorada', condicao: (s) => e(s).andarMaxHistorico > ANDAR_MANHA },
  { id: 'manha10', nome: 'Rua Acordada', descricao: 'Abra dez janelas no Dia Seguinte', icone: 'medalha', condicao: (s) => janelasAbertas(e(s).andarMaxHistorico) >= 10 },
  { id: 'manhaHoje', nome: 'Um Dia Comum', descricao: 'Acompanhe a manhã até o café', icone: 'trofeu', condicao: (s) => s.cenas.includes('manha-hoje') },
  { id: 'manhaMeioDia', nome: 'Almoço na Rua', descricao: 'Chegue ao meio-dia no Dia Seguinte, no andar 1806', icone: 'medalha', condicao: (s) => horaDaManha(e(s).andarMaxHistorico) >= 12 },
  { id: 'manhaPoente', nome: 'Cadeira na Calçada', descricao: 'Veja o pôr do sol no Dia Seguinte, no andar 2016', icone: 'medalha', condicao: (s) => horaDaManha(e(s).andarMaxHistorico) >= 18 },
  { id: 'manhaVolta', nome: 'Boa Noite', descricao: 'Chegue à meia-noite no Dia Seguinte, no andar 2226', icone: 'trofeu', condicao: (s) => horaDaManha(e(s).andarMaxHistorico) >= 24 },
  { id: 'festa', nome: 'Doze Pares de Mãos', descricao: 'Toque a meia-noite na festa da cidade', icone: 'sino', condicao: (s) => s.cenas.includes('festa') },
  { id: 'estrada1', nome: 'Pé de Fora', descricao: 'Vença uma noite em outra cidade', icone: 'estrada', condicao: (s) => noitesVencidas(s) >= 1 },
  { id: 'costumes3', nome: 'Costume da Casa', descricao: 'Traga o costume de três cidades', icone: 'presente', condicao: (s) => CIDADES.filter((c) => temCostume(s, c.id)).length >= 3 },
  { id: 'noites9', nome: 'Mais Uma, Mais Uma', descricao: 'Vença as três noites de três cidades', icone: 'trofeu', condicao: (s) => noitesVencidas(s) >= 9 },
  { id: 'costumes6', nome: 'Gente da Terra', descricao: 'Traga o costume das seis cidades', icone: 'estrada', condicao: (s) => CIDADES.every((c) => temCostume(s, c.id)) },
  { id: 'noites18', nome: 'Ninguém Dormiu', descricao: 'Vença as 18 noites da estrada', icone: 'trofeu', condicao: (s) => noitesVencidas(s) >= CIDADES.length * NOITES_POR_CIDADE },
  { id: 'superou1', nome: 'Com Todo o Respeito', descricao: 'Supere a música de um amigo em outra cidade', icone: 'nota', condicao: (s) => s.praca.amigos.some((a) => a.superou) },
  { id: 'missoes25', nome: 'Pode Deixar', descricao: 'Conclua 25 missões', icone: 'pergaminho', condicao: (s) => e(s).missoesConcluidas >= 25 },
];

export const CONQUISTA_POR_ID = Object.fromEntries(CONQUISTAS.map((c) => [c.id, c])) as Record<string, ConquistaDef>;

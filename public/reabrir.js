// Carrega antes do jogo, com nome fixo. Uma página guardada pode pedir arquivos de uma versão que já saiu do servidor:
// sem isto a tela ficaria vazia. Primeiro abre de novo; se falhar, joga fora a cópia guardada do jogo e abre outra vez.
// O progresso fica no localStorage, e nada aqui mexe nele.
(function () {
  var CHAVE = 'de-novo'; // a mesma de src/inicio.ts, que limpa o endereço quando o jogo abre
  var tentando = false;

  function largarCopia() {
    var tarefas = [];
    if ('serviceWorker' in navigator) {
      tarefas.push(
        navigator.serviceWorker.getRegistrations().then(function (todos) {
          // outros jogos podem morar no mesmo site: só o desta pasta
          var nossos = todos.filter(function (r) { return location.href.indexOf(r.scope) === 0; });
          return Promise.all(nossos.map(function (r) { return r.unregister(); }));
        }),
      );
    }
    return Promise.all(tarefas).catch(function () {});
  }

  function reabrir() {
    if (tentando) return;
    tentando = true;
    var url = new URL(location.href);
    var vez = Number(url.searchParams.get(CHAVE)) || 0;
    if (vez >= 2) {
      var aviso = function () {
        document.getElementById('root').textContent = 'Não deu para abrir o jogo. Seu progresso continua guardado. Confira a internet e recarregue a página. / Could not load the game. Your progress is safe. Check your connection and reload.';
      };
      if (document.getElementById('root')) aviso();
      else document.addEventListener('DOMContentLoaded', aviso);
      return;
    }
    url.searchParams.set(CHAVE, String(vez + 1));
    var ir = function () { location.replace(url); };
    if (vez === 0) ir();
    else largarCopia().then(ir);
  }

  addEventListener(
    'error',
    function (e) {
      var el = e.target;
      if (!el || el === window) return;
      var entrada = (el.tagName === 'SCRIPT' && el.src) || (el.tagName === 'LINK' && el.rel === 'stylesheet' && el.href);
      if (entrada && entrada.indexOf('/assets/') >= 0) reabrir();
    },
    true, // o erro de um arquivo não sobe até a janela: só a captura o vê
  );
})();

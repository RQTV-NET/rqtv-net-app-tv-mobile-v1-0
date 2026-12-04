// rqtv.net - patch remoto oficial versão 1.2 (Relógio TK90X + Margem Emissora)

// ==========================================
// RELÓGIO TK90X - AGENDA DE LIVES (SMART TV & CELULAR)
// ==========================================
(function() {
  try {
    var PROTO = ['https:', ''].join('/') + '/';
    var URL_AG = PROTO + ['raw', 'githubusercontent', 'com'].join('.') + '/RQTV-NET/rqtv-net-app-tv-mobile-v1-0/main/channels.json?ag=' + Date.now();
    var mapaAgenda = {};
    var jaDisparou = {};

    fetch(URL_AG).then(function(r) { return r.json(); }).then(function(lista) {
      (lista || []).forEach(function(c) {
        var num = String(c.numero !== undefined ? c.numero : '00').padStart(2, '0');
        if (Array.isArray(c.agenda) && c.agenda.length) mapaAgenda[num] = c.agenda;
      });
    }).catch(function() {});

    setInterval(function() {
      var root = document.getElementById('rqtv-app-root');
      var cortina = document.getElementById('cortina-preta');
      var iframe = document.getElementById('rqtv-player-tv');
      var osd = document.getElementById('osd-topo');
      if (!root || !iframe || !osd || !cortina || !cortina.classList.contains('recolhida')) return;

      var numAtual = String(osd.innerText || '').trim().padStart(2, '0');
      var listaAg = mapaAgenda[numAtual];
      if (!listaAg || !listaAg.length) return;

      var agoraSeg = Math.floor(Date.now() / 1000);
      listaAg.forEach(function(item) {
        var ts = Number(item[0]);
        var vid = String(item[1] || '');
        var tsEntrada = ts + 90; // +90s de margem para a emissora abrir o sinal ao vivo
        var chave = numAtual + '_' + vid + '_' + ts;
        if (vid && ts && agoraSeg >= tsEntrada && !jaDisparou[chave]) {
          jaDisparou[chave] = true;
          var hostYt = ['www', 'youtube', 'com'].join('.');
          var orig = encodeURIComponent(window.location.origin || (PROTO + ['rqtv', 'net'].join('.')));
          iframe.src = PROTO + hostYt + '/embed/' + vid + '?enablejsapi=1&origin=' + orig + '&autoplay=1&mute=0&controls=0&rel=0&modestbranding=1&cc_load_policy=0';
        }
      });
    }, 3000);
  } catch(e) {}
})();

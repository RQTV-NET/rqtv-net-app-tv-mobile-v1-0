(function() {
  var PROTO = ['https:', ''].join('/') + '/';
  var HOST_RAW = ['raw', 'githubusercontent', 'com'].join('.');
  var CAMINHO_JSON = '/RQTV-NET/rqtv-net-app-tv-mobile-v1-0/main/channels.json?ag=';
  var mapaAgenda = {};
  var tentativasAgenda = {};

  function carregarAgenda(cb) {
    fetch(PROTO + HOST_RAW + CAMINHO_JSON + Date.now())
      .then(function(r) { return r.json(); })
      .then(function(lista) {
        (lista || []).forEach(function(c) {
          var num = String(c.numero !== undefined ? c.numero : '00').padStart(2, '0');
          if (Array.isArray(c.agenda) && c.agenda.length) mapaAgenda[num] = c.agenda;
        });
        if (cb) cb(lista || []);
      })
      .catch(function() {});
  }

  carregarAgenda();

  setInterval(function() {
    var root = document.getElementById('rqtv-app-root');
    var cortina = document.getElementById('cortina-preta');
    var iframe = document.getElementById('rqtv-player-tv');
    var osd = document.getElementById('osd-topo');
    if (!root || !iframe || !osd || !cortina || !cortina.classList.contains('recolhida')) return;

    var numAtual = String(osd.innerText || '').replace(/\D/g, '').padStart(2, '0');
    var listaAg = mapaAgenda[numAtual];
    if (!listaAg || !listaAg.length) return;

    var agoraSeg = Math.floor(Date.now() / 1000);
    listaAg.forEach(function(item) {
      var ts = Number(item[0]);
      var vidAgendado = String(item[1] || '');
      var tsEntrada = ts + 120;
      var chave = numAtual + '_' + vidAgendado + '_' + ts;
      var infoTent = tentativasAgenda[chave] || { count: 0, ultimoMs: 0 };

      if (vidAgendado && ts && agoraSeg >= tsEntrada && infoTent.count < 4 && (Date.now() - infoTent.ultimoMs) > 60000) {
        infoTent.count++;
        infoTent.ultimoMs = Date.now();
        tentativasAgenda[chave] = infoTent;

        carregarAgenda(function(listaFresca) {
          var canalFresco = listaFresca.find(function(c) {
            return String(c.numero !== undefined ? c.numero : '00').padStart(2, '0') === numAtual;
          });
          var vidFinal = (canalFresco && Array.isArray(canalFresco.videoIds) && canalFresco.videoIds[0]) ? canalFresco.videoIds[0] : vidAgendado;
          if (iframe.src && iframe.src.indexOf(vidFinal) !== -1) {
            infoTent.count = 99;
            return;
          }
          var hostYt = ['www', 'youtube', 'com'].join('.');
          var orig = encodeURIComponent(window.location.origin || (PROTO + ['rqtv', 'net'].join('.')));
          iframe.src = PROTO + hostYt + '/embed/' + vidFinal + '?enablejsapi=1&origin=' + orig + '&autoplay=1&mute=0&controls=0&rel=0&modestbranding=1&cc_load_policy=0';
        });
      }
    });
  }, 5000);
})();

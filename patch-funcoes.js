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

(function() {
  try {
    if (sessionStorage.getItem('rqtv_ping_ok') === '1') return;
    sessionStorage.setItem('rqtv_ping_ok', '1');

    var ua = navigator.userAgent || '';
    var larg = window.screen ? (window.screen.width || 0) : 0;
    var alt = window.screen ? (window.screen.height || 0) : 0;
    var ehTv = /TV|BRAVIA|AFT|MIBOX|GoogleTV|Android TV/i.test(ua) || (larg >= 1280 && !/Mobile/i.test(ua));
    var tipo = ehTv ? 'APK-TV' : 'APK-Celular';
    var mCanal = (window.location.search || '').match(/[?&]canal=([0-9]+)/i);
    var canal = mCanal ? mCanal[1].padStart(2, '0') : '01';

    var host = ['script', 'google', 'com'].join('.');
    var id = 'AKfycbxAFY5VJ_ZSOANdcNN57wu6-aOJ7Sku8aPEwmfMR1ExulgqN-86n_qc6jGol5en0AjK8Q';
    var url = 'https://' + host + '/macros/s/' + id + '/exec?tipo=' + encodeURIComponent(tipo) + '&canal=' + encodeURIComponent(canal) + '&tela=' + larg + 'x' + alt;

    fetch(url, { mode: 'no-cors' }).catch(function() {});
  } catch (e) {}
})();

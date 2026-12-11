(function () {
  var doc = document.documentElement;
  // Адрес с ?vse показывает всё сразу и без движения (для снимков страницы)
  var vse = location.search.indexOf('vse') > -1;
  var tiho = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dvizhenie = !vse && !tiho && ('IntersectionObserver' in window);

  // Ролики: по нажатию на обложку ставим плеер на её место. Без скрипта ссылка просто откроет файл.
  var roliki = document.querySelectorAll('a[data-rolik]');
  for (var i = 0; i < roliki.length; i++) {
    roliki[i].addEventListener('click', function (e) {
      e.preventDefault();
      var a = this;
      var v = document.createElement('video');
      v.src = a.href;
      v.poster = a.querySelector('img').src;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute('aria-label', a.querySelector('img').alt);
      // запустили один ролик: остальные ставим на паузу
      v.addEventListener('play', function () {
        var vse = document.querySelectorAll('.vframe video');
        for (var j = 0; j < vse.length; j++) { if (vse[j] !== v) vse[j].pause(); }
      });
      a.parentNode.replaceChild(v, a);
    });
  }

  if (!dvizhenie) return;
  doc.classList.add('js');

  // Сцена первого экрана: заявка выезжает, потом сайты сменяют друг друга вместе с заявками
  var scena = document.getElementById('scena');
  if (scena) {
    requestAnimationFrame(function () { scena.classList.add('vidno'); });
    var kadry = scena.querySelectorAll('.sc');
    var adresa = scena.querySelectorAll('.u');
    var zayavki = scena.querySelectorAll('.nt');
    var nomer = 0;
    var naEkrane = true;
    // второй снимок грузим только после загрузки страницы, чтобы не мешать первому экрану
    window.addEventListener('load', function () {
      for (var k = 0; k < kadry.length; k++) {
        var src = kadry[k].getAttribute('data-src');
        if (src) kadry[k].src = src;
      }
    });
    new IntersectionObserver(function (z) { naEkrane = z[0].isIntersecting; }).observe(scena);
    setInterval(function () {
      if (!naEkrane || document.hidden) return;
      var sled = (nomer + 1) % kadry.length;
      if (!kadry[sled].complete || !kadry[sled].naturalWidth) return;
      [kadry, adresa, zayavki].forEach(function (spisok) {
        spisok[nomer].classList.remove('on');
        spisok[sled].classList.add('on');
      });
      nomer = sled;
    }, 5000);
  }

  // Переписка с помощником запускается, когда блок попал на экран
  var chat = document.getElementById('chat');
  if (chat) {
    var ioChat = new IntersectionObserver(function (z) {
      if (z[0].isIntersecting) { chat.classList.add('play'); ioChat.disconnect(); }
    }, { threshold: 0.35 });
    ioChat.observe(chat);
  }

  // Появление блоков при прокрутке
  var bloki = document.querySelectorAll('.rv');
  var otkliknulsya = false;
  var io = new IntersectionObserver(function (zapisi) {
    otkliknulsya = true;
    for (var n = 0; n < zapisi.length; n++) {
      if (zapisi[n].isIntersecting) { zapisi[n].target.classList.add('in'); io.unobserve(zapisi[n].target); }
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (var b = 0; b < bloki.length; b++) io.observe(bloki[b]);
  // Страховка: если браузер за две секунды так и не сообщил, какие блоки видны, показываем всё сразу
  setTimeout(function () {
    if (!otkliknulsya) {
      doc.classList.remove('js');
      if (chat) chat.classList.add('play');
    }
  }, 2000);
})();

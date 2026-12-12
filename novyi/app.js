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
        var vseRoliki = document.querySelectorAll('.vframe video');
        for (var j = 0; j < vseRoliki.length; j++) { if (vseRoliki[j] !== v) vseRoliki[j].pause(); }
      });
      a.parentNode.replaceChild(v, a);
    });
  }

  // Страница «Работы»: переключатель разделов. Без скрипта все разделы видны подряд, а ссылки ведут к ним.
  var filtr = document.querySelector('.filtr');
  if (filtr && !vse) {
    var knopki = filtr.querySelectorAll('a');
    var paneli = document.querySelectorAll('.panel');
    doc.classList.add('js-tabs');
    var pokazat = function (id, prokrutit) {
      var est = false;
      for (var p = 0; p < paneli.length; p++) {
        var vkl = paneli[p].id === id;
        paneli[p].classList.toggle('on', vkl);
        if (vkl) est = true;
      }
      if (!est) return false;
      for (var k = 0; k < knopki.length; k++) {
        var vybrana = knopki[k].getAttribute('href') === '#' + id;
        knopki[k].setAttribute('aria-selected', vybrana ? 'true' : 'false');
        // на телефоне ряд кнопок листается вбок: выбранную сдвигаем в поле зрения
        if (vybrana && filtr.scrollWidth > filtr.clientWidth) {
          var fr = filtr.getBoundingClientRect(), kr = knopki[k].getBoundingClientRect();
          if (kr.left < fr.left || kr.right > fr.right - 32) filtr.scrollLeft += kr.left - fr.left - 16;
        }
      }
      if (prokrutit) filtr.scrollIntoView({ block: 'start' });
      return true;
    };
    // по адресу вида raboty/#k-dorama открываем раздел, где лежит эта работа, и листаем к ней
    var izAdresa = function () {
      var hesh = decodeURIComponent(location.hash.slice(1));
      if (!hesh) return pokazat(paneli[0].id, false);
      if (pokazat(hesh, false)) return true;
      var rabota = document.getElementById(hesh);
      var panel = rabota && rabota.closest('.panel');
      if (!panel) return pokazat(paneli[0].id, false);
      pokazat(panel.id, false);
      // в строке, которая листается вбок, сдвигаем её, а не всю страницу
      var stroka = rabota.closest('.cards');
      if (stroka && stroka.scrollWidth > stroka.clientWidth) stroka.scrollLeft = rabota.offsetLeft - stroka.offsetLeft - 16;
      rabota.scrollIntoView({ block: 'start' });
      return true;
    };
    for (var k = 0; k < knopki.length; k++) {
      knopki[k].addEventListener('click', function (e) {
        e.preventDefault();
        var id = this.getAttribute('href').slice(1);
        pokazat(id, false);
        history.replaceState(null, '', '#' + id);
      });
    }
    window.addEventListener('hashchange', izAdresa);
    izAdresa();
  }

  // Крупный просмотр снимков: кнопка в углу картинки и нажатие на саму картинку
  var ramki = document.querySelectorAll('.cards .frame');
  if (ramki.length && window.HTMLDialogElement) {
    var okno = document.createElement('dialog');
    okno.className = 'lb';
    okno.setAttribute('aria-label', 'Снимок крупно');
    okno.innerHTML = '<button class="lb-x" type="button" aria-label="Закрыть"><svg class="i" aria-hidden="true"><use href="#i-x"/></svg></button><img alt="">';
    document.body.appendChild(okno);
    var bolshaya = okno.querySelector('img');
    // из srcset берём самый крупный вариант
    var krupnyj = function (img) {
      var luchshij = img.currentSrc || img.src, shir = 0;
      (img.getAttribute('srcset') || '').split(',').forEach(function (chast) {
        var p = chast.trim().split(/\s+/);
        var w = parseInt(p[1], 10) || 0;
        if (p[0] && w > shir) { shir = w; luchshij = p[0]; }
      });
      return luchshij;
    };
    var otkryt = function (img) {
      bolshaya.src = krupnyj(img);
      bolshaya.alt = img.alt;
      okno.showModal();
    };
    var vidimaya = function (ramka) {
      var kartinki = ramka.querySelectorAll('img');
      for (var n = 0; n < kartinki.length; n++) { if (kartinki[n].offsetParent !== null) return kartinki[n]; }
      return kartinki[0];
    };
    for (var r = 0; r < ramki.length; r++) {
      (function (ramka) {
        var knopka = document.createElement('button');
        knopka.type = 'button';
        knopka.className = 'zoom';
        knopka.setAttribute('aria-label', 'Открыть снимок крупно');
        knopka.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-max"/></svg>';
        knopka.addEventListener('click', function () { otkryt(vidimaya(ramka)); });
        ramka.appendChild(knopka);
        ramka.addEventListener('click', function (e) { if (e.target.tagName === 'IMG') otkryt(e.target); });
      })(ramki[r]);
    }
    // закрыть: крестик, нажатие на картинку или мимо неё; Esc браузер закрывает сам
    okno.addEventListener('click', function () { okno.close(); });
    okno.addEventListener('close', function () { bolshaya.removeAttribute('src'); });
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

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
      // работы, которых на странице больше нет (старые ссылки #k-...), ведут в раздел примеров
      if (!panel) return pokazat(/^k-/.test(hesh) ? 'koncepty' : paneli[0].id, false);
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

  // 3D-ролик: файл грузится, только когда до него долистали; играет без звука по кругу, ушли с экрана, встаёт на паузу
  var krug = document.querySelector('a[data-krug]');
  if (krug) {
    var ramka3d = krug.parentNode, oblozhka = krug.querySelector('img'), r3d = null, samPauza = false;
    var svyaz = navigator.connection || {};
    var knopka3d = function (klass) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = klass;
      ramka3d.appendChild(b);
      return b;
    };
    var znachok = function (b, id, slovo, podpis) {
      b.innerHTML = '<svg class="i" aria-hidden="true"><use href="#' + id + '"/></svg>' + slovo;
      b.setAttribute('aria-label', podpis);
    };
    var igrat = function () {
      var p = r3d.play();
      // браузер не дал запустить сам (экономия заряда): остаётся обложка и кнопка
      if (p && p.catch) p.catch(function () {});
    };
    var zapustit3d = function () {
      if (r3d) return;
      r3d = document.createElement('video');
      r3d.muted = r3d.defaultMuted = r3d.loop = r3d.playsInline = true;
      r3d.setAttribute('muted', '');
      r3d.setAttribute('playsinline', '');
      r3d.setAttribute('aria-label', oblozhka.alt);
      r3d.poster = oblozhka.currentSrc || oblozhka.src;
      r3d.src = krug.href;
      ramka3d.replaceChild(r3d, krug);
      var pauza = knopka3d('kn3d kn-p'), zvuk = knopka3d('kn3d kn-z');
      var obnovit = function () {
        znachok(pauza, r3d.paused ? 'i-play' : 'i-pause', '', r3d.paused ? 'Запустить ролик' : 'Остановить ролик');
        znachok(zvuk, r3d.muted ? 'i-tiho' : 'i-zvuk', r3d.muted ? 'Включить звук' : 'Выключить звук', r3d.muted ? 'Включить звук' : 'Выключить звук');
      };
      var pereklyuchit = function () { samPauza = !r3d.paused; if (r3d.paused) igrat(); else r3d.pause(); };
      pauza.addEventListener('click', pereklyuchit);
      r3d.addEventListener('click', pereklyuchit);
      zvuk.addEventListener('click', function () {
        r3d.muted = !r3d.muted;
        if (r3d.muted) return;
        // включили звук здесь: остальные ролики молчат
        var drugie = document.querySelectorAll('.reels video');
        for (var d = 0; d < drugie.length; d++) drugie[d].pause();
        samPauza = false;
        igrat();
      });
      ['play', 'pause', 'volumechange'].forEach(function (t) { r3d.addEventListener(t, obnovit); });
      obnovit();
      igrat();
    };
    krug.addEventListener('click', function (e) { e.preventDefault(); zapustit3d(); });
    if (!vse && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (z) {
        var vidno3d = z[z.length - 1].isIntersecting;
        if (r3d) {
          if (!vidno3d) r3d.pause();
          else if (!samPauza && !tiho) igrat();
        } else if (vidno3d && !tiho && !svyaz.saveData) zapustit3d();
      }, { threshold: 0.4 }).observe(ramka3d);
    }
  }

  // «Сайты» на главной: нажали своё дело, лента подъезжает к нужной работе; листают ленту, отмечается своё дело
  var lenta = document.getElementById('lenta');
  if (lenta) {
    var plitki = document.querySelectorAll('.nishi a');
    var karty = lenta.querySelectorAll('.rab[id]');
    var lenty = document.querySelectorAll('.lenta');
    var vbok = function (l) { return l.scrollWidth > l.clientWidth + 1; };
    var otmetit = function (nisha) {
      for (var n = 0; n < plitki.length; n++) {
        if (plitki[n].getAttribute('data-nisha') === nisha) plitki[n].setAttribute('aria-current', 'true');
        else plitki[n].removeAttribute('aria-current');
      }
    };
    var zagruzit = function (l) {
      var im = l.querySelectorAll('img[loading="lazy"]');
      for (var n = 0; n < im.length; n++) im[n].loading = 'eager';
    };
    var kRabote = function (id, plavno) {
      var karta = document.getElementById(id);
      var l = karta && karta.closest('.lenta');
      if (!l) return false;
      zagruzit(l);
      if (vbok(l)) {
        var otstup = parseFloat(getComputedStyle(l).paddingLeft) || 0;
        l.scrollLeft += karta.getBoundingClientRect().left - l.getBoundingClientRect().left - otstup;
      }
      (vbok(l) ? l : karta).scrollIntoView({ block: 'start', behavior: plavno && !tiho ? 'smooth' : 'auto' });
      otmetit(karta.getAttribute('data-nisha'));
      return true;
    };
    // адрес запоминает работу: вернулись с примера кнопкой «Назад», лента стоит там же
    var zapomnit = function (id) { try { history.replaceState(null, '', '#' + id); } catch (e) {} };
    for (var pl = 0; pl < plitki.length; pl++) {
      plitki[pl].addEventListener('click', function (e) {
        e.preventDefault();
        var id = this.getAttribute('href').slice(1);
        zapomnit(id);
        kRabote(id, true);
      });
    }
    for (var le = 0; le < lenty.length; le++) {
      lenty[le].addEventListener('click', function (e) {
        var ssylka = e.target.closest && e.target.closest('a');
        var karta = ssylka && ssylka.closest('.rab[id]');
        if (karta) zapomnit(karta.id);
      });
    }
    var zhdu = 0;
    lenta.addEventListener('scroll', function () {
      clearTimeout(zhdu);
      zhdu = setTimeout(function () {
        if (!vbok(lenta)) return;
        var kraj = lenta.getBoundingClientRect().left, blizhe = null, min = 1e9;
        for (var n = 0; n < karty.length; n++) {
          var d = Math.abs(karty[n].getBoundingClientRect().left - kraj - 16);
          if (d < min) { min = d; blizhe = karty[n]; }
        }
        if (blizhe) otmetit(blizhe.getAttribute('data-nisha'));
      }, 120);
    }, { passive: true });
    // кадры ленты догружаем, когда раздел близко: иначе при касании плитки видна пустая рамка
    if ('IntersectionObserver' in window) {
      var ioLenta = new IntersectionObserver(function (z) {
        for (var n = 0; n < z.length; n++) {
          if (z[n].isIntersecting) { zagruzit(z[n].target.closest('.sec').querySelector('.lenta')); ioLenta.unobserve(z[n].target); }
        }
      }, { rootMargin: '600px 0px' });
      ioLenta.observe(document.querySelector('.nishi'));
      for (var lk = 0; lk < lenty.length; lk++) { if (lenty[lk] !== lenta) ioLenta.observe(lenty[lk]); }
    }
    if (/^#r-/.test(location.hash)) window.addEventListener('load', function () { kRabote(location.hash.slice(1), false); });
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
      if (z[0].isIntersecting) { chat.classList.add('idet'); ioChat.disconnect(); }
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
      if (chat) chat.classList.add('idet');
    }
  }, 2000);
})();

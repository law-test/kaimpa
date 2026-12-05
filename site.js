(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('gnb');
  if (btn && nav) {
    var header = document.querySelector('.site-header');
    var set = function (open) {
      // 펼친 메뉴가 화면 아래로 넘치지 않게, 머리글 아래 남은 높이만큼만 쓰고 그 안에서 스크롤한다.
      if (open) nav.style.maxHeight = Math.max(160, window.innerHeight - header.getBoundingClientRect().bottom) + 'px';
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    var refit = function () { if (nav.classList.contains('open')) set(true); else nav.style.maxHeight = ''; };
    window.addEventListener('resize', refit);
    window.addEventListener('scroll', refit, { passive: true });
    btn.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); }
    });
  }

  // 한 쪽짜리였던 예전 주소(#program 등)로 들어오면 새 화면으로 옮긴다.
  var moved = {
    '#about': 'about.html', '#greeting': 'about.html#greeting', '#people': 'about.html#people',
    '#contact': 'about.html#location', '#program': 'program.html', '#research': 'types.html', '#news': 'news.html'
  };
  if (/(\/|index\.html)$/.test(location.pathname) && moved[location.hash]) location.replace(moved[location.hash]);

  // 뉴스 영상: 누르면 그 자리에서 재생한다. 스크립트가 꺼져 있으면 방송사 영상 주소로 이동한다.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.yt[data-yt]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var f = document.createElement('iframe');
    f.className = 'yt-frame';
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.getAttribute('data-yt')) + '?autoplay=1&rel=0&playsinline=1';
    f.title = (a.getAttribute('aria-label') || '뉴스 영상').replace(/^영상 재생: /, '');
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    var fig = a.closest('.clip');
    if (fig) fig.classList.add('playing');
    a.parentNode.replaceChild(f, a);
    f.focus();
  });
  var print = document.querySelector('.js-print');
  if (print) {
    print.hidden = false;
    print.addEventListener('click', function () { window.print(); });
  }
})();

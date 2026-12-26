(function () {
  'use strict';
  var list = document.querySelector('[data-checklist]');
  if (list) {
    var inputs = Array.from(list.querySelectorAll('input[type="checkbox"]'));
    var count = list.querySelector('output');
    var progress = list.querySelector('progress');
    function refresh() {
      var n = inputs.filter(function (x) { return x.checked; }).length;
      count.textContent = n + ' / ' + inputs.length + '개 확인';
      progress.value = n;
    }
    var toolbar = list.querySelector('[data-progress]');
    toolbar.hidden = false;
    list.addEventListener('change', refresh);
    window.addEventListener('pageshow', refresh);
    refresh();
  }
  // Local events only. No storage, user information or remote tracker.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var action = a.href === 'https://naver.me/IIDX0bgp' ? 'course_apply_click'
      : a.protocol === 'tel:' ? 'office_call_click'
      : a.protocol === 'mailto:' ? 'office_email_click' : '';
    if (!action) return;
    var layer = window.dataLayer = window.dataLayer || [];
    if (typeof layer.push === 'function') {
      layer.push({event: action, page_path: location.pathname, link_position: a.getAttribute('data-position') || 'contact'});
    }
  });
})();

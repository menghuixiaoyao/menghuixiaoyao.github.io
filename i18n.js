// v1505 英文端 i18n 层（Ye 定：同服务器、剑与魔法风翻译）
// 语言：localStorage mhxy_lang 优先，否则按浏览器语言（zh→中文，其余→英文）
(function () {
  var lang = 'zh';
  try {
    var _nl = (navigator.language || 'zh').toLowerCase();
    lang = localStorage.getItem('mhxy_lang') || (_nl.indexOf('zh') === 0 ? 'zh' : (_nl.indexOf('ja') === 0 ? 'ja' : (_nl.indexOf('ko') === 0 ? 'ko' : (_nl.indexOf('es') === 0 ? 'es' : 'en'))));
  } catch (e) {}
  var dict = (window.I18N_DICTS && window.I18N_DICTS[lang]) || window.I18N_DICT || {};
  var keys = Object.keys(dict).sort(function (a, b) { return b.length - a.length; });
  function tr(text) {
    if (lang === 'zh' || !text || !/[\u4e00-\u9fff]/.test(text)) return text;
    var out = text;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (out.indexOf(k) >= 0) out = out.split(k).join(dict[k]);
    }
    return out;
  }
  function skipNode(node) {
    var el = node.parentElement;
    while (el) {
      var tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') return true;
      if (el.hasAttribute && el.hasAttribute('data-noi18n')) return true;
      var cls = (el.className && typeof el.className === 'string') ? el.className : '';
      if (cls.indexOf('chat') >= 0 || cls.indexOf('wmsg') >= 0) return true;
      el = el.parentElement;
    }
    return false;
  }
  function apply(root) {
    if (lang === 'zh' || !root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!/[\u4e00-\u9fff]/.test(n.nodeValue)) continue;
      if (skipNode(n)) continue;
      var t = tr(n.nodeValue);
      if (t !== n.nodeValue) n.nodeValue = t;
    }
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title]') : [];
    for (var j = 0; j < els.length; j++) {
      if (els[j].placeholder) els[j].placeholder = tr(els[j].placeholder);
      if (els[j].title) els[j].title = tr(els[j].title);
    }
  }
  var timer = null;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; apply(document.body); }, 60);
  }
  window.I18N = {
    lang: lang,
    t: tr,
    apply: apply,
    setLang: function (l) { try { localStorage.setItem('mhxy_lang', l); } catch (e) {} location.reload(); }
  };
  window.langBtnsHtml = function () {
    var opts = [['zh', '中文'], ['en', 'English'], ['ja', '日本語・修仙'], ['jaw', '日本語・剣と魔法'], ['ko', '한국어・수선'], ['kow', '한국어・검과 마법'], ['es', 'Español']];
    var h = '<div data-noi18n style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">';
    for (var i = 0; i < opts.length; i++) {
      var cur = opts[i][0] === lang;
      h += '<button onclick="window.I18N&&I18N.setLang(\'' + opts[i][0] + '\')" style="padding:6px 10px;border:1px solid ' + (cur ? '#e8c468' : '#555') + ';border-radius:999px;background:' + (cur ? '#e8c468' : '#222') + ';color:' + (cur ? '#1a1a2e' : '#fff') + ';font-size:13px;cursor:pointer' + (cur ? ';font-weight:bold' : '') + '">' + opts[i][1] + '</button>';
    }
    return h + '</div>';
  };
  window.langSelHtml = function () {
    var opts = [['zh', '中文'], ['en', 'English'], ['ja', '日本語・修仙'], ['jaw', '日本語・剣と魔法'], ['ko', '한국어・수선'], ['kow', '한국어・검과 마법'], ['es', 'Español']];
    var h = '<select class="langSel" data-noi18n onchange="window.I18N&&I18N.setLang(this.value)" style="padding:4px 6px;border:1px solid #555;border-radius:6px;background:#222;color:#fff;font-size:13px">';
    for (var i = 0; i < opts.length; i++) {
      h += '<option value="' + opts[i][0] + '"' + (opts[i][0] === lang ? ' selected' : '') + '>' + opts[i][1] + '</option>';
    }
    return h + '</select>';
  };
  document.addEventListener('DOMContentLoaded', function () {
    var slot = document.getElementById('langSelMain');
    if (slot) slot.innerHTML = window.langSelHtml();
    if (lang === 'zh') return;
    apply(document.body);
    try {
      var obs = new MutationObserver(schedule);
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  });
})();

/* V568 — إشعار استرجاع عدّات من التخزين الاحتياطي (IndexedDB) بعد ما localStorage يضيع.
   بيقرا العدد اللي الكور سجّله في window.__Q_RESTORED__ وقت الاسترجاع، ومش بيعرض حاجة لو صفر. */
(function () {
  function show() {
    var n = Number(window.__Q_RESTORED__ || 0);
    if (!n || document.getElementById('qr-bar-v568')) return;
    var d = document.createElement('div');
    d.id = 'qr-bar-v568';
    d.setAttribute('role', 'status');
    d.innerHTML = '<b>♻️ رجّعنا ' + n + (n === 1 ? ' عدّة محفوظة' : ' عدّات محفوظة') + ' على الجهاز</b>'
      + '<span>لقيناها في التخزين الاحتياطي بعد ما التخزين المحلي فضى — لسه مستنية المزامنة.</span>'
      + '<button type="button" id="qr-close-v568">تمام</button>';
    document.body.appendChild(d);
    d.querySelector('#qr-close-v568').addEventListener('click', function () { d.remove(); });
  }
  var tries = 0;
  var t = setInterval(function () {
    tries++;
    if (window.__Q_RESTORED__ > 0) { clearInterval(t); show(); }
    else if (tries > 30) clearInterval(t);
  }, 500);
})();

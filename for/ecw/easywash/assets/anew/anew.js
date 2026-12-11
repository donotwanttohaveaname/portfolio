/* A-new version: the plate demo on the first screen. Type a plate, press Drive in, and the five lines light up in order. */
(function () {
  var bay = document.getElementById('bay'), input = document.getElementById('plate');
  if (!bay || !input) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
  var timers = [];
  function clean(v) { return (v || '').toUpperCase().replace(/[^A-Z0-9 -]/g, '').slice(0, 8); }
  function setPlate(v) {
    var p = clean(v) || 'ABC-123', els = bay.querySelectorAll('[data-plate]');
    for (var i = 0; i < els.length; i++) els[i].textContent = p;
  }
  function drive() {
    var lines = bay.querySelectorAll('.log li');
    timers.forEach(clearTimeout); timers = [];
    Array.prototype.forEach.call(lines, function (l) { l.classList.remove('on'); });
    Array.prototype.forEach.call(lines, function (l, i) {
      timers.push(setTimeout(function () { l.classList.add('on'); }, still ? 0 : 350 + i * 650));
    });
  }
  input.addEventListener('input', function () { input.value = clean(input.value); setPlate(input.value); });
  bay.addEventListener('submit', function (e) { e.preventDefault(); setPlate(input.value); drive(); });
  setTimeout(drive, 500);
})();

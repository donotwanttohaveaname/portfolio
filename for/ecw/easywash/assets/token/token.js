/* EasyWash for business, home page, Token version: the last step of the call form.
   ew.js runs the first three steps; picking a time here shows what was picked. */
(function () {
  'use strict';
  var form = document.getElementById('form');
  if (!form) return;
  var done = form.querySelector('.fdone'), when = document.getElementById('f-when');
  if (!done || !when) return;
  Array.prototype.forEach.call(form.querySelectorAll('.cal button'), function (b) {
    b.addEventListener('click', function () {
      when.textContent = 'Thank you. See you on ' + b.parentNode.dataset.day + ' at ' + b.textContent + '.';
      Array.prototype.forEach.call(form.querySelectorAll('.fstep'), function (f) { f.hidden = f !== done; });
      Array.prototype.forEach.call(form.querySelectorAll('.prog i'), function (i) { i.classList.add('on'); });
      done.focus({ preventScroll: true });
    });
  });
})();

/* language picker: the other languages are not built, so it says so */
(function(){
  var bs = document.querySelectorAll("[data-lang]");
  for (var i = 0; i < bs.length; i++) bs[i].addEventListener("click", function(){
    var m = this.parentNode.querySelector(".lang-m");
    if (m) { m.textContent = "This page would be in " + this.dataset.lang + ". That version is not built yet."; m.hidden = false; }
  });
  document.addEventListener("click", function(e){
    var open = document.querySelectorAll("details.lang[open],details.sub[open]");
    for (var k = 0; k < open.length; k++) if (!open[k].contains(e.target)) open[k].open = false;
  });
})();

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

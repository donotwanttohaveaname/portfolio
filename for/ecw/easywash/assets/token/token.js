/* EasyWash for business, home page, Token version only: a soft light follows the pointer across the tiles.
   Everything else on the page runs from the shared script. */
(function(){
  if(!window.matchMedia || !matchMedia('(hover:hover)').matches) return;
  var els = document.querySelectorAll('.tile,.step .pic');
  for(var i = 0; i < els.length; i++){
    els[i].addEventListener('pointermove', function(e){
      var r = this.getBoundingClientRect();
      this.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      this.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, {passive:true});
  }
})();

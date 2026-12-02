/* Sur songbook embed. Paste on any web page where you want the songbook to appear:
     <script src="https://YOUR-SITE/sdmusic/embed.js" data-height="760"></script>
   Options (all optional):
     data-song="resham-firiri"   open one song (the id from the song's address, #song-<id>)
     data-view="learn"           open the Learn page instead of the song list
     data-height="760"           height in pixels (default 760)
     data-title="..."            accessible title for the frame */
(function () {
  var me = document.currentScript;
  if (!me || !me.src) return;
  var u = new URL('index.html', me.src);
  u.searchParams.set('embed', '1');
  var song = me.getAttribute('data-song'), view = me.getAttribute('data-view');
  if (song) u.hash = 'song-' + song.replace(/[^A-Za-z0-9_\-.:~@+]/g, '');
  else if (view === 'learn' || view === 'add' || view === 'library') u.hash = view;
  var h = parseInt(me.getAttribute('data-height'), 10) || 760;
  var f = document.createElement('iframe');
  f.src = u.href;
  f.title = me.getAttribute('data-title') || 'Sur songbook: lyrics and chords';
  f.loading = 'lazy';
  f.allow = 'fullscreen; screen-wake-lock; clipboard-write';
  f.allowFullscreen = true;
  f.style.cssText = 'display:block;width:100%;max-width:100%;height:' + h + 'px;border:1px solid rgba(127,127,127,.25);border-radius:12px;background:transparent';
  me.parentNode.insertBefore(f, me.nextSibling);
})();

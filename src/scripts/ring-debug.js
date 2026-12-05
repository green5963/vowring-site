/* PREVIEW ONLY: branch feat/eng-ringdebug-1205, never merged into main (P0-27, R-012).
   With ?ringdebug in the address, a small reading at the bottom of the screen says how the home ring runs on this
   device: the average time between frames on the first screen (with the ring, and without it), the same while scrolling, and where the ring's own
   stepping down has arrived (data-ring, data-ring-quality on <html>). It is read from a screenshot of a real phone.
   ring.js is not touched: this file only watches. It counts the page's frames with its own requestAnimationFrame
   (the ring draws in the same frames), reads two attributes, and rewrites four short lines twice a second. */
(() => {
  const root = document.documentElement;
  const LINE = 24, SLOW = 50;                   // README 15.5: the first screen must average 24ms or less; a frame over 50ms is a slow one
  const build = document.querySelector('meta[name="ringdebug-build"]')?.content || 'local';

  const box = document.createElement('pre');
  box.setAttribute('aria-hidden', 'true');
  box.dataset.ringdebug = '';
  box.style.cssText = 'position:fixed;left:0;right:0;bottom:env(safe-area-inset-bottom,0px);z-index:2147483647;margin:0;padding:6px 8px;' +
    'font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#fff;background:rgba(0,0,0,.82);white-space:pre-wrap;overflow-wrap:anywhere;' +
    'pointer-events:none;text-align:left;direction:ltr';
  document.body.append(box);

  const stat = () => ({ n: 0, sum: 0, max: 0, slow: 0 });
  const add = (s, gap) => { s.n++; s.sum += gap; if (gap > s.max) s.max = gap; if (gap > SLOW) s.slow++; };
  const say = (s) => `avg ${(s.sum / s.n).toFixed(1)}ms max ${s.max.toFixed(0)} n${s.n} ${(s.sum / 1000).toFixed(1)}s`;
  // First screen, before the first scroll: frames with the ring drawn, and frames without it (never started, or taken away).
  const first = stat(), bare = stat(), scroll = stat();

  let last = 0, lastY = scrollY, seen = 0, scrolled = scrollY > 2, shown = 0, gpu = '';
  const path = ['1'];                           // every value data-ring-quality has had, in order; the ring starts at 1
  const note = () => {
    const q = root.dataset.ringQuality;
    if (q && path[path.length - 1] !== q) path.push(q);
  };

  // The graphics chip's name, read from the ring's own canvas (asking a canvas for its context again gives the same one,
  // so nothing new is made while frames are being counted). Without a ring there is nothing to disturb: ask a spare canvas.
  const chip = () => {
    const cv = document.querySelector('canvas.ring3d');
    if (!cv && root.dataset.ring !== 'off') return '';
    const gl = (cv || document.createElement('canvas')).getContext('webgl');
    if (!gl) return 'no WebGL';
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || 'unnamed');
    if (!cv) { gl.getExtension('WEBGL_lose_context')?.loseContext(); last = 0; }   // that may have held a frame: do not count it
    return name;
  };

  const write = () => {
    const state = root.dataset.ring ?? 'not started';
    const q = root.dataset.ringQuality ?? (state === 'on' ? '1 (not reported yet)' : '-');
    const line = first.n ? `ring ${say(first)} ${first.sum / first.n <= LINE ? 'OK' : 'OVER'}(<=${LINE})` : '';
    const lines = [
      `ringdebug ${build} | data-ring ${state} | data-ring-quality ${q}`,
      first.n || bare.n
        ? `first screen: ${line}${line && bare.n ? ' | ' : ''}${bare.n ? `no ring ${say(bare)}` : ''}`
        : `first screen: ${scrolled ? 'not read, reload at the top of the page' : 'waiting for the ring'}`,
      scroll.n
        ? `scroll: avg ${(scroll.sum / scroll.n).toFixed(1)}ms max ${scroll.max.toFixed(0)} | over ${SLOW}ms: ${scroll.slow} of ${scroll.n} frames`
        : 'scroll: not scrolled yet',
      `${path.length > 1 ? `quality ${path.join(' > ')} | ` : ''}dpr ${(devicePixelRatio || 1).toFixed(2)} ${innerWidth}x${innerHeight} mem ${navigator.deviceMemory ?? '?'} cores ${navigator.hardwareConcurrency ?? '?'}${navigator.connection?.saveData ? ' save-data' : ''} | ${gpu || 'chip ?'}`,
    ];
    box.textContent = lines.join('\n');
  };

  const tick = (now) => {
    requestAnimationFrame(tick);
    const gap = last ? now - last : 0, y = scrollY;
    last = now;
    note();
    if (root.dataset.ring !== undefined) {
      if (!gpu) gpu = chip();
      if (y > 2) scrolled = true;
      // The first frame after the ring starts holds the shader's making and is not counted (ring.js does the same).
      if (gap && ++seen > 1) {
        if (!scrolled) add(root.dataset.ring === 'on' ? first : bare, gap);
        else if (y !== lastY) add(scroll, gap);
      }
    }
    lastY = y;
    if (now - shown > 500) { shown = now; write(); }
  };
  document.addEventListener('visibilitychange', () => { last = 0; });   // time spent in another tab is not a frame
  write();
  requestAnimationFrame(tick);
})();

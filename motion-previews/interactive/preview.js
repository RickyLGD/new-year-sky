(() => {
const frame = document.querySelector('#sky');
function installSceneMotion() {
  const doc = frame.contentDocument;
  const art = doc.querySelector('#frame');
  const stage = doc.querySelector('#stage');
  if (!stage || stage.querySelector('.sky-touch')) return;
  const stylesheet = doc.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('../motion-previews/interactive/motion.css?v=lanterns', location.href);
  doc.head.append(stylesheet);

  // The horizon and upper sky share the scene's ink, red and ochre printing palette.
  const scene = art.querySelector('svg');
  const svg = 'http://www.w3.org/2000/svg';
  const details = doc.createElementNS(svg, 'g');
  details.setAttribute('aria-hidden', 'true');
  details.classList.add('sky-details');
  // Place the distant ridge behind the existing rooftops.
  const ridge = doc.createElementNS(svg, 'g');
  ridge.innerHTML = '<path d="M-15 521 Q14 496 35 500 L80 467 Q86 462 91 466 L124 485 L159 462 L183 474 L211 447 Q216 442 222 447 L265 480 L301 458 L332 479 L382 455 V575 H-15Z" fill="#344c80"/><path d="M-12 543 L37 512 L62 521 L101 492 Q109 486 116 491 L153 513 L195 486 L227 502 L267 477 L310 507 L347 489 L385 510 V579 H-12Z" fill="#283f70"/><path d="M67 486l16 -12 10 4 M199 462l15 -13 9 7 M287 474l13 -10 M93 501l14 -9 9 5 M252 491l13 -9 10 6" fill="none" stroke="#79839a" stroke-width="1.1" opacity=".65"/>';
  const roofs = scene.querySelector('.fills > path.f-navy');
  if (roofs) roofs.before(ridge);
  const constellations = doc.createElementNS(svg, 'path');
  constellations.setAttribute('d','M41 233L56 246L67 236L91 259 M271 424L284 435L305 428L320 444');
  constellations.setAttribute('fill','none');
  constellations.setAttribute('stroke','#e8bc70');
  constellations.setAttribute('stroke-width','.85');
  constellations.setAttribute('stroke-dasharray','2 3');
  constellations.setAttribute('opacity','.45');
  details.append(constellations);
  const lanterns = [
    { x: 62, y: 490, scale: .75, seconds: 43, elapsed: 17 },
    { x: 241, y: 475, scale: .52, seconds: 54, elapsed: 8 },
    { x: 158, y: 498, scale: .40, seconds: 61, elapsed: 39 }
  ];
  for (const { x, y, scale, seconds, elapsed } of lanterns) {
    const anchor = doc.createElementNS(svg, 'g');
    anchor.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    const flight = doc.createElementNS(svg, 'g');
    flight.classList.add('paper-lantern');
    flight.style.setProperty('--period', seconds + 's');
    flight.style.animationDelay = -elapsed + 's';
    flight.style.setProperty('--rest', (-415 * elapsed / seconds) + 'px');
    flight.innerHTML = '<g transform="scale('+scale+')"><path d="M-12 -17 Q0 -22 12 -17 L16 -8 L10 12 L5 17 H-5 L-10 12 L-16 -8Z" fill="#ce5334" stroke="#291f22" stroke-width="2"/><path d="M-11 -15 Q0 -11 11 -15 M-8 10 Q0 14 8 10 M-5 -16 Q-9 -2 -4 10 M5 -16 Q9 -2 4 10" fill="none" stroke="#e9af61" stroke-width="1.5"/><path d="M-3 13 Q-4 8 0 4 Q5 11 3 14Z" fill="#f5d795"/><path d="M-5 17H5" stroke="#291f22" stroke-width="2"/></g>';
    anchor.append(flight);
    details.append(anchor);
  }
  const stars = [[41,233],[56,246],[67,236],[91,259],[146,291],[205,244],[237,223],[216,229],[271,424],[284,435],[305,428],[320,444],[86,378],[102,384],[173,470],[194,459]];
  for (const [i,[x,y]] of stars.entries()) {
    const star = doc.createElementNS(svg,'path');
    const r = i % 3 === 0 ? 3.3 : 1.9;
    star.setAttribute('d', 'M0 -1 L.23 -.24 L1 0 L.23 .24 L0 1 L-.23 .24 L-1 0 L-.23 -.24Z');
    star.setAttribute('transform', 'translate('+x+' '+y+') scale('+r+')');
    star.setAttribute('fill', i % 3 === 0 ? '#e8bc70' : '#efe1c5');
    details.append(star);
  }
  scene.append(details);
  const trigger = doc.createElement('button');
  trigger.type = 'button';
  trigger.className = 'sky-touch';
  trigger.setAttribute('aria-label', 'Make a shooting star');
  stage.insertBefore(trigger, art.nextSibling);
  const streak = doc.createElement('span');
  streak.className = 'shooting-star';
  streak.setAttribute('aria-hidden', 'true');
  trigger.append(streak);
  const output = doc.createElement('span');
  output.setAttribute('role', 'status');
  output.className = 'sr-only';
  stage.append(output);
  let readyAt = 0;
  trigger.addEventListener('click', event => {
    if (performance.now() < readyAt ||
        stage.querySelector('.dp.out, .sheet-wrap:not([hidden]), .card-wrap:not([hidden])')) return;
    const box = trigger.getBoundingClientRect();
    const x = event.detail ? (event.clientX - box.left) / box.width : 0.62;
    const y = event.detail ? (event.clientY - box.top) / box.height : 0.43;
    streak.style.left = Math.max(32, Math.min(67, x * 100)) + '%';
    streak.style.top = Math.max(40, Math.min(62, y * 100)) + '%';
    readyAt = performance.now() + 2600;
    streak.classList.add('visible');
    output.textContent = 'A shooting star appeared.';
    setTimeout(() => { streak.classList.remove('visible'); output.textContent = ''; }, 920);
  });
  const mainButton = stage.querySelector('#mainBtn');
  const next = doc.createElement('button');
  next.className = 'btn next-step';
  next.textContent = 'Preview my wish now';
  next.onclick = () => {
    document.querySelector('[data-view=owner]').click();
    document.querySelector('[data-after="1"]').click();
  };
  stage.append(next);
  const syncNext = () => stage.classList.toggle('friend-done', mainButton.textContent === 'Create my own sky');
  new MutationObserver(syncNext).observe(mainButton, {childList:true,subtree:true});
  syncNext();

  // Reuse the original hold, release and cancellation behavior for keyboard input.
  let heldKey = '';
  function releaseKey() {
    if (!heldKey) return;
    heldKey = '';
    mainButton.dispatchEvent(new frame.contentWindow.PointerEvent('pointerup'));
  }
  mainButton.addEventListener('keydown', event => {
    if (!['Enter', ' '].includes(event.key) || !stage.querySelector('.dp.out')) return;
    event.preventDefault();
    if (event.repeat || heldKey) return;
    heldKey = event.key;
    mainButton.dispatchEvent(new frame.contentWindow.PointerEvent('pointerdown', {cancelable:true}));
  });
  mainButton.addEventListener('keyup', event => {
    if (event.key !== heldKey) return;
    event.preventDefault();
    releaseKey();
  });
  mainButton.addEventListener('blur', releaseKey);
  frame.contentWindow.addEventListener('blur', releaseKey);
}
frame.addEventListener('load', installSceneMotion);
if (frame.contentDocument?.readyState === 'complete') installSceneMotion();
})();

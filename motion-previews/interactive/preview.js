const frame = document.querySelector('#sky');
const friend = document.querySelector('#friend');
const owner = document.querySelector('#owner');
const hint = document.querySelector('#hint');

let myTube = null;
let myName = '';

function chooseRole(isOwner) {
  friend.setAttribute('aria-pressed', String(!isOwner));
  owner.setAttribute('aria-pressed', String(isOwner));
  const stage = frame.contentDocument.querySelector('#stage');
  stage.classList.toggle('friend-done', !isOwner && myTube !== null);
  stage.classList.toggle('opening-wishes', isOwner);
  if (isOwner) {
    hint.textContent = myTube === null
      ? 'Choose a firework, then hold the red button for one second to open the wish.'
      : 'Find ' + myName + ' in the collection. Choose the tube, then hold the red button for one second.';
  } else {
    hint.textContent = myTube === null
      ? 'Tap “Leave a firework,” choose a tube, and write your wish.'
      : 'Your wish is in Zhou’s collection. Choose “Preview midnight” to read it.';
  }
  frame.contentWindow.postMessage({
    type: 'sky', view: isOwner ? 'owner' : 'friend', after: isOwner, sound: false
  }, location.origin);
  if (isOwner && myTube !== null) {
    requestAnimationFrame(() => {
      const row = stage.querySelector('#depotRow');
      const mine = row.querySelector('[data-i="' + myTube + '"]');
      if (mine) row.scrollLeft = mine.offsetLeft - row.clientWidth / 2 + mine.offsetWidth / 2;
    });
  }
}

frame.addEventListener('load', () => {
  const doc = frame.contentDocument;
  const art = doc.querySelector('#frame');
  const stage = doc.querySelector('#stage');
  const stylesheet = doc.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('motion.css', location.href);
  doc.head.append(stylesheet);

  // Keep the ink and color plates of each printed cloud in register.
  for (const layer of art.querySelectorAll('.deco')) {
    Array.from(layer.children).filter(node => node.tagName.toLowerCase() === 'g')
      .forEach((cloud, index) => cloud.classList.add('drift', 'layer-' + index));
  }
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
  next.onclick = () => chooseRole(true);
  stage.append(next);

  // Submission adds the visitor's single tube to the friend's collection synchronously.
  stage.querySelector('#fuse').addEventListener('click', () => {
    const mine = stage.querySelector('#depotRow .dp');
    if (!stage.querySelector('#sheetWrap').hidden || !mine) return;
    myTube = mine.dataset.i;
    myName = stage.querySelector('#sign').value.trim() || 'A friend';
    stage.classList.add('friend-done');
    hint.textContent = 'Your wish is in Zhou’s collection. Choose “Preview midnight” to read it.';
    next.focus({preventScroll:true});
  });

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
  friend.onclick = () => chooseRole(false);
  owner.onclick = () => chooseRole(true);
  chooseRole(false);
});
frame.src = '../../en/woodblock.html';

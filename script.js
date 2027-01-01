{
// To change a title, edit it here. To add a reel, put name.mp4 in videos and previews,
// name.jpg in covers, then add a line: [name, title, length].
const reels = {
  creative: [
    ['neuron', 'Meet the neuron', '1:26'],
    ['hair-factory', 'The hair factory', '1:34'],
    ['alcohol', 'What alcohol does', '1:00'],
    ['pimple', 'Inside a pimple', '0:54'],
    ['jaw-joint', 'Jaw joint pain', '0:56'],
    ['neck-muscle', 'The neck muscle', '0:40'],
  ],
  brands: [
    ['bioderma', 'Bioderma', '0:47'],
    ['cetaphil', 'Cetaphil', '0:37'],
    ['tinted-skincare', 'Tinted skincare', '1:09'],
  ],
  mine: [
    ['home-negotiation', 'Home negotiation', '1:31'],
    ['cardamom', 'Cardamom grades', '1:24'],
    ['rera', 'Filing a RERA complaint', '1:25'],
    ['collagen', 'Collagen and ageing', '1:43'],
    ['duct-block', 'When a duct blocks', '1:26'],
    ['addiction', 'Understanding addiction', '1:21'],
  ],
};
const labels = { creative: 'Creative edit', brands: 'Brand reel', mine: 'My edit' };
const $ = (s) => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hovers = matchMedia('(hover: hover)').matches;
const list = [];

// Reel cards
for (const [group, items] of Object.entries(reels)) {
  const rail = $(`[data-group=${group}]`);
  for (const [file, title, time] of items) {
    const index = list.push({ file, title, time, label: labels[group] }) - 1;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'reel';
    card.setAttribute('aria-label', `Play ${title}, ${time}`);
    card.innerHTML = `<span class="pic"><img src="covers/${file}.jpg" alt="" loading="lazy" width="540" height="960"><video muted loop playsinline preload="none" src="previews/${file}.mp4"></video><span>${time}</span></span><b>${title}</b>`;
    card.addEventListener('click', () => open(index));
    rail.append(card);
    if (!calm && hovers) {
      card.addEventListener('pointerenter', () => preview(card, true));
      card.addEventListener('pointerleave', () => preview(card, false));
    }
  }
}

function preview(card, on) {
  const v = card.querySelector('video');
  if (on) v.play().then(() => card.classList.add('live')).catch(() => {});
  else { v.pause(); card.classList.remove('live'); }
}

// Touch screens have no hover, so a reel previews while it is fully in view
if (!calm && !hovers) {
  const watch = new IntersectionObserver((es) => es.forEach((e) => preview(e.target, e.intersectionRatio > 0.85 && !player.open)), { threshold: [0, 0.85, 1] });
  document.querySelectorAll('.reel').forEach((c) => watch.observe(c));
}

// Full player with sound
const player = $('#player');
const video = $('#p-video');
let now = 0;
function open(i) {
  now = (i + list.length) % list.length;
  const r = list[now];
  document.querySelectorAll('.reel.live').forEach((c) => preview(c, false));
  video.poster = `covers/${r.file}.jpg`;
  video.src = `videos/${r.file}.mp4`;
  $('#p-title').textContent = r.title;
  $('#p-meta').textContent = `${r.label}, ${r.time}`;
  if (!player.open) player.showModal();
  document.documentElement.style.overflow = 'hidden';
  video.play().catch(() => {});
}
$('#p-prev').onclick = () => open(now - 1);
$('#p-next').onclick = () => open(now + 1);
$('#p-close').onclick = () => player.close();
player.addEventListener('click', (e) => { if (e.target === player || e.target.className === 'stage') player.close(); });
player.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); document.documentElement.style.overflow = ''; });

// Beams slide as you scroll, portrait leans toward the mouse
const bar = $('.bar');
const portrait = $('#portrait');
const beams = [...document.querySelectorAll('.beam')];
let mx = 0, my = 0, queued = false;
function draw() {
  queued = false;
  bar.classList.toggle('on', scrollY > 40);
  if (calm) return;
  for (const b of beams) {
    const box = b.parentElement.getBoundingClientRect();
    if (box.bottom < -200 || box.top > innerHeight + 200) continue;
    const mid = box.top + b.offsetTop - (b.closest('.hero') ? b.offsetTop : innerHeight / 2);
    b.style.transform = `translate3d(${mx * 14}px,${mid * b.dataset.speed + my * 14}px,0)`;
  }
  portrait.style.transform = `translate3d(${mx * -16}px,${Math.min(scrollY, 1100) * 0.12 + my * -8}px,0)`;
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
if (hovers) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; queue(); });
draw();
}

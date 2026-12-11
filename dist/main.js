const projects = [
  ['Кухня с барной стойкой','k',[0]],
  ['Угловая кухня с подсветкой','k',[2,3]],
  ['Кухня со встроенной посудомоечной машиной','k',[1]],
  ['Шкаф с фасадами под дерево','s',[4]],
  ['Шкаф с рифлёными фасадами','s',[5]],
  ['Шкаф с зеркальными дверями','s',[7]]
];
const gallery = document.querySelector('#gallery');
const viewer = document.querySelector('#viewer');
const requestBox = document.querySelector('#requestBox');
const next = document.querySelector('#next');
let active, slide;
function showPhoto(){
  const [name,,photos] = active;
  const large = document.querySelector('#large');
  large.src = 'img/'+photos[slide]+'.webp';
  large.alt = name+' — фото '+(slide+1);
  document.querySelector('#caption').textContent = large.alt;
  next.hidden = photos.length < 2;
}
for(const project of projects){
  const [name,category,photos] = project;
  const button = document.createElement('button');
  button.className = 'card';
  button.dataset.category = category;
  const img = document.createElement('img');
  img.src = 'img/'+photos[0]+'.webp';
  img.alt = '';
  img.loading = 'lazy';
  const frame = document.createElement('span');
  frame.className = 'project-photo interactive-surface';
  frame.append(img);
  const label = document.createElement('span');
  label.className = 'project-label';
  label.textContent = name;
  button.append(frame, label);
  gallery.append(button);
  button.onclick = ()=>{active=project;slide=0;showPhoto();viewer.showModal()};
}
next.onclick = ()=>{slide=(slide+1)%active[2].length;showPhoto()};
for(const tab of document.querySelectorAll('[data-filter]')){
  tab.onclick = ()=>{
    for(const t of document.querySelectorAll('[data-filter]')) t.setAttribute('aria-pressed',String(t===tab));
    for(const card of gallery.children) card.hidden=tab.dataset.filter!=='all' && tab.dataset.filter!==card.dataset.category;
  };
}

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.animate([{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}],
          {duration: 620, easing: 'cubic-bezier(.2,.7,.25,1)'});
        reveal.unobserve(entry.target);
      }
    }
  }, {threshold: 0.06});
  document.querySelectorAll('.card, .studioimage, .studiotext, .addresses article').forEach(item => reveal.observe(item));
}

const hoverMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
for (const surface of document.querySelectorAll('.interactive-surface')) {
  let frameId = 0;
  let targetX, targetY, x, y;
  function paint() {
    x += (targetX - x) * 0.22;
    y += (targetY - y) * 0.22;
    surface.style.setProperty('--light-x', x + 'px');
    surface.style.setProperty('--light-y', y + 'px');
    frameId = Math.abs(x - targetX) + Math.abs(y - targetY) > 0.5
      ? requestAnimationFrame(paint) : 0;
  }
  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    surface.classList.remove('lit');
  }
  surface.addEventListener('pointermove', event => {
    if (!hoverMotion.matches || event.pointerType === 'touch') return;
    const rect = surface.getBoundingClientRect();
    targetX = event.clientX - rect.left;
    targetY = event.clientY - rect.top;
    if (!surface.classList.contains('lit')) {
      x = targetX;
      y = targetY;
      surface.classList.add('lit');
    }
    if (!frameId) frameId = requestAnimationFrame(paint);
  });
  surface.addEventListener('pointerleave', stop);
  surface.addEventListener('pointercancel', stop);
  hoverMotion.addEventListener('change', stop);
}

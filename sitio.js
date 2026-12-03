const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// Menú en pantallas pequeñas
const boton = $('.menu-btn'), nav = $('#nav');
const abrir = v => { nav.classList.toggle('abierto', v); boton.setAttribute('aria-expanded', v); };
boton.addEventListener('click', () => abrir(!nav.classList.contains('abierto')));
nav.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') abrir(false); });

// Sección actual resaltada en el menú
const enlaces = $$('a', nav);
const actual = () => {
  let id = '';
  $$('main section').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) id = s.id; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) id = 'descargar';
  enlaces.forEach(a => a.setAttribute('aria-current', a.hash === '#' + id));
};

// Parallax del parque
const capas = $$('.capa');
const mover = () => { if (!calma && scrollY < innerHeight) capas.forEach(c => c.style.transform = `translateY(${scrollY * c.dataset.v}px) scale(1.04)`); };
addEventListener('scroll', () => { actual(); mover(); }, { passive: true });
actual(); mover();

// Aparición al hacer scroll
const ver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); ver.unobserve(e.target); } }), { rootMargin: '0px 0px -60px' });
$$('.aparece').forEach(s => ver.observe(s));

// Luciérnagas flotando
const lienzo = $('#luces'), ctx = lienzo.getContext('2d');
let bichos = [], raton = null;
const medir = () => {
  lienzo.width = lienzo.clientWidth; lienzo.height = lienzo.clientHeight;
  bichos = Array.from({ length: Math.min(60, lienzo.width / 22) }, () => ({ x: Math.random() * lienzo.width, y: Math.random() * lienzo.height, f: Math.random() * 6.28, v: 0.2 + Math.random() * 0.5, r: 1 + Math.random() * 2 }));
};
const dibujar = t => {
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  for (const b of bichos) {
    b.f += 0.01; b.x += Math.cos(b.f) * b.v; b.y += Math.sin(b.f * 1.3) * b.v;
    if (raton) { const dx = raton.x - b.x, dy = raton.y - b.y; if (dx * dx + dy * dy < 22000) { b.x += dx * 0.01; b.y += dy * 0.01; } }
    b.x = (b.x + lienzo.width) % lienzo.width; b.y = (b.y + lienzo.height) % lienzo.height;
    ctx.fillStyle = `rgba(255,206,90,${0.45 + 0.45 * Math.sin(t / 500 + b.f * 7)})`;
    ctx.shadowColor = '#ffc547'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.fill();
  }
  if (!calma) requestAnimationFrame(dibujar);
};
if (!calma) {
  medir(); addEventListener('resize', medir); requestAnimationFrame(dibujar);
  $('.hero').addEventListener('pointermove', e => { const r = lienzo.getBoundingClientRect(); raton = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  $('.hero').addEventListener('pointerleave', () => raton = null);
}

// Medidor de luz
let luz = 1;
const pintar = () => {
  $$('.puntos i').forEach((p, i) => p.classList.toggle('on', i < luz));
  $('#luz-estado').textContent = luz === 0 ? 'Tu luz se apagó: toca reintentar recogiendo ámbar.' : luz === 5 ? 'Luz al máximo: 5 de 5.' : `Luz: ${luz} de 5.`;
};
$('#mas').addEventListener('click', () => { luz = Math.min(5, luz + 1); pintar(); });
$('#menos').addEventListener('click', () => { luz = Math.max(0, luz - 1); pintar(); });

// Visor de la galería
const visor = $('#visor'), fotos = $$('.galeria img');
let n = 0;
const mostrar = i => {
  n = (i + fotos.length) % fotos.length;
  $('img', visor).src = fotos[n].src; $('img', visor).alt = fotos[n].alt;
  $('p', visor).textContent = `${fotos[n].alt} (${n + 1} de ${fotos.length})`;
};
$$('.galeria button').forEach((b, i) => b.addEventListener('click', () => { mostrar(i); visor.showModal(); }));
$$('[data-paso]', visor).forEach(b => b.addEventListener('click', () => mostrar(n + +b.dataset.paso)));
$('[data-cerrar]', visor).addEventListener('click', () => visor.close());
visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
visor.addEventListener('keydown', e => { if (e.key === 'ArrowRight') mostrar(n + 1); if (e.key === 'ArrowLeft') mostrar(n - 1); });

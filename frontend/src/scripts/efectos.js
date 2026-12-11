// Efectos de todas las páginas (JavaScript simple, sin React).
// Las "islas" de React (<astro-island>) manejan su propio contenido y aquí no se tocan.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reducirMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const enIsla = (el) => el.closest('astro-island') !== null;

// --- 1. Cabecera: se adelgaza al bajar y en celular se abre con el botón ☰ ---
function cabecera() {
  const header = document.querySelector('header');
  const navbar = header?.querySelector('.navbar');
  const boton = navbar?.querySelector('.menu-toggle');
  if (!boton) return;

  const marcar = () => header.classList.toggle('con-scroll', window.scrollY > 40);
  window.addEventListener('scroll', marcar, { passive: true });
  marcar();

  const abrir = (si) => {
    navbar.classList.toggle('menu-abierto', si);
    boton.setAttribute('aria-expanded', String(si));
    boton.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
    boton.textContent = si ? '✕' : '☰';
  };
  boton.addEventListener('click', () => abrir(!navbar.classList.contains('menu-abierto')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrir(false); });
  navbar.querySelectorAll('.nav-links a:not(.dropdown-toggle)').forEach((a) => a.addEventListener('click', () => abrir(false)));
}

// --- 2. Fondo animado de ondas con el naranja del logo ---
function ondas() {
  const canvas = document.getElementById('gold-wave-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height, step = 0, cuadro = null;

  const medir = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  };
  const dibujar = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1.5;
    const totalLines = 12;
    [{ offsetY: height * 0.3, speed: 0.005 }, { offsetY: height * 0.6, speed: 0.003 }].forEach((set) => {
      for (let i = 0; i < totalLines; i++) {
        ctx.beginPath();
        // Tema claro: naranja del logo, más tenue para no competir con el texto
        const alpha = ((1 - i / totalLines) * 0.6 + 0.2) * 0.55;
        ctx.strokeStyle = i % 2 === 0 ? `rgba(240, 180, 40, ${alpha})` : `rgba(213, 145, 48, ${alpha})`;
        // Salto de 25 en 25 px para que sea fluido sin cargar la página
        for (let x = 0; x <= width; x += 25) {
          const y = set.offsetY +
            Math.sin(x * 0.0015 + step * set.speed + i * 0.08) * (140 + i * 5) +
            Math.cos(x * 0.003 - step * 0.004) * 70;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });
    step += 1;
    cuadro = requestAnimationFrame(dibujar);
  };

  medir();
  dibujar();
  window.addEventListener('resize', medir);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(cuadro);
    if (!document.hidden) dibujar();
  });
}

// --- 3. Telón: el contenido descubre el pie al final, solo si el pie cabe en pantalla ---
function telon() {
  const pie = document.querySelector('.site-footer');
  if (!pie) return;
  const ajustar = () => document.documentElement.classList.toggle('telon', pie.offsetHeight < window.innerHeight * 0.9);
  window.addEventListener('resize', ajustar);
  ajustar();
}

// --- 4. Aparición al bajar (bloques, títulos palabra a palabra y fotos con cortina) ---
const SELECTOR_BLOQUES =
  '.precio-card, .tarjeta, .paso, .linea-card, .df-uso, .cifra, .subtitulo-seccion, .bloque-intro, .lineas-nota,' +
  ' .dos-col > *, .faq details, .cta-final, .contacto-lateral, .vacio, .scope-card, .contact-card, .lista-check li,' +
  ' .process-step, .related-card, .case-row, .feature-badge-item, .instruction-item, .viewer-3d-wrapper, .topo-item,' +
  ' .nosotros-df > *, .header-seccion > .tag, .bloque > .tag, .footer-grid > *';
const SELECTOR_TITULOS = '.titulo-seccion, .section-title, .cta-final h2';
// Fotos que se descubren de abajo hacia arriba mientras la imagen se aleja (zoom de 1.3 a 1)
const SELECTOR_FOTOS = '.proyecto-mini, .service-main-image-box, .topo-foto';

// Envuelve cada palabra del título en una "ventana" para que pueda subir desde abajo
function partirPalabras(el) {
  let i = 0;
  const envolver = (contenido) => {
    const ventana = document.createElement('span');
    ventana.className = 'palabra';
    const interior = document.createElement('span');
    interior.className = 'palabra-in';
    interior.style.setProperty('--i', i++);
    interior.append(contenido);
    ventana.append(interior);
    return ventana;
  };
  [...el.childNodes].forEach((nodo) => {
    if (nodo.nodeType === Node.TEXT_NODE) {
      const trozos = nodo.textContent.split(/(\s+)/).filter(Boolean);
      nodo.replaceWith(...trozos.map((t) => (/^\s+$/.test(t) ? document.createTextNode(t) : envolver(t))));
    } else if (nodo.nodeType === Node.ELEMENT_NODE) {
      // Un elemento dentro del título (resaltado, marcador) sube como una sola pieza
      const lugar = document.createComment('');
      nodo.replaceWith(lugar);
      lugar.replaceWith(envolver(nodo));
    }
  });
}

function aparicion() {
  if (!('IntersectionObserver' in window)) return;
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('visible');
      observador.unobserve(el);
      if (!el.classList.contains('revelar')) return;
      // Terminada la aparición, se quitan las clases para no pisar los efectos hover propios
      el.addEventListener('transitionend', function fin(ev) {
        if (ev.target !== el || ev.propertyName !== 'opacity') return;
        el.classList.remove('revelar', 'visible');
        el.style.transitionDelay = '';
        el.removeEventListener('transitionend', fin);
      });
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll(SELECTOR_BLOQUES).forEach((el) => {
    if (enIsla(el)) return;
    // Escalonado de 80 ms para los bloques que van lado a lado
    const hermanos = Array.from(el.parentElement.children).filter((h) => h.matches(el.tagName));
    el.style.transitionDelay = Math.min(hermanos.indexOf(el), 5) * 80 + 'ms';
    el.classList.add('revelar');
    observador.observe(el);
  });
  document.querySelectorAll(SELECTOR_TITULOS).forEach((el) => {
    if (enIsla(el)) return;
    partirPalabras(el);
    el.classList.add('revelar-titulo');
    observador.observe(el);
  });
  document.querySelectorAll(SELECTOR_FOTOS).forEach((el) => {
    if (enIsla(el)) return;
    el.classList.add('revelar-foto');
    observador.observe(el);
  });
}

// --- 5. Parallax: las fotos se desplazan más lento que la página al bajar ---
function parallax() {
  if (reducirMovimiento()) return;
  const fotos = [...document.querySelectorAll('.hero-foto img, .proyecto-mini img')];
  if (!fotos.length) return;
  // Recorrido máximo en % de la foto; siempre menor que el margen que da su scale en el CSS
  const recorrido = (img) => (img.closest('.hero-foto') ? 3 : 7);
  let pendiente = false;
  const mover = () => {
    pendiente = false;
    const alto = window.innerHeight;
    fotos.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > alto) return;
      // -1 cuando la foto entra por abajo, 1 cuando sale por arriba
      const avance = Math.max(-1, Math.min(1, (alto / 2 - (r.top + r.height / 2)) / (alto / 2 + r.height / 2)));
      img.style.translate = `0 ${(avance * recorrido(img)).toFixed(2)}%`;
    });
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  mover();
}

// --- 6. Scroll suave con inercia (Lenis): solo en computadora y si no se pidió reducir movimiento ---
function scrollSuave() {
  if (window.matchMedia('(max-width: 1023px)').matches || reducirMovimiento()) return;
  new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    // Dentro del visor de fotos la rueda no mueve la página
    prevent: (nodo) => nodo instanceof HTMLElement && nodo.closest('[data-lenis-prevent], .modal-viewer') !== null,
    autoRaf: true,
  });
}

export function iniciarEfectos() {
  cabecera();
  ondas();
  telon();
  aparicion();
  parallax();
  scrollSuave();
}

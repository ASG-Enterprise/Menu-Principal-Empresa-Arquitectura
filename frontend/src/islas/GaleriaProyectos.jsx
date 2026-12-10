import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { proyectos } from '../data/proyectos';

// Se calcula al mover el mouse (en el navegador), no al compilar la página
const mueveTarjetas = () => window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function idYouTube(url) {
  const m = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
  return m && m[2].length === 11 ? m[2] : url;
}

// Inclinación 3D sutil (6°) y reflejo de luz que sigue al mouse
function inclinar(e) {
  const card = e.currentTarget;
  if (!mueveTarjetas() || card.classList.contains('reveal-hidden')) return;
  const r = card.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  card.classList.add('is-tilting');
  card.style.setProperty('--rx', `${(((y - r.height / 2) / (r.height / 2)) * -6).toFixed(2)}deg`);
  card.style.setProperty('--ry', `${(((x - r.width / 2) / (r.width / 2)) * 6).toFixed(2)}deg`);
  card.style.setProperty('--mx', `${(x / r.width) * 100}%`);
  card.style.setProperty('--my', `${(y / r.height) * 100}%`);
}

function soltar(e) {
  const card = e.currentTarget;
  card.classList.remove('is-tilting');
  card.style.setProperty('--rx', '0deg');
  card.style.setProperty('--ry', '0deg');
}

function Visor({ album, onCerrar }) {
  const [indice, setIndice] = useState(0);
  const [direccion, setDireccion] = useState('zoom');
  const inicioToque = useRef(0);
  const total = album.media.length;

  const mover = (paso) => {
    if (total <= 1) return;
    setDireccion(paso > 0 ? 'next' : 'prev');
    setIndice((i) => (i + paso + total) % total);
  };

  useEffect(() => {
    const teclas = (e) => {
      if (e.key === 'Escape') onCerrar();
      if (e.key === 'ArrowLeft') mover(-1);
      if (e.key === 'ArrowRight') mover(1);
    };
    document.addEventListener('keydown', teclas);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', teclas);
      document.body.style.overflow = '';
    };
  });

  const item = album.media[indice];
  const clase = `modal-media-item anim-${direccion}`;

  // El visor va fuera de la "hoja" de contenido para quedar por encima de todo
  return createPortal(
    <div
      className="modal-viewer active"
      onClick={(e) => { if (e.target === e.currentTarget || e.target.classList.contains('modal-body')) onCerrar(); }}
      onTouchStart={(e) => { inicioToque.current = e.changedTouches[0].screenX; }}
      onTouchEnd={(e) => {
        const diff = e.changedTouches[0].screenX - inicioToque.current;
        if (Math.abs(diff) > 50) mover(diff < 0 ? 1 : -1);
      }}
    >
      <div className="modal-header">
        <span className="modal-title">{album.titulo}</span>
        <span className="modal-counter">{indice + 1} / {total}</span>
        <button className="modal-close" aria-label="Cerrar" onClick={onCerrar}>×</button>
      </div>
      <div className="modal-body">
        {total > 1 && <button className="modal-nav-btn prev" aria-label="Anterior" onClick={() => mover(-1)}>❮</button>}
        <div id="modalMediaContainer" className="modal-media-container">
          {item.tipo === 'img' ? (
            <img key={indice} src={item.src} alt={album.titulo} className={clase} />
          ) : (
            <iframe
              key={indice}
              className={clase}
              title={album.titulo}
              src={`https://www.youtube.com/embed/${idYouTube(item.src)}?autoplay=1&rel=0`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              style={{ width: '80vw', height: '60vh', maxWidth: '900px', border: 'none' }}
            />
          )}
        </div>
        {total > 1 && <button className="modal-nav-btn next" aria-label="Siguiente" onClick={() => mover(1)}>❯</button>}
      </div>
    </div>,
    document.body
  );
}

// Isla de React: grilla de álbumes y visor de fotos de la página Proyectos
export default function GaleriaProyectos() {
  const [abierto, setAbierto] = useState(null);
  const barra = useRef(null);
  const grilla = useRef(null);

  // Barra de progreso de lectura
  useEffect(() => {
    const avanzar = () => {
      const alto = document.documentElement.scrollHeight - window.innerHeight;
      if (barra.current) barra.current.style.width = `${alto > 0 ? (window.scrollY / alto) * 100 : 0}%`;
    };
    window.addEventListener('scroll', avanzar, { passive: true });
    return () => window.removeEventListener('scroll', avanzar);
  }, []);

  // Aparición en cascada de las tarjetas
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const tarjetas = grilla.current.querySelectorAll('.album-card');
    tarjetas.forEach((t) => t.classList.add('reveal-hidden'));
    const tiempos = [];
    const observador = new IntersectionObserver((entradas, obs) => {
      let lote = 0;
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = e.target;
        tiempos.push(setTimeout(() => { t.classList.remove('reveal-hidden'); t.classList.add('reveal-visible'); }, (lote++ % 4) * 100));
        obs.unobserve(t);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    tarjetas.forEach((t) => observador.observe(t));
    return () => { observador.disconnect(); tiempos.forEach(clearTimeout); };
  }, []);

  // Si se llega desde el inicio con #proyecto, se abre su álbum
  useEffect(() => {
    let t;
    const abrirDesdeHash = () => {
      const album = proyectos.find((p) => p.id === window.location.hash.slice(1));
      if (!album) return;
      t = setTimeout(() => {
        document.getElementById(album.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setAbierto(album);
      }, 350);
    };
    abrirDesdeHash();
    window.addEventListener('hashchange', abrirDesdeHash);
    return () => { clearTimeout(t); window.removeEventListener('hashchange', abrirDesdeHash); };
  }, []);

  return (
    <>
      <div className="scroll-progress-bar" ref={barra}></div>
        <div className="album-grid" ref={grilla}>
          {proyectos.map((p) => (
            <div
              key={p.id}
              id={p.id}
              className="album-card"
              role="button"
              tabIndex={0}
              onClick={() => setAbierto(p)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAbierto(p); } }}
              onMouseMove={inclinar}
              onMouseLeave={soltar}
            >
              <div className="album-cover-box">
                <img src={p.portada} alt={p.alt} className="album-cover" loading="lazy" />
                <span className="album-badge">{p.etiqueta}</span>
              </div>
              <div className="album-info">
                <h3>{p.titulo}</h3>
                <span className="album-btn-view">Ver Proyecto →</span>
              </div>
            </div>
          ))}
        </div>
      {abierto && <Visor key={abierto.id} album={abierto} onCerrar={() => setAbierto(null)} />}
    </>
  );
}

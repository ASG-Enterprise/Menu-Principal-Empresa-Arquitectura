import { useEffect, useRef, useState } from 'react';
import { MODELO_3D } from '../data/modelo3d';
import './Recorrido3D.css';

const PASOS = [
  ['Gíralo', 'Arrastra para ver la fachada desde cualquier ángulo.'],
  ['Acércate', 'Usa la rueda del mouse o dos dedos para ver los detalles.'],
  ['Pantalla completa', 'Ábrelo en grande y recórrelo a tu ritmo.'],
];

const limitar = (v) => Math.min(1, Math.max(0, v));

// Sección del inicio: el modelo 3D empieza en una tarjeta y crece hasta llenar la pantalla al bajar
export default function Recorrido3D() {
  const seccion = useRef(null);
  const marco = useRef(null);
  const [cargar, setCargar] = useState(false);
  const [paso, setPaso] = useState(0);
  const [listo, setListo] = useState(false);
  const [interactivo, setInteractivo] = useState(false);

  // El visor de Sketchfab solo se descarga cuando la sección está cerca (ahorra datos en celular)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setCargar(true); obs.disconnect(); }
    }, { rootMargin: '100% 0px' });
    obs.observe(seccion.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = seccion.current;
    let pendiente = false;
    const calcular = () => {
      pendiente = false;
      const r = el.getBoundingClientRect();
      const recorrido = r.height - window.innerHeight;
      const p = recorrido > 0 ? limitar(-r.top / recorrido) : 1;
      // La expansión ocupa el primer 55% del recorrido; el resto, los mensajes con el modelo grande
      el.style.setProperty('--p', limitar(p / 0.55).toFixed(3));
      setPaso(Math.min(PASOS.length - 1, Math.floor(limitar((p - 0.4) / 0.6) * PASOS.length)));
      const completo = p > 0.5;
      setListo(completo);
      if (!completo) setInteractivo(false);
    };
    const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(calcular); } };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    calcular();
    return () => {
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
    };
  }, []);

  const pantallaCompleta = () => {
    const m = marco.current;
    setInteractivo(true);
    (m.requestFullscreen || m.webkitRequestFullscreen)?.call(m);
  };

  return (
    <section className="recorrido3d" ref={seccion} aria-labelledby="recorrido3d-titulo">
      <div className="recorrido3d-fijo">
        <div className="recorrido3d-cabecera">
          <span className="tag">Modelo 3D</span>
          <h2 id="recorrido3d-titulo" className="titulo-seccion">Recorre la propuesta en 3D</h2>
        </div>

        <div className={`recorrido3d-marco${interactivo ? ' interactivo' : ''}`} ref={marco}>
          {cargar ? (
            <iframe title={MODELO_3D.titulo} src={MODELO_3D.embed} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen />
          ) : (
            <div className="recorrido3d-cargando" />
          )}

          {/* Mientras crece, el modelo no atrapa el scroll; al terminar se puede activar */}
          {listo && !interactivo && (
            <div className="recorrido3d-acciones">
              <button type="button" className="btn-principal" onClick={() => setInteractivo(true)}>Explorar aquí</button>
              <button type="button" className="btn-secundario" onClick={pantallaCompleta}>Pantalla completa</button>
            </div>
          )}
          {/* Mientras se explora, un botón devuelve el scroll a la página (clave en celular) */}
          {interactivo && (
            <button type="button" className="recorrido3d-salir" onClick={() => setInteractivo(false)}>Seguir bajando ↓</button>
          )}
        </div>

        <ol className="recorrido3d-pasos">
          {PASOS.map(([titulo, texto], i) => (
            <li key={titulo} className={i === paso && listo ? 'activo' : ''}>
              <strong>{titulo}</strong>
              <span>{texto}</span>
            </li>
          ))}
        </ol>

      </div>
    </section>
  );
}

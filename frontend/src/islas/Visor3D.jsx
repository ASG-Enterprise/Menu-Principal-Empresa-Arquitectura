import { useEffect, useRef, useState } from 'react';
import { MODELO_3D } from '../data/modelo3d';

// Isla de React: visor del modelo 3D con botón de pantalla completa (página Galería).
// Aquí se podrá cambiar Sketchfab por el modelo GLB propio (React Three Fiber) sin tocar la página.
export default function Visor3D() {
  const caja = useRef(null);
  const [completa, setCompleta] = useState(false);

  useEffect(() => {
    const cambio = () => setCompleta(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', cambio);
    return () => document.removeEventListener('fullscreenchange', cambio);
  }, []);

  const alternar = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else (caja.current.requestFullscreen || caja.current.webkitRequestFullscreen)?.call(caja.current);
  };

  return (
    <div className="viewer-3d-container" ref={caja}>
      <button className="btn-fullscreen-toggle" title="Ampliar a pantalla completa" onClick={alternar}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
        </svg>
        <span>{completa ? 'Salir de Pantalla Completa' : 'Pantalla Completa'}</span>
      </button>
      <iframe title={MODELO_3D.titulo} frameBorder="0" allowFullScreen allow="autoplay; fullscreen; xr-spatial-tracking" src={MODELO_3D.embed}></iframe>
    </div>
  );
}

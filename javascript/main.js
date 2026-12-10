// --- 1. Forzar que el navegador vuelva arriba al recargar la página ---
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

window.addEventListener('beforeunload', function () {
    window.scrollTo(0, 0);
});

window.addEventListener('load', function () {
    window.scrollTo(0, 0);
});


// --- 2. FONDO ANIMADO DE ONDAS GEOMÉTRICAS (FLUIDO, RÁPIDO Y LIMPIO) ---
(function() {
    if (document.getElementById('gold-wave-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'gold-wave-canvas';
    document.body.prepend(canvas);
    
    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    let step = 0;
    let animationFrameId = null;

    function drawAbstractWaves() {
        // Limpiamos de forma transparente para que el fondo CSS (#0b0b0b) mande sin bloques extraños
        ctx.clearRect(0, 0, width, height);

        ctx.lineWidth = 1.5;

        // Cantidad de líneas optimizada para máxima velocidad sin lag
        const totalLines = 12; 

        const waveSets = [
            { offsetY: height * 0.3, speedMultiplier: 0.005 }, 
            { offsetY: height * 0.6, speedMultiplier: 0.003 }
        ];

        waveSets.forEach((set) => {
            for (let i = 0; i < totalLines; i++) {
                ctx.beginPath();

                // Tema claro: naranja del logo, más tenue para no competir con el texto
                let alpha = ((1 - (i / totalLines)) * 0.6 + 0.2) * 0.55;
                ctx.strokeStyle = i % 2 === 0 ? `rgba(240, 180, 40, ${alpha})` : `rgba(213, 145, 48, ${alpha})`;

                // Salto optimizado (25 en 25) para que vuele sin ralentizar la web
                for (let x = 0; x <= width; x += 25) {
                    let waveFactor = x * 0.0015;
                    let y = set.offsetY + 
                            Math.sin(waveFactor + (step * set.speedMultiplier) + (i * 0.08)) * (140 + (i * 5)) +
                            Math.cos((x * 0.003) - (step * 0.004)) * 70;

                    if (x === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                }
                ctx.stroke();
            }
        });

        step += 1;
        animationFrameId = requestAnimationFrame(drawAbstractWaves);
    }

    drawAbstractWaves();

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            cancelAnimationFrame(animationFrameId);
        } else {
            drawAbstractWaves();
        }
    });
})();
//Se logro agregar la visualizacion 3D en galeria

// --- 3. BARRA FIJA: se compacta al bajar y en móvil se abre con un botón ---
(function () {
    const header = document.querySelector('header');
    const navbar = header && header.querySelector('.navbar');
    if (!navbar) return;

    const marcar = () => header.classList.toggle('con-scroll', window.scrollY > 40);
    window.addEventListener('scroll', marcar, { passive: true });
    marcar();

    const boton = document.createElement('button');
    boton.className = 'menu-toggle';
    boton.type = 'button';
    boton.setAttribute('aria-label', 'Abrir menú');
    boton.setAttribute('aria-expanded', 'false');
    boton.textContent = '☰';
    navbar.querySelector('.logo-container').after(boton);

    const cerrar = (abrir) => {
        navbar.classList.toggle('menu-abierto', abrir);
        boton.setAttribute('aria-expanded', String(abrir));
        boton.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
        boton.textContent = abrir ? '✕' : '☰';
    };
    boton.addEventListener('click', () => cerrar(!navbar.classList.contains('menu-abierto')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(false); });
    // Al tocar un enlace con destino (no el de "Servicios"), el menú se cierra
    navbar.querySelectorAll('.nav-links a:not(.dropdown-toggle)').forEach(a => a.addEventListener('click', () => cerrar(false)));
})();


// --- 4. LOS BLOQUES APARECEN DE ABAJO HACIA ARRIBA AL BAJAR ---
(function () {
    if (!('IntersectionObserver' in window)) return;
    const elementos = document.querySelectorAll(
        '.titulo-seccion, .precio-card, .tarjeta, .paso, .linea-card, .proyecto-mini, .df-uso, .cifra,' +
        ' .dos-col > *, .faq details, .cta-final, .contacto-lateral, .vacio, .scope-card, .contact-card,' +
        ' .process-step, .related-card, .case-row, .footer-grid > *'
    );
    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add('visible');
            observador.unobserve(e.target);
            // Terminada la aparición, se quitan las clases para no pisar los efectos hover propios
            e.target.addEventListener('transitionend', function fin(ev) {
                if (ev.target !== e.target || ev.propertyName !== 'opacity') return;
                e.target.classList.remove('revelar', 'visible');
                e.target.style.transitionDelay = '';
                e.target.removeEventListener('transitionend', fin);
            });
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elementos.forEach((el) => {
        // Escalonado suave para los bloques que van lado a lado
        const hermanos = Array.from(el.parentElement.children).filter(h => h.matches(el.tagName));
        el.style.transitionDelay = Math.min(hermanos.indexOf(el), 4) * 90 + 'ms';
        el.classList.add('revelar');
        observador.observe(el);
    });
})();


// --- 5. PARALLAX: las fotos se desplazan más lento que la página al bajar ---
(function () {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fotos = [...document.querySelectorAll('.hero-foto img, .proyecto-mini img')];
    if (!fotos.length) return;
    // Recorrido máximo en % de la foto; siempre menor que el margen que da su scale en el CSS
    const recorrido = (img) => img.closest('.hero-foto') ? 3 : 7;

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
})();


// --- 6. TELÓN: el contenido se envuelve en una "hoja" que al final descubre el pie ---
(function () {
    const pie = document.querySelector('.site-footer');
    if (!pie) return;
    const lienzo = document.createElement('div');
    lienzo.className = 'lienzo';
    // Se mueve todo lo anterior al pie, salvo lo que flota fijo (botones, visores) y los scripts
    [...document.body.children].forEach((el) => {
        if (el === pie || el.tagName === 'SCRIPT') return;
        if (el.compareDocumentPosition(pie) & Node.DOCUMENT_POSITION_PRECEDING) return;
        if (el.id !== 'gold-wave-canvas' && getComputedStyle(el).position === 'fixed') return;
        lienzo.appendChild(el);
    });
    pie.before(lienzo);
    // Solo si el pie entra en la pantalla; si es más alto, se deja normal
    const ajustar = () => document.documentElement.classList.toggle('telon', pie.offsetHeight < window.innerHeight * 0.9);
    window.addEventListener('resize', ajustar);
    ajustar();
})();

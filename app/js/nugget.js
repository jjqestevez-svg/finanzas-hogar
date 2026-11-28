// =====================================================================
//  Nugget 🐾 — la mascota de la familia, presente en distintos momentos
// =====================================================================
const F = (n) => `img/nugget-${n}.webp`;

export const FOTOS = {
  hola: F('hola'), sol: F('sol'), alfombra: F('alfombra'), curioso: F('curioso'), siesta: F('siesta'),
  sofa: F('sofa'), panza: F('panza'), mira: F('mira'), pensando: F('pensando'),
};

const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const FRASES = {
  cargando: [
    'Nugget está contando las monedas…', 'Nugget revisa las boletas con sus patitas…',
    'Nugget está despertando de la siesta…', 'Ordenando los números (y los pelos naranjos)…',
  ],
  toque: [
    '¡Miau! 🐾', 'Prrrr… prrrr…', '¿Me das un snack?', 'Yo apruebo este presupuesto 😼',
    'Recuerda subir tus boletas 📸', 'Soy esponjoso y lo sé ✨', 'Cuidado con el supermercado… 🐟',
    '¡Más atún en el presupuesto!', 'Nugget ve todo 👀',
  ],
  debes: ['Te falta aportar este mes. ¡Nugget confía en ti! 💪', 'Uy, quedan pagos pendientes… Nugget te espera 🐾'],
  teDeben: ['¡Te deben plata! Nugget ya lo anotó 📝', 'Vas adelantado este mes. ¡Bien ahí! 😺'],
  alDia: ['Todo en orden. Nugget ronronea tranquilo 😸', 'Cuentas claras, gato feliz 🐾'],
};

// Foto redonda de Nugget con animación y globo de texto opcional
export function nugget(foto, { tam = 'md', anim = 'flotar', globo = '', alt = 'Nugget, el gato de la familia', clase = '' } = {}) {
  return `<figure class="nugget n-${tam} ${clase}">
    <button type="button" class="nugget-btn a-${anim}" data-a="tocarNugget" aria-label="Acariciar a Nugget">
      <img src="${FOTOS[foto] || FOTOS.mira}" alt="${alt}" loading="lazy" decoding="async" width="480" height="480">
    </button>
    ${globo ? `<figcaption class="globo">${globo}</figcaption>` : ''}
  </figure>`;
}

// Gatito naranja animado (dibujo) para las pantallas de carga
export function gatitoAnimado(texto = azar(FRASES.cargando)) {
  return `<div class="gatito-wrap" role="status">
  <svg class="gatito" viewBox="0 0 200 180" aria-hidden="true">
    <ellipse cx="100" cy="168" rx="58" ry="8" class="g-sombra"/>
    <path class="g-cola" d="M140 150 C 185 150, 190 105, 165 92" />
    <ellipse cx="100" cy="128" rx="48" ry="40" class="g-naranjo"/>
    <ellipse cx="100" cy="140" rx="28" ry="26" class="g-blanco"/>
    <ellipse cx="78" cy="162" rx="13" ry="8" class="g-blanco"/>
    <ellipse cx="122" cy="162" rx="13" ry="8" class="g-blanco"/>
    <g class="g-cabeza">
      <path class="g-oreja-i" d="M62 62 L58 22 L90 46 Z"/>
      <path class="g-oreja-d" d="M138 62 L142 22 L110 46 Z"/>
      <path d="M65 54 L63 32 L82 46 Z" class="g-rosado"/>
      <path d="M135 54 L137 32 L118 46 Z" class="g-rosado"/>
      <ellipse cx="100" cy="72" rx="46" ry="38" class="g-naranjo"/>
      <path d="M100 38 C 92 52, 90 70, 100 84 C 110 70, 108 52, 100 38 Z" class="g-blanco"/>
      <ellipse cx="100" cy="92" rx="22" ry="14" class="g-blanco"/>
      <path d="M72 50 l8 6 M128 50 l-8 6 M70 60 l9 3 M130 60 l-9 3" class="g-raya"/>
      <g class="g-ojos">
        <ellipse cx="82" cy="72" rx="8" ry="9" class="g-ojo"/>
        <ellipse cx="118" cy="72" rx="8" ry="9" class="g-ojo"/>
        <ellipse cx="84" cy="69" rx="2.6" ry="3" class="g-brillo"/>
        <ellipse cx="120" cy="69" rx="2.6" ry="3" class="g-brillo"/>
      </g>
      <path d="M95 85 h10 l-5 6 z" class="g-nariz"/>
      <path d="M100 91 q-5 6 -10 2 M100 91 q5 6 10 2" class="g-boca"/>
      <path d="M68 88 h-24 M68 93 l-22 6 M132 88 h24 M132 93 l22 6" class="g-bigote"/>
    </g>
  </svg>
  <p>${texto}</p>
</div>`;
}

// Lluvia de huellitas (celebraciones)
export function huellitas(n = 18) {
  const cont = document.createElement('div');
  cont.className = 'huellitas';
  cont.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = Math.random() < 0.8 ? '🐾' : '🧡';
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.9 + 's';
    s.style.fontSize = 18 + Math.random() * 22 + 'px';
    cont.appendChild(s);
  }
  document.body.appendChild(cont);
  setTimeout(() => cont.remove(), 3600);
}

// Al tocar a Nugget: se mueve y dice algo
export function tocar(btn) {
  const fig = btn.closest('.nugget');
  btn.classList.remove('a-saltito'); void btn.offsetWidth; btn.classList.add('a-saltito');
  let g = fig.querySelector('.globo');
  if (!g) { g = document.createElement('figcaption'); g.className = 'globo'; fig.appendChild(g); }
  g.textContent = azar(FRASES.toque);
  g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop');
}

export const frase = (tipo) => azar(FRASES[tipo] || FRASES.toque);

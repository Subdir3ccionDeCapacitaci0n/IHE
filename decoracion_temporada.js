(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Permite previsualizar agregando ?fiesta=navidad (o muertos, independencia, san-valentin, madres)
  const params = new URLSearchParams(window.location.search);
  const prueba = params.get("fiesta");

  const hoy = new Date();
  const mes = hoy.getMonth() + 1;
  const dia = hoy.getDate();

  let tema = prueba || "ninguno";
  if (!prueba) {
    if (mes === 2 && dia >= 1 && dia <= 15) tema = "san-valentin";
    else if (mes === 5 && dia >= 1 && dia <= 10) tema = "madres";
    else if (mes === 9 && dia >= 1 && dia <= 16) tema = "independencia";
    else if ((mes === 10 && dia >= 25) || (mes === 11 && dia <= 2)) tema = "muertos";
    else if (mes === 12) tema = "navidad";
  }

  // Paleta armonizada con los tonos institucionales (#e6d194 arena, #a57f2c dorado, #9b2247 guinda, #1e5b4f verde)
  const temporadas = {
    navidad: {
      formas: ["❄", "❅", "•"],
      colores: ["#ffffff", "#e6d194", "#bae6fd"],
      cantidad: 38,
      velocidad: 0.95
    },
    muertos: {
      formas: ["🌼", "✿", "●"],
      colores: ["#f97316", "#e6d194", "#a57f2c", "#a855f7"],
      cantidad: 30,
      velocidad: 1.1
    },
    independencia: {
      formas: ["▬", "■", "•"],
      colores: ["#1e5b4f", "#ffffff", "#9b2247", "#e6d194"],
      cantidad: 36,
      velocidad: 1.35
    },
    "san-valentin": {
      formas: ["❤", "♥", "•"],
      colores: ["#9b2247", "#fb7185", "#e6d194"],
      cantidad: 28,
      velocidad: 1.0
    },
    madres: {
      formas: ["🌸", "✿", "•"],
      colores: ["#f472b6", "#e6d194", "#fbcfe8"],
      cantidad: 28,
      velocidad: 0.95
    }
  };

  const actual = temporadas[tema];
  if (!actual) return;

  const canvas = document.createElement("canvas");
  canvas.id = "capa-decoracion-temporada";
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "9999"
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  let ancho = 0;
  let alto = 0;

  function redimensionar() {
    ancho = canvas.width = window.innerWidth;
    alto = canvas.height = window.innerHeight;
  }
  redimensionar();
  window.addEventListener("resize", redimensionar);

  const particulas = Array.from({ length: actual.cantidad }, () => ({
    x: Math.random() * ancho,
    y: Math.random() * alto,
    tamano: 11 + Math.random() * 10,
    velY: actual.velocidad * (0.55 + Math.random() * 0.75),
    velX: (Math.random() - 0.5) * 0.5,
    angulo: Math.random() * Math.PI * 2,
    giro: (Math.random() - 0.5) * 0.02,
    forma: actual.formas[Math.floor(Math.random() * actual.formas.length)],
    color: actual.colores[Math.floor(Math.random() * actual.colores.length)]
  }));

  function animar() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, ancho, alto);

      for (const p of particulas) {
        p.y += p.velY;
        p.x += p.velX + Math.sin(p.angulo) * 0.35;
        p.angulo += p.giro;

        if (p.y > alto + 20) {
          p.y = -20;
          p.x = Math.random() * ancho;
        }
        if (p.x > ancho + 20) p.x = -20;
        if (p.x < -20) p.x = ancho + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angulo);
        ctx.font = `${p.tamano}px "Noto Sans", "Segoe UI", sans-serif`;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.55;
        ctx.fillText(p.forma, 0, 0);
        ctx.restore();
      }
    }

    requestAnimationFrame(animar);
  }

  animar();
})();

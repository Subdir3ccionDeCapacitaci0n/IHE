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

  const temporadas = {
    navidad: {
      formas: ["❄", "❅", "•"],
      colores: ["#ffffff", "#e6d194", "#bae6fd"],
      cantidad: 30,
      velocidad: 0.9,
      marcoLuces: true
    },
    muertos: {
      formas: ["🍁", "🎃", "💀"],
      colores: ["#f97316", "#e6d194", "#a57f2c", "#a855f7"],
      cantidad: 30,
      velocidad: 1.1
    },
    independencia: {
      formas: ["🇲🇽", "🎉", "•"],
      colores: ["#1e5b4f", "#ffffff", "#9b2247", "#e6d194"],
      cantidad: 36,
      velocidad: 1.35
    },
    "san-valentin": {
      formas: ["❤️", "💕", "•"],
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
  let focos = [];

  // Colores de los focos navideños armonizados con el fondo oscuro del panel
  const coloresFocos = ["#e6d194", "#ef4444", "#22c55e", "#f59e0b", "#38bdf8"];

  function construirMarcoLuces() {
    focos = [];
    if (!actual.marcoLuces) return;

    const separacion = 52;
    let indice = 0;

    // Borde superior
    for (let x = 28; x <= ancho - 28; x += separacion) {
      focos.push({
        x,
        y: 12,
        rotacion: 0,
        color: coloresFocos[indice % coloresFocos.length],
        fase: indice * 0.85
      });
      indice++;
    }

    // Borde inferior
    for (let x = 28; x <= ancho - 28; x += separacion) {
      focos.push({
        x,
        y: alto - 12,
        rotacion: Math.PI,
        color: coloresFocos[indice % coloresFocos.length],
        fase: indice * 0.85
      });
      indice++;
    }

    // Borde izquierdo
    for (let y = 52; y <= alto - 52; y += separacion) {
      focos.push({
        x: 12,
        y,
        rotacion: -Math.PI / 2,
        color: coloresFocos[indice % coloresFocos.length],
        fase: indice * 0.85
      });
      indice++;
    }

    // Borde derecho (16px de margen para no encimarse con la barra de scroll)
    for (let y = 52; y <= alto - 52; y += separacion) {
      focos.push({
        x: ancho - 16,
        y,
        rotacion: Math.PI / 2,
        color: coloresFocos[indice % coloresFocos.length],
        fase: indice * 0.85
      });
      indice++;
    }
  }

  function dibujarMarcoLuces(tiempo) {
    if (!actual.marcoLuces || focos.length === 0) return;

    // 1. Cable verde oscuro alrededor de los 4 bordes
    ctx.save();
    ctx.strokeStyle = "#14453d";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(7, 7, ancho - 18, alto - 14);
    ctx.restore();

    // 2. Focos individuales con destello suave
    for (const f of focos) {
      const brillo = 0.55 + 0.45 * Math.sin(tiempo * 2.4 + f.fase);

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotacion);

      // Casquillo oscuro del foco
      ctx.fillStyle = "#2b3238";
      ctx.fillRect(-3.5, -5, 7, 5);

      // Bulbo iluminado
      ctx.beginPath();
      ctx.ellipse(0, 5, 4.5, 7.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = f.color;
      ctx.globalAlpha = 0.45 + brillo * 0.5;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 12 * brillo;
      ctx.fill();

      // Punto de brillo central
      ctx.beginPath();
      ctx.ellipse(-1.2, 3.5, 1.3, 2.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.35 * brillo;
      ctx.shadowBlur = 0;
      ctx.fill();

      ctx.restore();
    }
  }

  function redimensionar() {
    ancho = canvas.width = window.innerWidth;
    alto = canvas.height = window.innerHeight;
    construirMarcoLuces();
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

  function animar(ms) {
    if (!document.hidden) {
      const tiempo = (ms || 0) / 1000;
      ctx.clearRect(0, 0, ancho, alto);

      // Partículas cayendo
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
        ctx.globalAlpha = 0.5;
        ctx.fillText(p.forma, 0, 0);
        ctx.restore();
      }

      // Marco de luces en Navidad
      dibujarMarcoLuces(tiempo);
    }

    requestAnimationFrame(animar);
  }

  requestAnimationFrame(animar);
})();

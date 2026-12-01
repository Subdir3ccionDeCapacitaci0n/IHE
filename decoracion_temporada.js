(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Permite previsualizar agregando ?fiesta=muertos (o navidad, independencia, san-valentin, madres)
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
      formas: ["🌼", "✿", "●"],
      colores: ["#f97316", "#e6d194", "#a57f2c", "#a855f7"],
      cantidad: 28,
      velocidad: 1.05,
      aranaPeriodica: true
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

  /* =========================================================
     1. MARCO DE LUCES NAVIDEÑAS
     ========================================================= */
  let focos = [];
  const coloresFocos = ["#e6d194", "#ef4444", "#22c55e", "#f59e0b", "#38bdf8"];

  function construirMarcoLuces() {
    focos = [];
    if (!actual.marcoLuces) return;

    const separacion = 52;
    let indice = 0;

    for (let x = 28; x <= ancho - 28; x += separacion) {
      focos.push({ x, y: 12, rotacion: 0, color: coloresFocos[indice % coloresFocos.length], fase: indice * 0.85 });
      indice++;
    }
    for (let x = 28; x <= ancho - 28; x += separacion) {
      focos.push({ x, y: alto - 12, rotacion: Math.PI, color: coloresFocos[indice % coloresFocos.length], fase: indice * 0.85 });
      indice++;
    }
    for (let y = 52; y <= alto - 52; y += separacion) {
      focos.push({ x: 12, y, rotacion: -Math.PI / 2, color: coloresFocos[indice % coloresFocos.length], fase: indice * 0.85 });
      indice++;
    }
    for (let y = 52; y <= alto - 52; y += separacion) {
      focos.push({ x: ancho - 16, y, rotacion: Math.PI / 2, color: coloresFocos[indice % coloresFocos.length], fase: indice * 0.85 });
      indice++;
    }
  }

  function dibujarMarcoLuces(tiempo) {
    if (!actual.marcoLuces || focos.length === 0) return;

    ctx.save();
    ctx.strokeStyle = "#14453d";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(7, 7, ancho - 18, alto - 14);
    ctx.restore();

    for (const f of focos) {
      const brillo = 0.55 + 0.45 * Math.sin(tiempo * 2.4 + f.fase);

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotacion);

      ctx.fillStyle = "#2b3238";
      ctx.fillRect(-3.5, -5, 7, 5);

      ctx.beginPath();
      ctx.ellipse(0, 5, 4.5, 7.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = f.color;
      ctx.globalAlpha = 0.45 + brillo * 0.5;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 12 * brillo;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(-1.2, 3.5, 1.3, 2.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.35 * brillo;
      ctx.shadowBlur = 0;
      ctx.fill();

      ctx.restore();
    }
  }

  /* =========================================================
     2. ARAÑA CAMINANDO (DÍA DE MUERTOS - CADA 2 MINUTOS)
     ========================================================= */
  const INTERVALO_ARANA_MS = 120000; // 2 minutos (120,000 ms)
  let arana = null;
  // Inicia en 117,000 ms para que la primera aparezca a los 3 segundos de abrir la página
  let tiempoEsperaArana = 117000;

  function iniciarCaminataArana() {
    const deIzquierda = Math.random() < 0.5;
    const inicioX = deIzquierda ? -45 : ancho + 45;
    const finX = deIzquierda ? ancho + 45 : -45;
    const inicioY = 90 + Math.random() * Math.max(120, alto - 180);
    const finY = 90 + Math.random() * Math.max(120, alto - 180);

    arana = {
      x: inicioX,
      y: inicioY,
      finX,
      finY,
      angulo: Math.atan2(finY - inicioY, finX - inicioX),
      velocidad: 110, // píxeles por segundo
      paso: 0
    };
  }

  function actualizarYDibujarArana(dt) {
    if (!actual.aranaPeriodica) return;

    if (!arana) {
      tiempoEsperaArana += dt * 1000;
      if (tiempoEsperaArana >= INTERVALO_ARANA_MS) {
        tiempoEsperaArana = 0;
        iniciarCaminataArana();
      }
      return;
    }

    // Avanzar trayectoria
    arana.x += Math.cos(arana.angulo) * arana.velocidad * dt;
    arana.y += Math.sin(arana.angulo) * arana.velocidad * dt;
    arana.paso += dt * 15; // Velocidad de movimiento de patas

    // Terminar cuando sale completamente de la pantalla
    if (arana.x < -70 || arana.x > ancho + 70 || arana.y < -70 || arana.y > alto + 70) {
      arana = null;
      return;
    }

    // Dibujar araña articulada
    ctx.save();
    ctx.translate(arana.x, arana.y);
    ctx.rotate(arana.angulo);
    ctx.globalAlpha = 0.85;

    // 8 patas articuladas (4 por lado)
    const angulosBase = [0.45, 1.05, 1.65, 2.25];
    ctx.strokeStyle = "#8c7f99";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    for (const lado of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        // Alterna las patas como al caminar real
        const fase = (i + (lado === 1 ? 1 : 0)) % 2 === 0 ? 0 : Math.PI;
        const vaiven = Math.sin(arana.paso + fase) * 0.28;

        const ang1 = lado * angulosBase[i] + vaiven;
        const rodillaX = 2 + Math.cos(ang1) * 14;
        const rodillaY = Math.sin(ang1) * 14;

        const ang2 = ang1 + lado * (0.35 - i * 0.2) + vaiven * 0.35;
        const puntaX = rodillaX + Math.cos(ang2) * 15;
        const puntaY = rodillaY + Math.sin(ang2) * 15;

        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.lineTo(rodillaX, rodillaY);
        ctx.lineTo(puntaX, puntaY);
        ctx.stroke();
      }
    }

    // Abdomen
    ctx.beginPath();
    ctx.ellipse(-11, 0, 11, 8.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#241b2f";
    ctx.fill();
    ctx.strokeStyle = "#8c7f99";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Marca color cempasúchil en el abdomen
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(-11, -3);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-11, 3);
    ctx.closePath();
    ctx.fillStyle = "#f97316";
    ctx.fill();

    // Cabeza (cefalotórax)
    ctx.beginPath();
    ctx.arc(4, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#2e233b";
    ctx.fill();
    ctx.stroke();

    // Dos ojitos color ámbar
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(8.5, -2.2, 1.3, 0, Math.PI * 2);
    ctx.arc(8.5, 2.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* =========================================================
     3. PARTÍCULAS CAYENDO Y BUCLE PRINCIPAL
     ========================================================= */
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

  let ultimoFrame = 0;

  function animar(ms) {
    const dt = ultimoFrame ? Math.min((ms - ultimoFrame) / 1000, 0.1) : 0.016;
    ultimoFrame = ms;

    if (!document.hidden) {
      const tiempo = (ms || 0) / 1000;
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
        ctx.globalAlpha = 0.5;
        ctx.fillText(p.forma, 0, 0);
        ctx.restore();
      }

      dibujarMarcoLuces(tiempo);
      actualizarYDibujarArana(dt);
    }

    requestAnimationFrame(animar);
  }

  requestAnimationFrame(animar);
})();

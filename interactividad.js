// interactividad.js - Práctica 2.5
// Basado en el código de la 2.4 (colisiones), pero ahora con interactividad y caída libre

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const contadorDisplay = document.getElementById("contador");

let eliminados = 0;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight - 84;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Clase para objetos (cambiamos círculos por polígonos o estrellas)
class Figura {
  constructor(x, y, size, color, speed) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.color = color;
    this.speed = speed;
  }

  draw(context) {
    context.beginPath();
    context.fillStyle = this.color;

    // Dibujar una estrella de 5 puntas
    let spikes = 5;
    let outerRadius = this.size;
    let innerRadius = this.size / 2;
    let rot = Math.PI / 2 * 3;
    let cx = this.x;
    let cy = this.y;
    let step = Math.PI / spikes;

    context.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      let x = cx + Math.cos(rot) * outerRadius;
      let y = cy + Math.sin(rot) * outerRadius;
      context.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      context.lineTo(x, y);
      rot += step;
    }
    context.lineTo(cx, cy - outerRadius);
    context.closePath();
    context.fill();
  }

  update(context) {
    this.y += this.speed;

    // Si la figura sale por abajo, reinicia arriba
    if (this.y - this.size > canvas.height) {
      this.y = -this.size;
      this.x = Math.random() * canvas.width;
    }

    this.draw(context);
  }

  // Detectar si el clic está dentro de la figura (aprox con círculo)
  contienePunto(mx, my) {
    const dx = mx - this.x;
    const dy = my - this.y;
    return Math.sqrt(dx * dx + dy * dy) < this.size;
  }
}

let figuras = [];

// Generar figuras (efecto lluvia)
function generarFiguras(n) {
  figuras = [];
  for (let i = 0; i < n; i++) {
    const size = Math.random() * 20 + 20;
    const x = Math.random() * canvas.width;
    const y = Math.random() * -canvas.height; // comienzan fuera de la pantalla
    const color = '#' + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
    const speed = Math.random() * 3 + 1; // velocidades distintas
    figuras.push(new Figura(x, y, size, color, speed));
  }
}

// Manejo de clics para eliminar figuras
canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;

  // Buscar si alguna figura fue clickeada
  for (let i = 0; i < figuras.length; i++) {
    if (figuras[i].contienePunto(mouseX, mouseY)) {
      eliminados++;
      contadorDisplay.textContent = `Eliminados: ${eliminados}`;
      // Reemplazar figura eliminada por una nueva desde arriba
      figuras[i] = new Figura(
        Math.random() * canvas.width,
        -Math.random() * canvas.height,
        Math.random() * 20 + 20,
        '#' + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0'),
        Math.random() * 3 + 1
      );
      break; // solo eliminar una por clic
    }
  }
});

// Animación principal
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let fig of figuras) {
    fig.update(ctx);
  }
  requestAnimationFrame(animate);
}

// Inicializar
generarFiguras(15);
animate();

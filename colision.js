// colision.js
// Basado en el código original del enunciado, ajustado a POO y requisitos.
// - 15 círculos
// - velocidades entre 1 y 5
// - cambio a color azul (#0000FF) mientras colisionan
// - rebote al colisionar (cambio de dirección y separación para evitar "pegado")

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// Ajustar canvas al tamaño de ventana
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight - 84; // restar header/footer aproximado
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Clase Circle (manteniendo la estructura original, pero con métodos y atributos POO)
class Circle {
  constructor(x, y, radius, color, text, speed) {
    this.posX = x;
    this.posY = y;
    this.radius = radius;
    this.originalColor = color; // guardar color original
    this.color = color;
    this.text = text;
    this.speed = speed;

    // direcciones iniciales aleatorias (pueden ser + o -)
    const angle = Math.random() * Math.PI * 2;
    this.dx = Math.cos(angle) * this.speed;
    this.dy = Math.sin(angle) * this.speed;

    this.isColliding = false;
  }

  draw(context) {
    context.beginPath();
    // relleno sutil con color actual (trazo para quedar parecido al original)
    context.fillStyle = this.color;
    context.strokeStyle = this.color;
    context.lineWidth = 2;
    context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);
    context.fill();
    context.stroke();
    context.closePath();

    // texto centrado
    context.beginPath();
    context.fillStyle = "#ffffff";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "16px Arial";
    context.fillText(this.text, this.posX, this.posY);
    context.closePath();
  }

  update(context) {
    // Actualizar posición
    this.posX += this.dx;
    this.posY += this.dy;

    // Colisión con bordes: invertir dirección
    if (this.posX + this.radius > canvas.width) {
      this.posX = canvas.width - this.radius;
      this.dx = -this.dx;
    } else if (this.posX - this.radius < 0) {
      this.posX = this.radius;
      this.dx = -this.dx;
    }

    if (this.posY + this.radius > canvas.height) {
      this.posY = canvas.height - this.radius;
      this.dy = -this.dy;
    } else if (this.posY - this.radius < 0) {
      this.posY = this.radius;
      this.dy = -this.dy;
    }

    // dibujar después de actualizar
    this.draw(context);
  }

  // Restaurar color original si no está colisionando
  restoreColorIfNeeded() {
    if (!this.isColliding && this.color !== this.originalColor) {
      this.color = this.originalColor;
    }
  }
}

// Array de círculos
let circles = [];

// Generar N círculos (manteniendo la lógica del código original)
function generateCircles(n) {
  circles = [];
  for (let i = 0; i < n; i++) {
    let radius = Math.random() * 30 + 20; // radio 20 - 50
    let x = Math.random() * (canvas.width - radius * 2) + radius;
    let y = Math.random() * (canvas.height - radius * 2) + radius;
    // color aleatorio (asegurar 6 dígitos hex)
    let color = '#' + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
    let speed = Math.random() * 4 + 1; // velocidad entre 1 y 5
    let text = `C${i + 1}`;
    circles.push(new Circle(x, y, radius, color, text, speed));
  }
}

// Detección de colisiones entre pares e interacción
function detectAndResolveCollisions() {
  // Reset collision flags (se setearán si realmente colisionan)
  for (let c of circles) {
    c.isColliding = false;
  }

  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      const A = circles[i];
      const B = circles[j];

      // vector entre centros
      const dx = B.posX - A.posX;
      const dy = B.posY - A.posY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = A.radius + B.radius;

      if (dist < minDist) {
        // Hay colisión
        A.isColliding = true;
        B.isColliding = true;

        // Cambiar a color azul mientras colisionan
        A.color = "#0000FF";
        B.color = "#0000FF";

        // --- Resolver solapamiento (separar) ---
        const overlap = (minDist - dist);
        // evitar división por cero
        const nx = dist === 0 ? (Math.random() - 0.5) : dx / dist;
        const ny = dist === 0 ? (Math.random() - 0.5) : dy / dist;

        // Mover cada uno la mitad del overlap en sentido opuesto
        const sepX = nx * (overlap / 2);
        const sepY = ny * (overlap / 2);
        A.posX -= sepX;
        A.posY -= sepY;
        B.posX += sepX;
        B.posY += sepY;

        // --- Rebotar: intercambiar velocidades proyectadas sobre la normal ---
        // Proyección de velocidades en la normal
        const vAx = A.dx;
        const vAy = A.dy;
        const vBx = B.dx;
        const vBy = B.dy;

        // Velocidades a lo largo de la normal
        const vAAlong = vAx * nx + vAy * ny;
        const vBAlong = vBx * nx + vBy * ny;

        // Intercambiar las componentes normales (aprox. colisión elástica igual masa)
        const vAAlongAfter = vBAlong;
        const vBAlongAfter = vAAlong;

        // Componentes tangenciales (perpendiculares a normal)
        const tx = -ny;
        const ty = nx;
        const vATanX = vAx - vAAlong * nx;
        const vATanY = vAy - vAAlong * ny;
        const vBTanX = vBx - vBAlong * nx;
        const vBTanY = vBy - vBAlong * ny;

        // Reconstruir velocidades: nueva normal + misma tangencial
        A.dx = vATanX + vAAlongAfter * nx;
        A.dy = vATanY + vAAlongAfter * ny;
        B.dx = vBTanX + vBAlongAfter * nx;
        B.dy = vBTanY + vBAlongAfter * ny;

        // Para estabilidad, limitar velocidad máxima razonable
        const maxSpeed = 8;
        const clampSpeed = (c) => {
          const s = Math.sqrt(c.dx * c.dx + c.dy * c.dy);
          if (s > maxSpeed) {
            c.dx = (c.dx / s) * maxSpeed;
            c.dy = (c.dy / s) * maxSpeed;
          }
        };
        clampSpeed(A);
        clampSpeed(B);
      }
    }
  }

  // Restaurar color para los que ya no colisionan
  for (let c of circles) {
    if (!c.isColliding) {
      c.restoreColorIfNeeded();
    }
  }
}

// Animación principal
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Primero detectar/resolver colisiones
  detectAndResolveCollisions();

  // Actualizar y dibujar
  for (let c of circles) {
    c.update(ctx);
  }

  requestAnimationFrame(animate);
}

// Inicio
generateCircles(15);
animate();

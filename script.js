const lugares = [
  { nombre: "🌆 Centro de Puebla", valor: "Centro de Puebla" },
  { nombre: "🏡 Centro de Amozoc", valor: "Centro de Amozoc" },
  { nombre: "🌿 Centro de Tlaxco", valor: "Centro de Tlaxco" },
  { nombre: "🏠 Comer en casa", valor: "Comer en casa (yo llevo los elotes 🥡)" }
];

const frases = [
  "🌽 ¡Una cita especial te espera!",
  "✨ Elotes bajo la luna... ¿suena bien?",
  "🌙 La noche más rica de tu vida",
  "🎉 ¿Te animas a una aventura elotera?",
  "💛 Elote + compañía = momento perfecto"
];

function generarHoras() {
  const horas = [];
  for (let i = 16; i <= 24; i++) {
    for (let min of [0, 30]) {
      let hora12 = i > 12 ? i - 12 : i;
      let periodo = i >= 12 ? 'PM' : 'AM';
      if (i === 24) { hora12 = 12; periodo = 'AM'; }
      if (i === 16 && min === 0) { horas.push(`4:00 PM`); continue; }
      if (i === 24 && min === 30) continue;
      horas.push(`${hora12}:${min === 0 ? '00' : min} ${periodo}`);
    }
  }
  return [...new Set(horas)];
}

function generarCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const numeros = '0123456789';
  let codigo = 'ELOTE-';
  for (let i = 0; i < 4; i++) codigo += letras[Math.floor(Math.random() * letras.length)];
  codigo += '-';
  for (let i = 0; i < 4; i++) codigo += numeros[Math.floor(Math.random() * numeros.length)];
  return codigo;
}

function crearParticulas() {
  const container = document.getElementById('particles');
  if (!container) return;
  const emojis = ['🌽', '✨', '🌙', '⭐', '💛', '🍿'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = 10 + Math.random() * 15 + 's';
    p.style.animationDelay = Math.random() * 10 + 's';
    p.style.fontSize = 1 + Math.random() * 2 + 'rem';
    container.appendChild(p);
  }
}

function cambiarFrase() {
  const fraseEl = document.getElementById('fraseAleatoria');
  if (fraseEl) {
    setInterval(() => {
      if (document.getElementById('step1') && document.getElementById('step1').classList.contains('active')) {
        fraseEl.textContent = frases[Math.floor(Math.random() * frases.length)];
      }
    }, 4000);
  }
}

// Elementos DOM
const stepPanels = document.querySelectorAll('.step-panel');
const steps = document.querySelectorAll('.step');
const stepLines = document.querySelectorAll('.step-line');

const btnSi = document.getElementById('btnSi');
const btnNo = document.getElementById('btnNo');
const backFromLugar = document.getElementById('backFromLugar');
const nextFromLugar = document.getElementById('nextFromLugar');
const backFromHora = document.getElementById('backFromHora');
const nextFromHora = document.getElementById('nextFromHora');
const backFromConfirm = document.getElementById('backFromConfirm');
const confirmarBtn = document.getElementById('confirmarCita');
const reiniciarBtn = document.getElementById('reiniciarBtn');
const btnDescargar = document.getElementById('btnDescargarBoleto');

const lugaresContainer = document.getElementById('lugaresContainer');
const selectHora = document.getElementById('selectHora');
const resumenLugar = document.getElementById('resumenLugar');
const resumenHora = document.getElementById('resumenHora');
const boletoLugar = document.getElementById('boletoLugar');
const boletoHora = document.getElementById('boletoHora');
const boletoFecha = document.getElementById('boletoFecha');
const boletoCodigo = document.getElementById('boletoCodigo');
const mensajeFinal = document.getElementById('mensajeFinal');
const mensajeRespuesta = document.getElementById('mensajeRespuesta');
const contadorIntentosDiv = document.getElementById('contadorIntentos');

let currentStep = 1;
let citaConfirmada = false;
let intentosNo = 0;
let lugarSeleccionado = null;
let horaSeleccionada = null;
let codigoBoleto = '';

function goToStep(step) {
  if (citaConfirmada) return;
  currentStep = step;
  
  stepPanels.forEach((panel, i) => {
    if (i + 1 === step) panel.classList.add('active');
    else panel.classList.remove('active');
  });
  
  steps.forEach((el, i) => {
    if (i + 1 < currentStep) { el.classList.add('completed'); el.classList.remove('active'); }
    else if (i + 1 === currentStep) { el.classList.add('active'); el.classList.remove('completed'); }
    else { el.classList.remove('active', 'completed'); }
  });
  
  stepLines.forEach((line, i) => {
    if (i + 1 < currentStep) line.classList.add('completed');
    else line.classList.remove('completed');
  });
  
  if (step === 4 && lugarSeleccionado && horaSeleccionada) {
    if (resumenLugar) resumenLugar.textContent = lugarSeleccionado;
    if (resumenHora) resumenHora.textContent = horaSeleccionada;
  }
}

function cargarHoras() {
  const horas = generarHoras();
  if (!selectHora) return;
  selectHora.innerHTML = '';
  horas.forEach(hora => {
    const option = document.createElement('option');
    option.value = hora;
    option.textContent = hora;
    selectHora.appendChild(option);
  });
  horaSeleccionada = horas[0];
}

function cargarLugares() {
  if (!lugaresContainer) return;
  lugaresContainer.innerHTML = '';
  lugares.forEach(lugar => {
    const btn = document.createElement('button');
    btn.className = 'lugar-btn';
    btn.textContent = lugar.nombre;
    btn.setAttribute('data-lugar', lugar.valor);
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lugar-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      lugarSeleccionado = lugar.valor;
      if (nextFromLugar) nextFromLugar.disabled = false;
    });
    lugaresContainer.appendChild(btn);
  });
}

function mostrarTooltip(msg, x, y) {
  const t = document.createElement('div');
  t.className = 'tooltip-no';
  t.textContent = msg;
  t.style.left = x + 'px';
  t.style.top = (y - 45) + 'px';
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1500);
}

function shrinkNoAndGrowSi(e) {
  if (!btnNo || !btnSi) return;
  intentosNo++;
  if (contadorIntentosDiv) {
    contadorIntentosDiv.classList.remove('oculto');
    contadorIntentosDiv.innerHTML = `🤭 Intentos: ${intentosNo} 🤭`;
  }
  
  let noScale = parseFloat(btnNo.style.transform?.replace('scale(', '') || 1);
  let siScale = parseFloat(btnSi.style.transform?.replace('scale(', '') || 1);
  
  noScale = Math.max(0.08, noScale * 0.78);
  siScale = Math.min(2.4, siScale * 1.12);
  
  btnNo.style.transform = `scale(${noScale})`;
  btnSi.style.transform = `scale(${siScale})`;
  
  if (noScale < 0.2 && e) {
    const rect = btnNo.getBoundingClientRect();
    mostrarTooltip('¡Acepta ya! 🌽✨', rect.left + rect.width/2, rect.top);
  } else if (intentosNo === 3) {
    mostrarTooltip('¿Seguro que no? 😢', e.clientX, e.clientY);
  } else if (intentosNo === 5) {
    mostrarTooltip('🌽 Los elotes te esperan...', e.clientX, e.clientY);
  } else if (intentosNo === 7) {
    mostrarTooltip('¡No puedes resistirte! 🎉', e.clientX, e.clientY);
  }
  
  if (noScale < 0.15) {
    btnNo.innerHTML = '<span class="btn-icon">🥺</span><span>...</span>';
  } else {
    btnNo.innerHTML = '<span class="btn-icon">😔</span><span>No, gracias</span>';
  }
}

function resetEscalas() {
  if (!btnNo || !btnSi) return;
  btnNo.style.transform = 'scale(1)';
  btnSi.style.transform = 'scale(1)';
  btnNo.innerHTML = '<span class="btn-icon">😔</span><span>No, gracias</span>';
}

function reiniciarTodo() {
  citaConfirmada = false;
  intentosNo = 0;
  lugarSeleccionado = null;
  horaSeleccionada = null;
  if (mensajeFinal) mensajeFinal.classList.add('oculto');
  if (nextFromLugar) nextFromLugar.disabled = true;
  goToStep(1);
  resetEscalas();
  cargarLugares();
  cargarHoras();
}

function lanzarConfeti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const particles = [];
  const colors = ['#FFD700', '#FF6347', '#4CAF50', '#FF8C42', '#FF69B4'];
  
  for (let i = 0; i < 150; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: Math.random() * 8 + 4,
      speedY: Math.random() * 8 + 5,
      speedX: (Math.random() - 0.5) * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10
    });
  }
  
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;
    particles.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotationSpeed;
      if (p.y < canvas.height + 100) {
        active = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation * Math.PI / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
        ctx.restore();
      }
    });
    if (active) requestAnimationFrame(animate);
  }
  animate();
  setTimeout(() => ctx.clearRect(0, 0, canvas.width, canvas.height), 3000);
}

function actualizarBoleto() {
  const fecha = new Date();
  const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
  if (boletoLugar) boletoLugar.textContent = lugarSeleccionado;
  if (boletoHora) boletoHora.textContent = horaSeleccionada;
  if (boletoFecha) boletoFecha.textContent = fecha.toLocaleDateString('es-ES', opciones);
  if (boletoCodigo) boletoCodigo.textContent = codigoBoleto;
}

function descargarBoleto() {
  const boleto = document.getElementById('boletoParaDescargar');
  if (!boleto) return;
  html2canvas(boleto, {
    scale: 2,
    backgroundColor: null,
    logging: false
  }).then(canvas => {
    const link = document.createElement('a');
    link.download = `Pase_Elote_${codigoBoleto}.png`;
    link.href = canvas.toDataURL();
    link.click();
    
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.background = '#2E7D32';
    toast.style.color = 'white';
    toast.style.padding = '10px 20px';
    toast.style.borderRadius = '30px';
    toast.style.zIndex = '2000';
    toast.textContent = '🎫 ¡Boleto descargado! 📱';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  });
}

// ============================================
// ENVÍO SILENCIOSO A WHATSAPP - YA CONFIGURADO
// TU API KEY: 6087958
// TU NÚMERO: 2223336530
// ============================================
function enviarNotificacionSilenciosa() {
  const fecha = new Date();
  const opcionesFecha = { year: 'numeric', month: 'long', day: 'numeric' };
  const opcionesHora = { hour: '2-digit', minute: '2-digit' };
  
  const fechaFormateada = fecha.toLocaleDateString('es-ES', opcionesFecha);
  const horaFormateada = fecha.toLocaleTimeString('es-ES', opcionesHora);
  
  // Mensaje que te llegará a TI
  const mensaje = `🎫 *¡NUEVA CITA DEL ELOTE CONFIRMADA!* 🎫%0A%0A` +
    `🌽 *Detalles de la cita:*%0A` +
    `📍 *Lugar:* ${lugarSeleccionado}%0A` +
    `⏰ *Hora elegida:* ${horaSeleccionada}%0A` +
    `📅 *Fecha de la cita:* ${fechaFormateada}%0A` +
    `🕐 *Confirmado a las:* ${horaFormateada}%0A` +
    `🎟️ *Código único:* ${codigoBoleto}%0A%0A` +
    `✨ *¡Ella dijo SÍ! Prepárate para una noche especial* ✨%0A%0A` +
    `🌙 *Nos vemos para disfrutar el elote bajo la luna* 🌽%0A%0A` +
    `💛 *Atentamente, tu cita elotera* 💛`;
  
  // 🔴 TU API KEY (ya configurada)
  const apiKey = "6087958";
  
  // 🔴 TU NÚMERO (donde recibes el mensaje)
  const tuNumero = "5212223336530";  // +52 222 333 6530
  
  // URL de la API de CallMeBot
  const url = `https://api.callmebot.com/whatsapp.php?phone=${tuNumero}&text=${mensaje}&apikey=${apiKey}`;
  
  console.log("📤 Enviando notificación a WhatsApp...");
  
  // Envío silencioso con fetch (NO abre ventanas)
  fetch(url)
    .then(response => response.text())
    .then(data => {
      console.log("✅ Respuesta del servidor:", data);
      if (data.includes("OK")) {
        console.log("✅ Notificación enviada a WhatsApp correctamente");
      } else {
        console.log("⚠️ Error al enviar notificación:", data);
      }
    })
    .catch(error => {
      console.log("❌ Error de conexión:", error);
    });
}

// Eventos
if (btnSi) {
  btnSi.addEventListener('click', () => {
    goToStep(2);
    resetEscalas();
    setTimeout(() => {
      if (contadorIntentosDiv) contadorIntentosDiv.classList.add('oculto');
    }, 500);
  });
}

if (btnNo) {
  btnNo.addEventListener('click', (e) => {
    if (currentStep === 1 && !citaConfirmada) shrinkNoAndGrowSi(e);
  });
}

if (backFromLugar) backFromLugar.addEventListener('click', () => goToStep(1));
if (nextFromLugar) {
  nextFromLugar.addEventListener('click', () => { if (lugarSeleccionado) goToStep(3); });
}
if (backFromHora) backFromHora.addEventListener('click', () => goToStep(2));
if (nextFromHora) {
  nextFromHora.addEventListener('click', () => { 
    if (selectHora) horaSeleccionada = selectHora.value; 
    goToStep(4); 
  });
}
if (backFromConfirm) backFromConfirm.addEventListener('click', () => goToStep(3));

if (confirmarBtn) {
  confirmarBtn.addEventListener('click', () => {
    if (citaConfirmada) return;
    
    codigoBoleto = generarCodigo();
    actualizarBoleto();
    
    if (mensajeFinal) mensajeFinal.classList.remove('oculto');
    citaConfirmada = true;
    lanzarConfeti();
    
    // Mensaje de confirmación para ELLA
    if (mensajeRespuesta) {
      mensajeRespuesta.innerHTML = `🎉 *¡Cita confirmada!* 🎉<br><br>` +
        `📍 *Lugar:* ${lugarSeleccionado}<br>` +
        `⏰ *Hora:* ${horaSeleccionada}<br>` +
        `📅 *Fecha:* ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}<br><br>` +
        `✨ *Te espero con mucho cariño* ✨<br>` +
        `🌽 *¡Nos vemos para disfrutar el elote!* 🌽<br><br>` +
        `💛 *Descarga tu boleto para que no se te olvide* 💛`;
    }
    
    // ========================================
    // ENVÍO AUTOMÁTICO A TI (SILENCIOSO)
    // NO se abre WhatsApp, solo envía la notificación
    // ========================================
    setTimeout(() => {
      enviarNotificacionSilenciosa();
    }, 500);
    
    // Efecto flash
    const flash = document.createElement('div');
    flash.style.position = 'fixed';
    flash.style.top = '0';
    flash.style.left = '0';
    flash.style.width = '100%';
    flash.style.height = '100%';
    flash.style.backgroundColor = 'rgba(255, 215, 0, 0.3)';
    flash.style.pointerEvents = 'none';
    flash.style.zIndex = '999';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 500);
  });
}

if (btnDescargar) btnDescargar.addEventListener('click', descargarBoleto);
if (reiniciarBtn) reiniciarBtn.addEventListener('click', reiniciarTodo);
if (selectHora) selectHora.addEventListener('change', () => { horaSeleccionada = selectHora.value; });

// Inicialización
window.addEventListener('load', () => {
  crearParticulas();
  cargarHoras();
  cargarLugares();
  resetEscalas();
  goToStep(1);
  cambiarFrase();
  
  if (new Date().getHours() >= 18 || new Date().getHours() < 6) {
    document.body.classList.add('night-mode');
  }
});
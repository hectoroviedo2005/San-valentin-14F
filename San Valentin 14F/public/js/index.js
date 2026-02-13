/* --- VARIABLES GLOBALES --- */
const s1 = document.getElementById("screen1");
const s2 = document.getElementById("screen2");
const s3 = document.getElementById("screen3");
const finger = document.getElementById("finger");
const bgMusic = document.getElementById("bgMusic");
const stampSound = document.getElementById("stampSound");

let scanTimer; // Para el temporizador de la huella

/* --- 1. INICIAR LA APP --- */
function start() {
    const name1 = document.getElementById("name1").value.trim();
    const name2 = document.getElementById("name2").value.trim();

    if (!name1 || !name2) {
        alert("¡Por favor, escriban ambos nombres! ✍️");
        return;
    }

    // Intentar reproducir música (requiere interacción del usuario)
    bgMusic.volume = 0.5;
    bgMusic.play().catch(e => console.log("El navegador bloqueó el audio automático"));

    // Poner nombres en la pantalla final (HTML)
    document.getElementById("certName1").innerText = name1;
    document.getElementById("certName2").innerText = name2;

    // Cambiar pantalla
    s1.classList.remove("active");
    s2.classList.add("active");
}

/* --- 2. LÓGICA DEL ESCÁNER (HUELLA) --- */
// Funciona para Mouse (PC) y Touch (Celular)

// Eventos al presionar
finger.addEventListener("mousedown", startScan);
finger.addEventListener("touchstart", startScan, { passive: false });

// Eventos al soltar
finger.addEventListener("mouseup", stopScan);
finger.addEventListener("mouseleave", stopScan);
finger.addEventListener("touchend", stopScan);

function startScan(e) {
    if(e.type === 'touchstart') e.preventDefault(); // Evita scroll en celular
    
    finger.classList.add("scanning"); // Activa animación CSS (si la tienes)
    finger.style.transform = "scale(0.95)"; // Efecto de presión

    // Esperar 2 segundos para validar
    scanTimer = setTimeout(validateSuccess, 2000); 
}

function stopScan() {
    finger.classList.remove("scanning");
    finger.style.transform = "scale(1)";
    clearTimeout(scanTimer); // Cancela si suelta antes de tiempo
}

function validateSuccess() {
    // 1. Vibración de éxito
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);

    // 2. Sonido de Sello
    stampSound.play();

    // 3. Cambiar pantalla
    s2.classList.remove("active");
    s3.classList.add("active");

    // 4. Mostrar fecha actual
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById("date").innerText = new Date().toLocaleDateString('es-ES', options);

    // 5. Animación del Sello "VALIDADO"
    const stamp = document.getElementById("stamp");
    stamp.style.opacity = "1";
    stamp.style.animation = "stampSlam 0.5s forwards"; // Asegúrate de tener esta keyframe en CSS
}

/* --- 3. FIRMA DIGITAL (CANVAS) --- */
const canvas = document.getElementById("signature");
const ctx = canvas.getContext("2d");
let drawing = false;

// Configuración del trazo
ctx.lineWidth = 2;
ctx.lineCap = "round";
ctx.strokeStyle = "#000";

// Eventos Mouse
canvas.addEventListener("mousedown", (e) => { drawing = true; ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); });
canvas.addEventListener("mouseup", () => { drawing = false; });
canvas.addEventListener("mousemove", draw);

// Eventos Touch (Celular) - IMPORTANTE
canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    drawing = true;
    ctx.beginPath();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
}, { passive: false });

canvas.addEventListener("touchend", () => { drawing = false; });
canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (!drawing) return;
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    ctx.stroke();
}, { passive: false });

function draw(e) {
    if (!drawing) return;
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
}

/* --- 4. GENERAR PDF PREMIUM --- */
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    
    // Crear documento horizontal (Landscape)
    const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
    });

    // --- DATOS ---
    // Capitalizar nombres (ej: "juan" -> "Juan")
    const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    
    let n1 = document.getElementById("certName1").innerText;
    let n2 = document.getElementById("certName2").innerText;
    
    // Limpieza básica y formato
    n1 = n1.split(" ").map(capitalize).join(" ");
    n2 = n2.split(" ").map(capitalize).join(" ");
    
    const dateText = document.getElementById("date").innerText;

    // --- DISEÑO ---
    
    // 1. Fondo Color Crema Suave
    doc.setFillColor(255, 250, 240);
    doc.rect(0, 0, 297, 210, "F");

    // 2. Marco Doble Dorado
    doc.setDrawColor(218, 165, 32); // Dorado
    doc.setLineWidth(5);
    doc.rect(10, 10, 277, 190); // Marco grueso
    doc.setLineWidth(1);
    doc.rect(15, 15, 267, 180); // Marco fino

    // 3. Texto Principal
    doc.setTextColor(50, 50, 50);
    
    // Título
    doc.setFont("times", "bold");
    doc.setFontSize(36);
    doc.text("Certificado de Amor", 148.5, 45, { align: "center" });

    // Subtítulo
    doc.setFont("times", "normal");
    doc.setFontSize(16);
    doc.text("Se certifica solemnemente que la unión entre", 148.5, 70, { align: "center" });

    // 4. LOS NOMBRES (Sin emojis para evitar errores)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(28);
    doc.setTextColor(0, 0, 0);
    doc.text(`${n1}  &  ${n2}`, 148.5, 95, { align: "center" });

    // Línea decorativa bajo nombres
    doc.setDrawColor(218, 165, 32);
    doc.setLineWidth(0.5);
    doc.line(70, 102, 227, 102);

    // Texto legal
    doc.setFont("times", "italic");
    doc.setFontSize(14);
    doc.setTextColor(80, 80, 80);
    doc.text("Han entrelazado sus caminos bajo un juramento de", 148.5, 115, { align: "center" });
    doc.text("lealtad, compañerismo y amor incondicional.", 148.5, 122, { align: "center" });

    // Fecha
    doc.setFont("times", "normal");
    doc.setFontSize(12);
    doc.text(dateText, 148.5, 145, { align: "center" });

    // 5. Sello "VALIDADO"
    doc.setTextColor(180, 0, 0); // Rojo oscuro
    doc.setFont("courier", "bold");
    doc.setFontSize(50);
    
    // Rotación del texto (truco avanzado jsPDF)
    doc.saveGraphicsState();
    doc.setGState(new doc.GState({ opacity: 0.6 })); // Transparencia
    doc.text("VALIDADO", 200, 130, { align: "center", angle: 25 });
    doc.restoreGraphicsState();

    // 6. Espacio para Firma (Dibujada o vacía)
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(1);
    doc.line(110, 175, 190, 175);
    doc.setFont("times", "normal");
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text("Firma Autorizada", 148.5, 180, { align: "center" });

    // 7. Descargar
    doc.save("Certificado_Oficial.pdf");
}

/* --- 5. COMPARTIR WHATSAPP --- */
function share() {
    const text = "¡Nos acabamos de casar digitalmente! 💍❤️ Tenemos nuestro certificado oficial.";
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}
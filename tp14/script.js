// ===== VARIABLES GLOBALES =====
let qrInstance = null;

// ===== FUNCIONES PRINCIPALES =====

/**
 * Genera un código QR basado en los datos ingresados por el usuario
 */
function generateQR() {
    // Obtener valores de los elementos del DOM
    const link = document.getElementById('link').value.trim();
    const color = document.getElementById('color').value;
    const size = parseInt(document.getElementById('size').value);
    
    // Validar que se haya ingresado una URL
    if (!link) {
        showAlert("⚠️ Por favor, ingresá una URL válida para generar el código QR.", "warning");
        document.getElementById('link').focus();
        return;
    }
    
    // Validar formato básico de URL
    if (!isValidURL(link)) {
        showAlert("❌ La URL ingresada no tiene un formato válido. Asegurate de incluir http:// o https://", "error");
        document.getElementById('link').focus();
        return;
    }
    
    try {
        // Limpiar QR previo
        clearPreviousQR();
        
        // Mostrar mensaje de generación
        showLoadingState();
        
        // Generar nuevo código QR
        qrInstance = new QRCode(document.getElementById('qrcode'), {
            text: link,
            width: size,
            height: size,
            colorDark: color,
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H // Alta corrección de errores
        });
        
        // Mostrar sección de descarga después de un breve delay
        setTimeout(() => {
            document.getElementById('downloadSection').style.display = 'block';
            showAlert("✅ ¡Código QR generado exitosamente! Probalo con tu celular.", "success");
        }, 500);
        
    } catch (error) {
        console.error('Error al generar QR:', error);
        showAlert("❌ Hubo un error al generar el código QR. Intentá nuevamente.", "error");
    }
}

/**
 * Descarga el código QR como imagen PNG
 */
function downloadQR() {
    // Buscar la imagen o canvas del QR
    const img = document.querySelector('#qrcode img') || document.querySelector('#qrcode canvas');
    
    if (!img) {
        showAlert("⚠️ Primero generá un código QR antes de descargarlo.", "warning");
        return;
    }
    
    try {
        let dataUrl;
        
        // Convertir canvas a PNG o usar src de imagen
        if (img.tagName.toLowerCase() === 'canvas') {
            dataUrl = img.toDataURL("image/png");
        } else {
            dataUrl = img.src;
        }
        
        // Crear elemento de descarga temporal
        const downloadLink = document.createElement('a');
        const fileName = generateFileName();
        
        downloadLink.href = dataUrl;
        downloadLink.download = fileName;
        downloadLink.style.display = 'none';
        
        // Agregar al DOM, hacer clic y remover
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        
        showAlert(`📥 Código QR descargado como ${fileName}`, "success");
        
    } catch (error) {
        console.error('Error al descargar QR:', error);
        showAlert("❌ Error al descargar el código QR. Intentá nuevamente.", "error");
    }
}

// ===== FUNCIONES AUXILIARES =====

/**
 * Valida si una URL tiene formato correcto
 * @param {string} url - URL a validar
 * @returns {boolean} - True si es válida
 */
function isValidURL(url) {
    try {
        new URL(url);
        return true;
    } catch {
        // Si no tiene protocolo, intentar con https://
        try {
            new URL('https://' + url);
            return true;
        } catch {
            return false;
        }
    }
}

/**
 * Limpia el código QR previo del contenedor
 */
function clearPreviousQR() {
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = "";
    document.getElementById('downloadSection').style.display = 'none';
}

/**
 * Muestra estado de carga mientras se genera el QR
 */
function showLoadingState() {
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = `
        <div style="padding: 2rem; color: #666;">
            <div style="font-size: 2rem; margin-bottom: 1rem;">⏳</div>
            <p>Generando código QR...</p>
        </div>
    `;
}

/**
 * Genera un nombre de archivo único para la descarga
 * @returns {string} - Nombre del archivo
 */
function generateFileName() {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    return `codigo_qr_${timestamp}.png`;
}

/**
 * Muestra alertas al usuario
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo de alerta (success, warning, error)
 */
function showAlert(message, type = 'info') {
    // Crear elemento de alerta
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Estilos de la alerta
    Object.assign(alert.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '1rem 1.5rem',
        borderRadius: '10px',
        color: 'white',
        fontWeight: '600',
        zIndex: '10000',
        maxWidth: '400px',
        wordWrap: 'break-word',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        animation: 'slideIn 0.3s ease-out'
    });
    
    // Colores según tipo
    const colors = {
        success: '#28a745',
        warning: '#ffc107',
        error: '#dc3545',
        info: '#17a2b8'
    };
    
    alert.style.backgroundColor = colors[type] || colors.info;
    
    // Agregar al DOM
    document.body.appendChild(alert);
    
    // Remover después de 4 segundos
    setTimeout(() => {
        if (alert.parentNode) {
            alert.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 300);
        }
    }, 4000);
}

// ===== EVENT LISTENERS =====

/**
 * Inicialización cuando el DOM esté listo
 */
document.addEventListener('DOMContentLoaded', function() {
    // Event listener para generar QR con Enter en el input
    document.getElementById('link').addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            generateQR();
        }
    });
    
    // Event listener para validar URL en tiempo real
    document.getElementById('link').addEventListener('input', function() {
        const input = this;
        const value = input.value.trim();
        
        if (value && !isValidURL(value)) {
            input.style.borderColor = '#dc3545';
            input.style.boxShadow = '0 0 0 3px rgba(220, 53, 69, 0.1)';
        } else {
            input.style.borderColor = '#e1e5e9';
            input.style.boxShadow = 'none';
        }
    });
    
    // Agregar animaciones CSS dinámicamente
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    console.log('🚀 Generador de QR inicializado correctamente');
});

// ===== FUNCIONES DE UTILIDAD ADICIONALES =====

/**
 * Copia el texto del código QR al portapapeles
 */
function copyQRText() {
    const link = document.getElementById('link').value.trim();
    if (link) {
        navigator.clipboard.writeText(link).then(() => {
            showAlert("📋 URL copiada al portapapeles", "success");
        }).catch(() => {
            showAlert("❌ No se pudo copiar la URL", "error");
        });
    }
}

/**
 * Función para previsualizar el QR antes de generar
 */
function previewQR() {
    const link = document.getElementById('link').value.trim();
    if (link && isValidURL(link)) {
        showAlert(`🔍 Vista previa: ${link.substring(0, 50)}${link.length > 50 ? '...' : ''}`, "info");
    }
}
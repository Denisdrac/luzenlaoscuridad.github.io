# 📱 Captura de Datos de Dispositivo Móvil

Aplicación web diseñada para recolectar y analizar información de dispositivos móviles a través del navegador. Desarrollada como herramienta de apoyo para investigación académica (tesis universitaria).

## Características

La aplicación captura los siguientes datos del dispositivo:

| Categoría | Datos Recolectados |
|---|---|
| **Dispositivo** | User Agent, plataforma, idioma, núcleos CPU, RAM, soporte táctil, sistema operativo |
| **Pantalla** | Resolución, profundidad de color, DPR, orientación, preferencias de color/contraste |
| **Batería** | Nivel, estado de carga, tiempo restante (Battery API) |
| **Red** | Tipo de conexión, velocidad, RTT, ahorro de datos (Network Information API) |
| **Geolocalización** | Latitud, longitud, altitud, precisión, velocidad (Geolocation API) |
| **Sensores** | Acelerómetro, giroscopio, magnetómetro, luz ambiental, proximidad |
| **Multimedia** | Cámaras, micrófonos, altavoces, WebRTC, reconocimiento de voz |
| **Almacenamiento** | Cuota disponible, LocalStorage, IndexedDB, Cache API, Service Workers |
| **Rendimiento** | Tiempos de carga, memoria JS, Web Workers, WebAssembly |
| **Navegador** | WebGL, Bluetooth, USB, NFC, GPU, APIs soportadas |

## Uso

### Opción 1: Abrir directamente
Simplemente abre `index.html` en un navegador web (preferiblemente desde un dispositivo móvil).

### Opción 2: Servidor local
```bash
# Con Python 3
python3 -m http.server 8080

# Con Node.js (si tienes npx)
npx serve .
```

Luego accede a `http://localhost:8080` desde tu dispositivo.

### Opción 3: Despliegue en GitHub Pages
1. Sube el repositorio a GitHub
2. Ve a Settings → Pages
3. Selecciona la rama `main` y carpeta raíz
4. Accede desde cualquier dispositivo con la URL proporcionada

## Exportación de Datos

La aplicación permite exportar los datos capturados en dos formatos:

- **JSON**: Formato estructurado ideal para procesamiento programático
- **CSV**: Compatible con Excel, Google Sheets y herramientas estadísticas

## Historial

Cada captura se guarda automáticamente en el historial local del navegador (máximo 20 capturas), permitiendo comparar datos entre sesiones.

## Privacidad

- Todos los datos se procesan **localmente** en el navegador
- **No se envían datos** a ningún servidor externo
- El historial se almacena en `localStorage` del dispositivo
- La geolocalización requiere consentimiento explícito del usuario

## Tecnologías

- HTML5
- CSS3 (diseño responsive)
- JavaScript vanilla (sin dependencias externas)
- Web APIs del navegador

## APIs del Navegador Utilizadas

- [Battery Status API](https://developer.mozilla.org/es/docs/Web/API/Battery_Status_API)
- [Network Information API](https://developer.mozilla.org/es/docs/Web/API/Network_Information_API)
- [Geolocation API](https://developer.mozilla.org/es/docs/Web/API/Geolocation_API)
- [MediaDevices API](https://developer.mozilla.org/es/docs/Web/API/MediaDevices)
- [Storage API](https://developer.mozilla.org/es/docs/Web/API/Storage_API)
- [Performance API](https://developer.mozilla.org/es/docs/Web/API/Performance_API)
- [WebGL API](https://developer.mozilla.org/es/docs/Web/API/WebGL_API)
- [Generic Sensor API](https://developer.mozilla.org/en-US/docs/Web/API/Sensor_APIs)

## Compatibilidad

La aplicación funciona en navegadores modernos. Algunas APIs tienen soporte limitado:

| Navegador | Soporte |
|---|---|
| Chrome (Android) | Completo |
| Safari (iOS) | Parcial (Battery API no disponible) |
| Firefox (Android) | Parcial |
| Samsung Internet | Completo |

## Licencia

Proyecto académico — uso libre para fines educativos.

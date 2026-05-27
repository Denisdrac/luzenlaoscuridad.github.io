(function () {
    'use strict';

    var capturedData = {};
    var captureHistory = JSON.parse(localStorage.getItem('captureHistory') || '[]');

    // DOM elements
    var btnCapture = document.getElementById('btn-capture');
    var btnExportJson = document.getElementById('btn-export-json');
    var btnExportCsv = document.getElementById('btn-export-csv');
    var statusBar = document.getElementById('status-bar');
    var statusText = statusBar.querySelector('.status-text');
    var progressFill = statusBar.querySelector('.progress-fill');
    var resultsContainer = document.getElementById('results');

    // Initialize
    initToggleSections();
    renderHistory();

    // Event listeners
    btnCapture.addEventListener('click', startCapture);
    btnExportJson.addEventListener('click', exportJSON);
    btnExportCsv.addEventListener('click', exportCSV);

    // Toggle sections
    function initToggleSections() {
        var headers = document.querySelectorAll('.section-header');
        headers.forEach(function (header) {
            header.addEventListener('click', function () {
                var key = header.getAttribute('data-toggle');
                var content = document.getElementById('content-' + key);
                var section = document.getElementById('section-' + key);
                content.classList.toggle('open');
                section.classList.toggle('collapsed');
            });
        });
    }

    // Progress tracking
    var totalSteps = 10;
    var currentStep = 0;

    function updateProgress(step, message) {
        currentStep = step;
        var pct = Math.round((step / totalSteps) * 100);
        progressFill.style.width = pct + '%';
        statusText.textContent = message;
    }

    // Main capture function
    async function startCapture() {
        capturedData = {};
        currentStep = 0;

        btnCapture.disabled = true;
        btnCapture.textContent = 'Capturando...';
        statusBar.classList.remove('hidden');
        resultsContainer.classList.remove('hidden');

        try {
            updateProgress(1, 'Recopilando información del dispositivo...');
            captureDeviceInfo();

            updateProgress(2, 'Analizando pantalla...');
            captureScreenInfo();

            updateProgress(3, 'Consultando estado de batería...');
            await captureBatteryInfo();

            updateProgress(4, 'Verificando conexión de red...');
            captureNetworkInfo();

            updateProgress(5, 'Solicitando geolocalización...');
            await captureGeolocation();

            updateProgress(6, 'Detectando sensores...');
            captureSensorInfo();

            updateProgress(7, 'Revisando hardware multimedia...');
            await captureMediaDevices();

            updateProgress(8, 'Consultando almacenamiento...');
            await captureStorageInfo();

            updateProgress(9, 'Midiendo rendimiento...');
            capturePerformanceInfo();

            updateProgress(10, 'Analizando navegador...');
            captureBrowserInfo();

            updateProgress(10, 'Captura completada exitosamente.');

            // Save to history
            saveToHistory();

        } catch (err) {
            statusText.textContent = 'Error durante la captura: ' + err.message;
        }

        btnCapture.disabled = false;
        btnCapture.innerHTML = '<span class="btn-icon">🔍</span> Capturar Todos los Datos';
        btnExportJson.disabled = false;
        btnExportCsv.disabled = false;

        // Open all sections
        document.querySelectorAll('.section-content').forEach(function (content) {
            content.classList.add('open');
        });
        document.querySelectorAll('.data-section').forEach(function (section) {
            section.classList.remove('collapsed');
        });
    }

    // =====================
    // DATA CAPTURE MODULES
    // =====================

    function captureDeviceInfo() {
        var data = {};
        var ua = navigator.userAgent;

        data['User Agent'] = ua;
        data['Plataforma'] = navigator.platform || 'No disponible';
        data['Idioma del Sistema'] = navigator.language || 'No disponible';
        data['Idiomas Disponibles'] = (navigator.languages || []).join(', ') || 'No disponible';
        data['Núcleos de CPU'] = navigator.hardwareConcurrency || 'No disponible';
        data['Memoria RAM (GB)'] = navigator.deviceMemory ? navigator.deviceMemory + ' GB' : 'No disponible';
        data['Máximo de Puntos Táctiles'] = navigator.maxTouchPoints || 0;
        data['Soporte Táctil'] = formatSupported('ontouchstart' in window || navigator.maxTouchPoints > 0);
        data['Vendor'] = navigator.vendor || 'No disponible';
        data['Sistema Operativo'] = detectOS(ua);
        data['Tipo de Dispositivo'] = detectDeviceType();
        data['Do Not Track'] = navigator.doNotTrack === '1' ? 'Activado' : 'Desactivado';
        data['Cookies Habilitadas'] = formatSupported(navigator.cookieEnabled);
        data['Java Habilitado'] = formatSupported(navigator.javaEnabled ? navigator.javaEnabled() : false);

        capturedData.device = data;
        renderTable('table-device', data, true);
    }

    function captureScreenInfo() {
        var data = {};
        var screen = window.screen;

        data['Resolución de Pantalla'] = screen.width + ' x ' + screen.height + ' px';
        data['Resolución Disponible'] = screen.availWidth + ' x ' + screen.availHeight + ' px';
        data['Profundidad de Color'] = screen.colorDepth + ' bits';
        data['Profundidad de Pixel'] = screen.pixelDepth + ' bits';
        data['Densidad de Píxeles (DPR)'] = window.devicePixelRatio || 1;
        data['Tamaño de Ventana'] = window.innerWidth + ' x ' + window.innerHeight + ' px';
        data['Tamaño Exterior'] = window.outerWidth + ' x ' + window.outerHeight + ' px';
        data['Orientación'] = screen.orientation ? screen.orientation.type : 'No disponible';
        data['Ángulo de Orientación'] = screen.orientation ? screen.orientation.angle + '°' : 'No disponible';

        var mediaQueries = {
            'Esquema de Color Preferido': window.matchMedia('(prefers-color-scheme: dark)').matches ? 'Oscuro' : 'Claro',
            'Movimiento Reducido': window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Sí' : 'No',
            'Alto Contraste': window.matchMedia('(prefers-contrast: high)').matches ? 'Sí' : 'No'
        };

        Object.keys(mediaQueries).forEach(function (key) {
            data[key] = mediaQueries[key];
        });

        capturedData.screen = data;
        renderTable('table-screen', data, true);
    }

    async function captureBatteryInfo() {
        var data = {};

        if ('getBattery' in navigator) {
            try {
                var battery = await navigator.getBattery();
                var level = Math.round(battery.level * 100);
                var color = level > 50 ? '#16a34a' : level > 20 ? '#f59e0b' : '#dc2626';

                data['Nivel de Batería'] = level + '%';
                data['Indicador Visual'] = createBatteryHTML(level, color);
                data['Cargando'] = battery.charging ? 'Sí ⚡' : 'No';
                data['Tiempo para Carga Completa'] = battery.chargingTime === Infinity
                    ? 'No aplicable'
                    : formatTime(battery.chargingTime);
                data['Tiempo Restante'] = battery.dischargingTime === Infinity
                    ? 'Calculando...'
                    : formatTime(battery.dischargingTime);
                data['API de Batería'] = formatSupported(true);
            } catch (e) {
                data['API de Batería'] = formatUnsupported('Error: ' + e.message);
            }
        } else {
            data['API de Batería'] = formatUnsupported('No soportada en este navegador');
        }

        capturedData.battery = data;
        renderTable('table-battery', data, true);
    }

    function captureNetworkInfo() {
        var data = {};

        data['En Línea'] = formatSupported(navigator.onLine);

        if ('connection' in navigator) {
            var conn = navigator.connection;
            data['Tipo de Conexión'] = conn.effectiveType || 'No disponible';
            data['Velocidad Descendente (Mbps)'] = conn.downlink || 'No disponible';
            data['RTT (ms)'] = conn.rtt || 'No disponible';
            data['Tipo de Red'] = conn.type || 'No disponible';
            data['Ahorro de Datos'] = conn.saveData ? 'Activado' : 'Desactivado';
            data['Velocidad Máx. Descendente'] = conn.downlinkMax ? conn.downlinkMax + ' Mbps' : 'No disponible';
            data['API de Información de Red'] = formatSupported(true);
        } else {
            data['API de Información de Red'] = formatUnsupported('No soportada en este navegador');
        }

        capturedData.network = data;
        renderTable('table-network', data, true);
    }

    async function captureGeolocation() {
        var data = {};

        if ('geolocation' in navigator) {
            try {
                var position = await new Promise(function (resolve, reject) {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: true,
                        timeout: 10000,
                        maximumAge: 0
                    });
                });

                var coords = position.coords;
                data['Latitud'] = coords.latitude.toFixed(6) + '°';
                data['Longitud'] = coords.longitude.toFixed(6) + '°';
                data['Precisión'] = coords.accuracy.toFixed(1) + ' metros';
                data['Altitud'] = coords.altitude !== null ? coords.altitude.toFixed(1) + ' metros' : 'No disponible';
                data['Precisión de Altitud'] = coords.altitudeAccuracy !== null ? coords.altitudeAccuracy.toFixed(1) + ' metros' : 'No disponible';
                data['Velocidad'] = coords.speed !== null ? coords.speed.toFixed(2) + ' m/s' : 'No disponible';
                data['Dirección'] = coords.heading !== null ? coords.heading.toFixed(1) + '°' : 'No disponible';
                data['Marca de Tiempo'] = new Date(position.timestamp).toLocaleString('es-ES');
                data['Permiso'] = '<span class="permission-badge permission-granted">Concedido</span>';
            } catch (err) {
                var errorMsg = 'Error desconocido';
                switch (err.code) {
                    case 1: errorMsg = 'Permiso denegado por el usuario'; break;
                    case 2: errorMsg = 'Posición no disponible'; break;
                    case 3: errorMsg = 'Tiempo de espera agotado'; break;
                }
                data['Estado'] = formatUnsupported(errorMsg);
                data['Permiso'] = '<span class="permission-badge permission-denied">Denegado</span>';
            }
        } else {
            data['API de Geolocalización'] = formatUnsupported('No soportada');
        }

        capturedData.geo = data;
        renderTable('table-geo', data, true);
    }

    function captureSensorInfo() {
        var data = {};

        // DeviceOrientation
        data['API de Orientación'] = formatSupported('DeviceOrientationEvent' in window);

        // DeviceMotion
        data['API de Movimiento'] = formatSupported('DeviceMotionEvent' in window);

        // Accelerometer
        data['Acelerómetro'] = formatSupported('Accelerometer' in window);

        // Gyroscope
        data['Giroscopio'] = formatSupported('Gyroscope' in window);

        // Magnetometer
        data['Magnetómetro'] = formatSupported('Magnetometer' in window);

        // AmbientLightSensor
        data['Sensor de Luz Ambiental'] = formatSupported('AmbientLightSensor' in window);

        // Proximity
        data['Sensor de Proximidad'] = formatSupported('ProximitySensor' in window || 'ondeviceproximity' in window);

        // AbsoluteOrientationSensor
        data['Orientación Absoluta'] = formatSupported('AbsoluteOrientationSensor' in window);

        // RelativeOrientationSensor
        data['Orientación Relativa'] = formatSupported('RelativeOrientationSensor' in window);

        // LinearAccelerationSensor
        data['Aceleración Lineal'] = formatSupported('LinearAccelerationSensor' in window);

        // GravitySensor
        data['Sensor de Gravedad'] = formatSupported('GravitySensor' in window);

        capturedData.sensors = data;
        renderTable('table-sensors', data, true);
    }

    async function captureMediaDevices() {
        var data = {};

        if ('mediaDevices' in navigator && 'enumerateDevices' in navigator.mediaDevices) {
            try {
                var devices = await navigator.mediaDevices.enumerateDevices();
                var audioInputs = devices.filter(function (d) { return d.kind === 'audioinput'; });
                var audioOutputs = devices.filter(function (d) { return d.kind === 'audiooutput'; });
                var videoInputs = devices.filter(function (d) { return d.kind === 'videoinput'; });

                data['Micrófonos Detectados'] = audioInputs.length;
                data['Altavoces Detectados'] = audioOutputs.length;
                data['Cámaras Detectadas'] = videoInputs.length;

                audioInputs.forEach(function (d, i) {
                    data['Micrófono ' + (i + 1)] = d.label || 'Nombre no disponible (sin permisos)';
                });

                videoInputs.forEach(function (d, i) {
                    data['Cámara ' + (i + 1)] = d.label || 'Nombre no disponible (sin permisos)';
                });

                data['getUserMedia'] = formatSupported('getUserMedia' in navigator.mediaDevices);
                data['getDisplayMedia'] = formatSupported('getDisplayMedia' in navigator.mediaDevices);
            } catch (e) {
                data['Error'] = formatUnsupported(e.message);
            }
        } else {
            data['API MediaDevices'] = formatUnsupported('No soportada');
        }

        // Web Audio API
        data['Web Audio API'] = formatSupported('AudioContext' in window || 'webkitAudioContext' in window);

        // WebRTC
        data['WebRTC'] = formatSupported('RTCPeerConnection' in window);

        // Speech Recognition
        data['Reconocimiento de Voz'] = formatSupported('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

        // Speech Synthesis
        data['Síntesis de Voz'] = formatSupported('speechSynthesis' in window);

        // Vibration
        data['API de Vibración'] = formatSupported('vibrate' in navigator);

        capturedData.media = data;
        renderTable('table-media', data, true);
    }

    async function captureStorageInfo() {
        var data = {};

        // Storage estimate
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            try {
                var estimate = await navigator.storage.estimate();
                data['Almacenamiento Usado'] = formatBytes(estimate.usage);
                data['Cuota Disponible'] = formatBytes(estimate.quota);
                var usedPct = ((estimate.usage / estimate.quota) * 100).toFixed(2);
                data['Porcentaje Usado'] = usedPct + '%';
            } catch (e) {
                data['Storage API'] = formatUnsupported(e.message);
            }
        } else {
            data['Storage API'] = formatUnsupported('No soportada');
        }

        // LocalStorage
        data['LocalStorage'] = formatSupported(typeof localStorage !== 'undefined');
        if (typeof localStorage !== 'undefined') {
            data['Items en LocalStorage'] = localStorage.length;
        }

        // SessionStorage
        data['SessionStorage'] = formatSupported(typeof sessionStorage !== 'undefined');

        // IndexedDB
        data['IndexedDB'] = formatSupported('indexedDB' in window);

        // Cache API
        data['Cache API'] = formatSupported('caches' in window);

        // Service Worker
        data['Service Workers'] = formatSupported('serviceWorker' in navigator);

        // Web SQL (deprecated)
        data['Web SQL (Obsoleto)'] = formatSupported('openDatabase' in window);

        // File System Access API
        data['File System Access'] = formatSupported('showOpenFilePicker' in window);

        capturedData.storage = data;
        renderTable('table-storage', data, true);
    }

    function capturePerformanceInfo() {
        var data = {};

        if ('performance' in window) {
            var perf = performance;

            // Navigation timing
            if (perf.timing) {
                var timing = perf.timing;
                var loadTime = timing.loadEventEnd - timing.navigationStart;
                var domReady = timing.domContentLoadedEventEnd - timing.navigationStart;
                var dns = timing.domainLookupEnd - timing.domainLookupStart;
                var tcp = timing.connectEnd - timing.connectStart;

                if (loadTime > 0) data['Tiempo de Carga Total'] = loadTime + ' ms';
                if (domReady > 0) data['DOM Content Loaded'] = domReady + ' ms';
                if (dns >= 0) data['Tiempo de DNS'] = dns + ' ms';
                if (tcp >= 0) data['Tiempo de Conexión TCP'] = tcp + ' ms';
            }

            // Memory (Chrome only)
            if (perf.memory) {
                data['JS Heap Usado'] = formatBytes(perf.memory.usedJSHeapSize);
                data['JS Heap Total'] = formatBytes(perf.memory.totalJSHeapSize);
                data['Límite JS Heap'] = formatBytes(perf.memory.jsHeapSizeLimit);
            }

            // Performance entries
            var entries = perf.getEntriesByType('resource');
            data['Recursos Cargados'] = entries.length;

            data['API de Performance'] = formatSupported(true);
        } else {
            data['API de Performance'] = formatUnsupported('No soportada');
        }

        // requestAnimationFrame
        data['requestAnimationFrame'] = formatSupported('requestAnimationFrame' in window);

        // Web Workers
        data['Web Workers'] = formatSupported('Worker' in window);

        // SharedArrayBuffer
        data['SharedArrayBuffer'] = formatSupported('SharedArrayBuffer' in window);

        // WebAssembly
        data['WebAssembly'] = formatSupported('WebAssembly' in window);

        capturedData.performance = data;
        renderTable('table-performance', data, true);
    }

    function captureBrowserInfo() {
        var data = {};

        var browserInfo = detectBrowser();
        data['Navegador'] = browserInfo.name;
        data['Versión del Navegador'] = browserInfo.version;

        // APIs supported
        data['WebGL'] = formatSupported(!!getWebGLContext());
        data['WebGL2'] = formatSupported(!!getWebGL2Context());
        data['WebGPU'] = formatSupported('gpu' in navigator);
        data['Bluetooth'] = formatSupported('bluetooth' in navigator);
        data['USB'] = formatSupported('usb' in navigator);
        data['NFC'] = formatSupported('NDEFReader' in window);
        data['Serial'] = formatSupported('serial' in navigator);
        data['HID'] = formatSupported('hid' in navigator);
        data['Gamepad'] = formatSupported('getGamepads' in navigator);
        data['Clipboard API'] = formatSupported('clipboard' in navigator);
        data['Share API'] = formatSupported('share' in navigator);
        data['Payment Request'] = formatSupported('PaymentRequest' in window);
        data['Credenciales'] = formatSupported('credentials' in navigator);
        data['Notificaciones'] = formatSupported('Notification' in window);
        data['Push API'] = formatSupported('PushManager' in window);
        data['Wake Lock'] = formatSupported('wakeLock' in navigator);
        data['Fullscreen API'] = formatSupported(document.fullscreenEnabled || document.webkitFullscreenEnabled);
        data['Intersection Observer'] = formatSupported('IntersectionObserver' in window);
        data['Resize Observer'] = formatSupported('ResizeObserver' in window);
        data['WebSocket'] = formatSupported('WebSocket' in window);
        data['Fetch API'] = formatSupported('fetch' in window);

        // WebGL details
        var gl = getWebGLContext();
        if (gl) {
            var debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
                data['GPU Vendor'] = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
                data['GPU Renderer'] = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
            }
        }

        capturedData.browser = data;
        renderTable('table-browser', data, true);
    }

    // =====================
    // HELPER FUNCTIONS
    // =====================

    function renderTable(tableId, data, allowHTML) {
        var tbody = document.getElementById(tableId);
        tbody.innerHTML = '';

        Object.keys(data).forEach(function (key) {
            var tr = document.createElement('tr');
            var tdKey = document.createElement('td');
            var tdValue = document.createElement('td');

            tdKey.textContent = key;

            if (allowHTML && typeof data[key] === 'string' && data[key].indexOf('<') !== -1) {
                tdValue.innerHTML = data[key];
            } else {
                tdValue.textContent = data[key];
            }

            tr.appendChild(tdKey);
            tr.appendChild(tdValue);
            tbody.appendChild(tr);
        });
    }

    function formatSupported(isSupported) {
        if (typeof isSupported === 'boolean') {
            return isSupported
                ? '<span class="data-value-supported">Soportado ✓</span>'
                : '<span class="data-value-unsupported">No soportado ✗</span>';
        }
        return isSupported;
    }

    function formatUnsupported(message) {
        return '<span class="data-value-unsupported">' + message + '</span>';
    }

    function formatBytes(bytes) {
        if (!bytes || bytes === 0) return '0 Bytes';
        var k = 1024;
        var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        var i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function formatTime(seconds) {
        if (!seconds || seconds === Infinity) return 'No disponible';
        var h = Math.floor(seconds / 3600);
        var m = Math.floor((seconds % 3600) / 60);
        var s = Math.floor(seconds % 60);
        var parts = [];
        if (h > 0) parts.push(h + 'h');
        if (m > 0) parts.push(m + 'min');
        if (s > 0) parts.push(s + 's');
        return parts.join(' ') || '0s';
    }

    function createBatteryHTML(level, color) {
        return '<div class="battery-indicator">' +
            '<div class="battery-bar">' +
            '<div class="battery-level" style="width:' + level + '%;background:' + color + '"></div>' +
            '</div>' +
            '<strong>' + level + '%</strong>' +
            '</div>';
    }

    function detectOS(ua) {
        if (/android/i.test(ua)) return 'Android';
        if (/iPad|iPhone|iPod/.test(ua)) return 'iOS';
        if (/Win/.test(ua)) return 'Windows';
        if (/Mac/.test(ua)) return 'macOS';
        if (/Linux/.test(ua)) return 'Linux';
        if (/CrOS/.test(ua)) return 'Chrome OS';
        return 'Desconocido';
    }

    function detectDeviceType() {
        var ua = navigator.userAgent;
        if (/tablet|ipad|playbook|silk/i.test(ua)) return 'Tablet';
        if (/Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) return 'Móvil';
        return 'Escritorio';
    }

    function detectBrowser() {
        var ua = navigator.userAgent;
        var name = 'Desconocido';
        var version = 'N/A';

        if (/Edg\//.test(ua)) {
            name = 'Microsoft Edge';
            version = ua.match(/Edg\/([\d.]+)/)[1];
        } else if (/OPR\//.test(ua)) {
            name = 'Opera';
            version = ua.match(/OPR\/([\d.]+)/)[1];
        } else if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) {
            name = 'Google Chrome';
            version = ua.match(/Chrome\/([\d.]+)/)[1];
        } else if (/Firefox\//.test(ua)) {
            name = 'Mozilla Firefox';
            version = ua.match(/Firefox\/([\d.]+)/)[1];
        } else if (/Safari\//.test(ua) && !/Chrome/.test(ua)) {
            name = 'Safari';
            version = ua.match(/Version\/([\d.]+)/)[1];
        } else if (/MSIE|Trident/.test(ua)) {
            name = 'Internet Explorer';
            version = ua.match(/(?:MSIE |rv:)([\d.]+)/)[1];
        }

        return { name: name, version: version };
    }

    function getWebGLContext() {
        try {
            var canvas = document.createElement('canvas');
            return canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        } catch (e) {
            return null;
        }
    }

    function getWebGL2Context() {
        try {
            var canvas = document.createElement('canvas');
            return canvas.getContext('webgl2');
        } catch (e) {
            return null;
        }
    }

    // =====================
    // EXPORT FUNCTIONS
    // =====================

    function exportJSON() {
        var exportData = buildFlatData();
        exportData._metadata = {
            fecha_captura: new Date().toISOString(),
            user_agent: navigator.userAgent,
            url: window.location.href
        };

        var blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        downloadBlob(blob, 'datos_dispositivo_' + getTimestamp() + '.json');
    }

    function exportCSV() {
        var exportData = buildFlatData();
        var rows = [['Categoría', 'Propiedad', 'Valor']];

        Object.keys(exportData).forEach(function (category) {
            var catData = exportData[category];
            Object.keys(catData).forEach(function (prop) {
                var value = String(catData[prop]).replace(/<[^>]*>/g, '').trim();
                rows.push([category, prop, value]);
            });
        });

        var csvContent = rows.map(function (row) {
            return row.map(function (cell) {
                return '"' + String(cell).replace(/"/g, '""') + '"';
            }).join(',');
        }).join('\n');

        var blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' });
        downloadBlob(blob, 'datos_dispositivo_' + getTimestamp() + '.csv');
    }

    function buildFlatData() {
        return {
            dispositivo: capturedData.device || {},
            pantalla: capturedData.screen || {},
            bateria: capturedData.battery || {},
            red: capturedData.network || {},
            geolocalizacion: capturedData.geo || {},
            sensores: capturedData.sensors || {},
            multimedia: capturedData.media || {},
            almacenamiento: capturedData.storage || {},
            rendimiento: capturedData.performance || {},
            navegador: capturedData.browser || {}
        };
    }

    function downloadBlob(blob, filename) {
        var link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
    }

    function getTimestamp() {
        var d = new Date();
        return d.getFullYear() +
            String(d.getMonth() + 1).padStart(2, '0') +
            String(d.getDate()).padStart(2, '0') + '_' +
            String(d.getHours()).padStart(2, '0') +
            String(d.getMinutes()).padStart(2, '0') +
            String(d.getSeconds()).padStart(2, '0');
    }

    // =====================
    // HISTORY MANAGEMENT
    // =====================

    function saveToHistory() {
        var entry = {
            date: new Date().toISOString(),
            dataPoints: countDataPoints(),
            summary: {
                os: capturedData.device ? capturedData.device['Sistema Operativo'] : 'N/A',
                browser: capturedData.browser ? capturedData.browser['Navegador'] : 'N/A',
                device: capturedData.device ? capturedData.device['Tipo de Dispositivo'] : 'N/A'
            }
        };

        captureHistory.unshift(entry);
        if (captureHistory.length > 20) captureHistory = captureHistory.slice(0, 20);
        localStorage.setItem('captureHistory', JSON.stringify(captureHistory));
        renderHistory();
    }

    function countDataPoints() {
        var count = 0;
        Object.keys(capturedData).forEach(function (key) {
            count += Object.keys(capturedData[key]).length;
        });
        return count;
    }

    function renderHistory() {
        var container = document.getElementById('capture-history');
        if (captureHistory.length === 0) {
            container.innerHTML = '<p class="no-data">No hay capturas previas</p>';
            return;
        }

        container.innerHTML = captureHistory.map(function (entry) {
            var date = new Date(entry.date).toLocaleString('es-ES');
            return '<div class="history-item">' +
                '<div>' +
                '<div class="history-date">' + date + '</div>' +
                '<div class="history-count">' + entry.summary.os + ' — ' + entry.summary.browser + ' — ' + entry.summary.device + '</div>' +
                '</div>' +
                '<div class="history-count">' + entry.dataPoints + ' datos</div>' +
                '</div>';
        }).join('');
    }

})();

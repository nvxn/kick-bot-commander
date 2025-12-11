# 🎛️ Kick Bot Commander

**Versión:** 11.0 (The Overseer)

Una suite de automatización avanzada y pruebas de carga (Stress Testing) para chats de plataformas de streaming. Permite orquestar múltiples instancias desde un panel de control centralizado, simulando un comportamiento humano.

## 🚀 Características Principales

* **🖥️ Dashboard Centralizado:** Interfaz de comando en pantalla completa para gestionar múltiples objetivos simultáneamente.
* **🔥 Hot Reload:** Modifica la velocidad, los mensajes o las configuraciones sin detener el ataque.
* **⚡ Optimización de Recursos:** Modo **"No Video"** que elimina los reproductores del DOM para reducir el uso de CPU/RAM hasta un 80%.
* **🧠 Comportamiento Humano:**
    * **Spintax:** Soporte nativo para variaciones de texto (Ej: `{Hola|Buenas} {chat|gente}`).
    * **Typos:** Modo opcional para simular errores de escritura y "dedos torpes".
    * **Intervalos Variables:** Tiempos de envío aleatorios entre un mínimo y máximo.
* **☢️ Panic Mode:** Protocolo de emergencia para cerrar instantáneamente todas las pestañas abiertas por la herramienta.
* **📊 Telemetría en Vivo:** Logs de actividad en tiempo real y contador global de mensajes entregados.
* **🔓 Auto-Follow:** Detección automática de chats bloqueados ("Solo seguidores") y ejecución de seguimiento autónomo.

## 🛠️ Instalación (Modo Desarrollador)

1.  Descarga el código fuente en una carpeta local.
2.  Abre tu navegador basado en Chromium (Chrome, Brave, Edge).
3.  Ve a `chrome://extensions` (o `brave://extensions`).
4.  Activa el interruptor **"Modo de desarrollador"** (Developer mode) en la esquina superior derecha.
5.  Haz clic en el botón **"Cargar descomprimida"** (Load unpacked).
6.  Selecciona la carpeta donde guardaste los archivos del proyecto.

## 📖 Guía de Uso Rápido

1.  **Iniciar:** Haz clic en el icono de la extensión y presiona **"ABRIR PANEL"**.
2.  **Configurar Objetivos:**
    * Haz clic en **+ Agregar Objetivo**.
    * **URL:** Pega el enlace del canal (ej: `https://kick.com/usuario`).
    * **Mensajes:** Escribe tus frases una por línea.
    * *Tip:* Usa `{opcion A|opcion B}` para generar variedad infinita.
3.  **Ajustes Globales:** Define el intervalo de segundos (Mín/Máx) y activa "Borrar Video" si vas a lanzar muchas instancias.
4.  **Lanzamiento:** Haz clic en **🚀 DESPLEGAR**. Se abrirán las pestañas y comenzarán a operar automáticamente.
5.  **Control:**
    * Usa **🔄 ACTUALIZAR (EN VIVO)** para aplicar cambios de velocidad o texto sobre la marcha.
    * Usa **☢️ PANIC MODE** para cerrar todo inmediatamente.

## ⚠️ Aviso Legal

Esta herramienta ha sido desarrollada con fines **educativos y de testing técnico** para propietarios de plataformas o canales que deseen probar la resistencia de sus propios chats. El usuario asume toda la responsabilidad por el uso de este software. No utilices esta herramienta para spam, acoso o para violar los Términos de Servicio de terceros.
# ProTrack - Aplicación de Productividad (SPA)

ProTrack (Seguimiento de Tareas) es una aplicación web de una sola página (SPA) centrada en la productividad personal. Su objetivo es ayudar a los usuarios a gestionar su tiempo y objetivos de manera eficiente, utilizando un diseño moderno, minimalista y responsivo.

## Características Principales

*   **Calendario Interactivo**: Visualización de un calendario mensual con un historial automático del estado de las tareas (pendientes, en progreso, completadas).
*   **Planificador Semanal**: Una vista detallada para organizar el horario de la semana.
*   **Gestor de Objetivos**: Un tablero de gestión de objetivos a largo plazo que pueden vincularse directamente con tareas específicas.
*   **Dashboard de Métricas**: Un panel de control para visualizar las métricas de rendimiento y productividad del usuario.
*   **Persistencia Local**: Todos los datos se guardan en el navegador utilizando `localStorage`, lo que significa que no se requiere una base de datos externa ni registro para comenzar a usarla.

## Tecnologías Utilizadas

*   **HTML5 & CSS3**: Para la estructura y estilos básicos.
*   **JavaScript (Vanilla)**: Lógica de la aplicación utilizando principios de inmutabilidad y arquitectura de código limpio.
*   **Vite**: Herramienta de compilación rápida y servidor de desarrollo.
*   **Tailwind CSS (v4)**: Framework de utilidades CSS para un diseño rápido, moderno y responsivo.

## Requisitos Previos

Asegúrate de tener Node.js instalado en tu sistema.

## Instalación y Configuración

1.  Clona el repositorio o descarga el código fuente.
2.  Navega hasta el directorio del proyecto en tu terminal:
    ```bash
    cd protrack
    ```
3.  Instala las dependencias necesarias (puedes usar npm o pnpm):
    ```bash
    npm install
    ```
4.  Inicia el servidor de desarrollo:
    ```bash
    npm run dev
    ```
5.  Abre tu navegador y visita la URL proporcionada en la terminal (usualmente `http://localhost:5173`).

## Construcción para Producción

Para compilar la aplicación y optimizarla para producción, ejecuta:

```bash
npm run build
```

Esto generará una carpeta `dist/` con los archivos estáticos listos para ser desplegados en cualquier servidor web.

## Arquitectura y Buenas Prácticas

La aplicación ha sido desarrollada priorizando:
*   **Código Limpio**: Nombres de variables descriptivos, funciones modulares y separación de responsabilidades.
*   **Inmutabilidad de Datos**: Manejo cuidadoso del estado para prevenir efectos secundarios inesperados.
*   **UI/UX**: Un enfoque fuerte en la experiencia del usuario, con interacciones fluidas y un diseño visualmente atractivo y premium.

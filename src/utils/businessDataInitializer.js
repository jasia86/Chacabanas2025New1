// Script para inicializar datos de ejemplo en el dashboard de negocio
import { initializeSampleData } from './sampleData.js';

// Inicializar datos cuando se carga la aplicación
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Inicializando datos de ejemplo para Business Dashboard...');
    initializeSampleData();
});

// También inicializar cuando se navega a rutas relacionadas con business
window.addEventListener('load', () => {
    const currentPath = window.location.pathname;
    if (currentPath.includes('/business') || currentPath.includes('/orders') || currentPath.includes('/inventory') || currentPath.includes('/payment')) {
        console.log('📊 Verificando datos para Business Dashboard...');
        initializeSampleData();
    }
});

console.log('📦 Business Dashboard data initializer loaded');

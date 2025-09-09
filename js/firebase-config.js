// firebase-config.js - Configuración y inicialización de Firebase

// Configuración de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyCu-xGv-XYPRURgr663shm-0wVzym0_VXc",
    authDomain: "appsif-78ded.firebaseapp.com",
    projectId: "appsif-78ded",
    storageBucket: "appsif-78ded.firebasestorage.app",
    messagingSenderId: "946349392819",
    appId: "1:946349392819:web:09a04880e9aed24e40c1c6"
};

// Variables globales de Firebase
let db;
let auth;

/**
 * Inicializa Firebase y establece las referencias globales
 */
function initializeFirebase() {
    try {
        // Inicializar Firebase
        firebase.initializeApp(firebaseConfig);
        
        // Establecer referencias globales
        auth = firebase.auth();
        db = firebase.firestore();
        
        // Sin persistencia - logout al actualizar página
        auth.setPersistence(firebase.auth.Auth.Persistence.NONE)
            .catch((error) => {
                console.error('Error configurando persistencia:', error);
            });
            
    } catch (error) {
        console.error('Error inicializando Firebase:', error);
        showConnectionError();
    }
}

/**
 * Muestra error de conexión con mejor UX
 */
function showConnectionError() {
    const appContainer = document.getElementById('app');
    appContainer.innerHTML = `
        <div class="error-container">
            <div class="error-content">
                <i data-lucide="wifi-off" class="error-icon"></i>
                <h2>Error de Conexión</h2>
                <p>No se pudo conectar con el sistema. Verifica tu conexión a internet.</p>
                <div class="error-actions">
                    <button onclick="location.reload()" class="btn-primary">
                        <i data-lucide="refresh-cw" class="btn-icon"></i>
                        Intentar Nuevamente
                    </button>
                </div>
            </div>
        </div>
    `;
    // Reinicializar iconos
    lucide.createIcons();
}

/**
 * Obtiene referencia a la colección de contratos
 */
function getContractsCollection() {
    return db.collection('contratos');
}

/**
 * Obtiene referencia a la colección de usuarios (si se implementa)
 */
function getUsersCollection() {
    return db.collection('usuarios');
}

/**
 * Función auxiliar para manejar errores de Firebase
 */
function handleFirebaseError(error) {
    console.error('Firebase Error:', error);
    
    let message = 'Error desconocido';
    
    switch (error.code) {
        case 'auth/user-not-found':
            message = 'Usuario no encontrado';
            break;
        case 'auth/wrong-password':
            message = 'Contraseña incorrecta';
            break;
        case 'auth/invalid-email':
            message = 'Correo electrónico inválido';
            break;
        case 'auth/too-many-requests':
            message = 'Demasiados intentos. Intenta más tarde';
            break;
        case 'auth/network-request-failed':
            message = 'Error de conexión. Verifica tu internet';
            break;
        default:
            message = error.message || 'Error del sistema';
    }
    
    return message;
}

/**
 * Verifica el estado de conexión de Firebase
 */
function checkFirebaseConnection() {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error('Timeout de conexión'));
        }, 10000);
        
        // Intenta hacer una operación simple para verificar conexión
        auth.onAuthStateChanged(() => {
            clearTimeout(timeout);
            resolve(true);
        });
    });
}
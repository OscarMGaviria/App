// auth.js - Sistema de Autenticación y Gestión de Sesiones

const Auth = {
    currentUser: null,
    
    /**
     * Inicializa el sistema de autenticación
     */
    init() {
        auth.onAuthStateChanged((user) => {
            this.currentUser = user;
            
            if (user) {
                this.renderDashboard();
            } else {
                this.renderLogin();
            }
        });
    },
    
    /**
     * Renderiza la pantalla de login
     */
    renderLogin() {
        const appContainer = document.getElementById('app');
        
            appContainer.innerHTML = `
                <div class="login-container">
                    <!-- Fondo decorativo -->
                    <div class="login-background">
                        <div class="bg-pattern"></div>
                    </div>
                    
                    <!-- Contenido principal -->
                    <div class="login-content">
                        <!-- Sección principal centrada -->
                        <div class="login-main">
                            <!-- Header Institucional -->
                            <div class="login-header">
                                <div class="institutional-logo">
                                    <div class="logo-container">
                                        <i data-lucide="building-2" class="logo-icon"></i>
                                    </div>
                                    <div class="logo-text">
                                        <h1>Departamento de Antioquia</h1>
                                        <p>Sistema de Gestión de Contratos</p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Formulario de Login -->
                            <div class="login-form-container">
                                <div class="login-card">
                                    <div class="login-card-header">
                                        <div class="header-icon">
                                            <i data-lucide="shield-check"></i>
                                        </div>
                                        <h2>Acceso Seguro</h2>
                                        <p class="text-muted">Ingresa tus credenciales institucionales</p>
                                    </div>
                                    
                                    <form id="loginForm" class="login-form">
                                        <div class="form-group">
                                            <label for="email">
                                                <i data-lucide="mail" class="label-icon"></i>
                                                Correo Institucional
                                            </label>
                                            <div class="input-container">
                                                <input 
                                                    type="email" 
                                                    id="email" 
                                                    name="email" 
                                                    required 
                                                    placeholder="nombre@antioquia.gov.co"
                                                    autocomplete="email"
                                                    class="form-input"
                                                >
                                                <i data-lucide="at-sign" class="input-icon"></i>
                                            </div>
                                        </div>
                                        
                                        <div class="form-group">
                                            <label for="password">
                                                <i data-lucide="lock" class="label-icon"></i>
                                                Contraseña
                                            </label>
                                            <div class="input-container">
                                                <input 
                                                    type="password" 
                                                    id="password" 
                                                    name="password" 
                                                    required 
                                                    placeholder="••••••••••"
                                                    autocomplete="current-password"
                                                    class="form-input"
                                                >
                                                <button type="button" class="password-toggle" onclick="Auth.togglePassword()">
                                                    <i data-lucide="eye" id="passwordToggleIcon"></i>
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <button type="submit" class="btn-login" id="loginButton">
                                            <span class="login-button-content">
                                                <i data-lucide="log-in" class="btn-icon"></i>
                                                <span class="login-button-text">Iniciar Sesión</span>
                                            </span>
                                            <span class="login-spinner" style="display: none;">
                                                <div class="spinner-dots">
                                                    <span></span>
                                                    <span></span>
                                                    <span></span>
                                                </div>
                                            </span>
                                        </button>
                                    </form>
                                    
                                    <!-- Mensajes de Error -->
                                    <div id="loginError" class="login-error" style="display: none;">
                                        <i data-lucide="alert-circle" class="error-icon"></i>
                                        <span class="error-message"></span>
                                    </div>
                                    
                                    <!-- Info de Ayuda -->
                                    <div class="login-help">
                                        <div class="help-item">
                                            <i data-lucide="info" class="help-icon"></i>
                                            <p>¿Problemas para acceder? Contacta al administrador del sistema</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Footer Institucional -->
                        <div class="institutional-footer">
                            <div class="footer-content">
                                <p>&copy; ${new Date().getFullYear()} Departamento de Antioquia</p>
                                <div class="footer-links">
                                    <span>Sistema Oficial</span>
                                    <span>•</span>
                                    <span>Acceso Seguro</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        
        // Inicializar iconos y event listeners
        lucide.createIcons();
        this.setupLoginEventListeners();
    },
    
    /**
     * Configura los event listeners del formulario de login
     */
    setupLoginEventListeners() {
        const loginForm = document.getElementById('loginForm');
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        
        // Submit del formulario
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
        
        // Limpiar errores al escribir
        [emailInput, passwordInput].forEach(input => {
            input.addEventListener('input', () => {
                this.hideError();
                input.classList.remove('input-error');
            });
        });
        
        // Enter para enviar
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.handleLogin();
            }
        });
    },
    
    /**
     * Maneja el proceso de login
     */
    async handleLogin() {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const loginButton = document.getElementById('loginButton');
        const buttonContent = loginButton.querySelector('.login-button-content');
        const spinner = loginButton.querySelector('.login-spinner');
        
        // Validaciones básicas
        if (!email || !password) {
            this.showError('Por favor, completa todos los campos');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            this.showError('Por favor, ingresa un correo electrónico válido');
            document.getElementById('email').classList.add('input-error');
            return;
        }
        
        // Mostrar loading
        loginButton.disabled = true;
        buttonContent.style.display = 'none';
        spinner.style.display = 'flex';
        
        try {
            // Intentar autenticación con Firebase
            await auth.signInWithEmailAndPassword(email, password);
            
            // Mostrar éxito temporal
            this.showSuccess('Acceso autorizado. Cargando sistema...');
            
        } catch (error) {
            const errorMessage = handleFirebaseError(error);
            this.showError(errorMessage);
            
            // Resaltar campos con error
            if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-email') {
                document.getElementById('email').classList.add('input-error');
            }
            if (error.code === 'auth/wrong-password') {
                document.getElementById('password').classList.add('input-error');
            }
            
        } finally {
            // Restaurar botón
            loginButton.disabled = false;
            buttonContent.style.display = 'flex';
            spinner.style.display = 'none';
        }
    },
    
    /**
     * Muestra mensaje de error
     */
    showError(message) {
        const errorDiv = document.getElementById('loginError');
        const errorMessage = errorDiv.querySelector('.error-message');
        
        errorMessage.textContent = message;
        errorDiv.style.display = 'flex';
        errorDiv.className = 'login-error error-state';
        
        // Auto-ocultar después de 6 segundos
        setTimeout(() => {
            this.hideError();
        }, 6000);
    },
    
    /**
     * Muestra mensaje de éxito
     */
    showSuccess(message) {
        const errorDiv = document.getElementById('loginError');
        const errorMessage = errorDiv.querySelector('.error-message');
        const errorIcon = errorDiv.querySelector('.error-icon');
        
        errorMessage.textContent = message;
        errorDiv.style.display = 'flex';
        errorDiv.className = 'login-error success-state';
        
        // Cambiar icono temporalmente
        errorIcon.setAttribute('data-lucide', 'check-circle');
        lucide.createIcons();
    },
    
    /**
     * Oculta mensaje de error
     */
    hideError() {
        const errorDiv = document.getElementById('loginError');
        errorDiv.style.display = 'none';
    },
    
    /**
     * Toggle para mostrar/ocultar contraseña
     */
    togglePassword() {
        const passwordInput = document.getElementById('password');
        const toggleIcon = document.getElementById('passwordToggleIcon');
        
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleIcon.setAttribute('data-lucide', 'eye-off');
        } else {
            passwordInput.type = 'password';
            toggleIcon.setAttribute('data-lucide', 'eye');
        }
        
        // Reinicializar iconos
        lucide.createIcons();
    },
    
    /**
     * Valida formato de email
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    /**
     * Renderiza el dashboard principal (placeholder)
     */
    renderDashboard() {
        const appContainer = document.getElementById('app');
        appContainer.innerHTML = `
            <div class="dashboard-loading">
                <div class="loading-content">
                    <div class="success-animation">
                        <i data-lucide="check-circle" class="success-icon"></i>
                        <h3>¡Bienvenido!</h3>
                        <p>Cargando tu espacio de trabajo...</p>
                    </div>
                    <div class="loading-progress">
                        <div class="progress-bar">
                            <div class="progress-fill"></div>
                        </div>
                        <p class="progress-text">Inicializando sistema...</p>
                    </div>
                </div>
            </div>
        `;
        
        // Inicializar iconos
        lucide.createIcons();
        
        // Simular progreso de carga
        this.simulateLoadingProgress();
    },
    
    /**
     * Simula progreso de carga del dashboard
     */
    simulateLoadingProgress() {
        const progressFill = document.querySelector('.progress-fill');
        const progressText = document.querySelector('.progress-text');
        
        const steps = [
            { progress: 20, text: 'Verificando permisos...' },
            { progress: 40, text: 'Cargando configuración...' },
            { progress: 60, text: 'Conectando con base de datos...' },
            { progress: 80, text: 'Preparando interfaz...' },
            { progress: 100, text: 'Listo!' }
        ];
        
        let currentStep = 0;
        
        const updateProgress = () => {
            if (currentStep < steps.length) {
                const step = steps[currentStep];
                progressFill.style.width = step.progress + '%';
                progressText.textContent = step.text;
                currentStep++;
                
                setTimeout(updateProgress, 600);
            } else {
                // Cargar dashboard real después del progreso
                setTimeout(() => {
                    if (typeof Dashboard !== 'undefined') {
                        Dashboard.init();
                    } else {
                        // Fallback si el dashboard no está cargado
                        this.renderDashboardFallback();
                    }
                }, 500);
            }
        };
        
        setTimeout(updateProgress, 300);
    },
    
    /**
     * Fallback del dashboard si el módulo no está listo
     */
    renderDashboardFallback() {
        const appContainer = document.getElementById('app');
        appContainer.innerHTML = `
            <div class="dashboard-placeholder">
                <div class="placeholder-content">
                    <i data-lucide="layout-dashboard" class="placeholder-icon"></i>
                    <h2>Sistema Cargado</h2>
                    <p>Dashboard módulo en preparación...</p>
                    <button onclick="Auth.logout()" class="btn-primary">
                        <i data-lucide="log-out" class="btn-icon"></i>
                        Cerrar Sesión
                    </button>
                </div>
            </div>
        `;
        lucide.createIcons();
    },
    
    /**
     * Cierra sesión del usuario
     */
    async logout() {
        try {
            await auth.signOut();
            // El renderLogin se ejecutará automáticamente por onAuthStateChanged
        } catch (error) {
            console.error('Error en logout:', error);
        }
    },
    
    /**
     * Obtiene información del usuario actual
     */
    getCurrentUser() {
        return this.currentUser;
    },
    
    /**
     * Verifica si el usuario está autenticado
     */
    isAuthenticated() {
        return this.currentUser !== null;
    }
};
// dashboard.js - Dashboard Principal del Sistema

const Dashboard = {
    currentUser: null,
    stats: null,
    
    /**
     * Inicializa el dashboard
     */
    async init() {
        this.currentUser = Auth.getCurrentUser();
        
        if (!this.currentUser) {
            Auth.renderLogin();
            return;
        }
        
        await this.render();
        await this.loadData();
    },
    
    /**
     * Renderiza la estructura principal del dashboard
     */
    async render() {
        const appContainer = document.getElementById('app');
        
        appContainer.innerHTML = `
            <div class="dashboard-container">
                <!-- Header Principal -->
                <header class="dashboard-header">
                    ${this.generateHeader()}
                </header>
                
                <!-- Barra de Estado y Acciones -->
                <div class="dashboard-toolbar">
                    ${this.generateToolbar()}
                </div>
                
                <!-- Barra de Filtros -->
                <div class="dashboard-filters" id="dashboardFilters">
                    ${this.generateFilters()}
                </div>
                
                <!-- Área de Contenido Principal -->
                <main class="dashboard-content" id="dashboardContent">
                    <div class="content-loading">
                        <div class="loading-animation">
                            <div class="loading-spinner"></div>
                            <p>Cargando tabla de contratos...</p>
                        </div>
                    </div>
                </main>
                
                <!-- Footer -->
                <footer class="dashboard-footer">
                    ${this.generateFooter()}
                </footer>
            </div>
        `;
        
        // Inicializar componentes
        lucide.createIcons();
        this.setupEventListeners();
        UIComponents.init();
    },
    
    /**
     * Genera el header principal
     */
    generateHeader() {
        const user = this.currentUser;
        const userEmail = user?.email || 'usuario@antioquia.gov.co';
        const userName = userEmail.split('@')[0].replace('.', ' ');
        
        return `
            <div class="header-brand">
                <div class="brand-logo">
                    <i data-lucide="building-2" class="brand-icon"></i>
                </div>
                <div class="brand-text">
                    <h1>Departamento de Antioquia</h1>
                    <p>Sistema de Gestión de Contratos</p>
                </div>
            </div>
            
            <div class="header-center">
                <div class="connection-status">
                    <div class="status-indicator online" id="connectionStatus">
                        <span class="status-dot"></span>
                        <span class="status-text">En línea</span>
                    </div>
                </div>
            </div>
            
            <div class="header-actions">
                <div class="user-menu">
                    <div class="user-info">
                        <div class="user-avatar">
                            <i data-lucide="user" class="avatar-icon"></i>
                        </div>
                        <div class="user-details">
                            <span class="user-name">${Format.titleCase(userName)}</span>
                            <span class="user-role">Administrador</span>
                        </div>
                    </div>
                    <div class="user-dropdown">
                        <button class="btn-icon-only user-menu-trigger" id="userMenuTrigger">
                            <i data-lucide="chevron-down" class="dropdown-icon"></i>
                        </button>
                        <div class="user-menu-dropdown" id="userMenuDropdown" style="display: none;">
                            <button class="dropdown-item" onclick="Dashboard.showUserProfile()">
                                <i data-lucide="user" class="menu-icon"></i>
                                Mi Perfil
                            </button>
                            <button class="dropdown-item" onclick="Dashboard.showSettings()">
                                <i data-lucide="settings" class="menu-icon"></i>
                                Configuración
                            </button>
                            <div class="dropdown-divider"></div>
                            <button class="dropdown-item logout-item" onclick="Dashboard.logout()">
                                <i data-lucide="log-out" class="menu-icon"></i>
                                Cerrar Sesión
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    /**
     * Genera la barra de herramientas
     */
    generateToolbar() {
        const currentDate = new Date().toLocaleDateString('es-CO', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        return `
            <div class="toolbar-left">
                <div class="current-date">
                    <i data-lucide="calendar" class="date-icon"></i>
                    <span>${Format.titleCase(currentDate)}</span>
                </div>
            </div>
            
            <div class="toolbar-center">
                <div class="breadcrumb">
                    <span class="breadcrumb-item active">
                        <i data-lucide="home" class="breadcrumb-icon"></i>
                        Inicio
                    </span>
                </div>
            </div>
            
            <div class="toolbar-right">
                <button class="btn-secondary" onclick="Dashboard.refreshData()" id="refreshBtn">
                    <i data-lucide="refresh-cw" class="btn-icon"></i>
                    Actualizar
                </button>
                
                <button class="btn-primary" onclick="Dashboard.createNewContract()" id="newContractBtn">
                    <i data-lucide="plus" class="btn-icon"></i>
                    Nuevo Contrato
                </button>
                
                <div class="export-dropdown">
                    <button class="btn-secondary export-main" onclick="Dashboard.exportData()" id="exportBtn">
                        <i data-lucide="download" class="btn-icon"></i>
                        Exportar
                    </button>
                    <button class="btn-secondary export-toggle" onclick="Dashboard.toggleExportMenu()" id="exportToggle">
                        <i data-lucide="chevron-down" class="btn-icon"></i>
                    </button>
                    <div class="export-menu" id="exportMenu" style="display: none;">
                        <button class="export-option" onclick="Dashboard.exportData()">
                            <i data-lucide="file-spreadsheet" class="menu-icon"></i>
                            Página Actual
                        </button>
                        <button class="export-option" onclick="Dashboard.exportAllFiltered()">
                            <i data-lucide="download" class="menu-icon"></i>
                            Todos los Filtrados
                        </button>
                    </div>
                </div>
            </div>
        `;
    },
    
    /**
     * Genera filtros del dashboard en línea horizontal
     */
    generateFilters() {
        return `
            <div class="filters-grid">
                <div class="filter-group">
                    <label class="filter-label">
                        <i data-lucide="calendar" class="filter-icon"></i>
                        Vigencia
                    </label>
                    <select class="form-select" id="vigenciaFilter">
                        <option value="">Todas las vigencias</option>
                        <option value="2024">2024</option>
                        <option value="2025">2025</option>
                        <option value="2026">2026</option>
                    </select>
                </div>
                
                <div class="filter-group filter-search">
                    <label class="filter-label">
                        <i data-lucide="search" class="filter-icon"></i>
                        Buscar
                    </label>
                    <div class="search-input-container">
                        <input type="text" class="form-input" id="searchFilter" 
                               placeholder="Buscar por contrato, objeto, contratista...">
                        <i data-lucide="search" class="search-input-icon"></i>
                    </div>
                </div>
                
                <div class="filter-group">
                    <label class="filter-label">
                        <i data-lucide="building-2" class="filter-icon"></i>
                        Dependencia
                    </label>
                    <select class="form-select" id="dependenciaFilter">
                        <option value="">Todas las dependencias</option>
                    </select>
                </div>
                
                <div class="filter-group">
                    <label class="filter-label">
                        <i data-lucide="flag" class="filter-icon"></i>
                        Estado
                    </label>
                    <select class="form-select" id="estadoFilter">
                        <option value="">Todos los estados</option>
                        <option value="En Ejecución">En Ejecución</option>
                        <option value="Por liquidar">Por liquidar</option>
                        <option value="Suspendido">Suspendido</option>
                        <option value="Liquidado">Liquidado</option>
                        <option value="Terminado">Terminado</option>
                        <option value="Anulado">Anulado</option>
                    </select>
                </div>
            </div>
        `;
    },
    
    /**
     * Genera footer del dashboard
     */
    generateFooter() {
        return `
            <div class="footer-content">
                <div class="footer-left">
                    <p>&copy; ${new Date().getFullYear()} Departamento de Antioquia</p>
                    <span class="footer-separator">•</span>
                    <p>Sistema de Gestión de Contratos v1.0</p>
                </div>
                <div class="footer-right">
                    <span class="footer-status">
                        <i data-lucide="shield-check" class="status-icon"></i>
                        Conexión Segura
                    </span>
                </div>
            </div>
        `;
    },
    
    /**
     * Configura event listeners
     */
    setupEventListeners() {
        // Menu de usuario
        const userMenuTrigger = document.getElementById('userMenuTrigger');
        const userMenuDropdown = document.getElementById('userMenuDropdown');
        
        if (userMenuTrigger) {
            userMenuTrigger.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleUserMenu();
            });
        }
        
        // Cerrar menu al clickear fuera
        document.addEventListener('click', () => {
            this.closeUserMenu();
        });
        
        // Filtros
        this.setupFilters();
        
        // Estado de conexión
        this.monitorConnection();
        
        // Auto-refresh cada 5 minutos
        setInterval(() => {
            this.updateConnectionStatus();
        }, 5 * 60 * 1000);
    },
    
    /**
     * Configura filtros
     */
    setupFilters() {
        const filters = ['vigenciaFilter', 'searchFilter', 'dependenciaFilter', 'estadoFilter'];
        
        filters.forEach(filterId => {
            const filter = document.getElementById(filterId);
            if (filter) {
                filter.addEventListener('input', () => {
                    this.handleFilterChange();
                });
                
                filter.addEventListener('change', () => {
                    this.handleFilterChange();
                });
            }
        });
    },
    
    /**
     * Maneja cambios en filtros
     */
    handleFilterChange() {
        const filters = this.getActiveFilters();
        
        // Guardar filtros en localStorage
        Storage.saveUserConfig('lastFilters', filters);
        
        // Aplicar filtros si el módulo de contratos está cargado
        if (typeof ContractsManager !== 'undefined') {
            ContractsManager.applyFilters(filters);
        }
    },
    
    /**
     * Obtiene filtros activos
     */
    getActiveFilters() {
        return {
            vigencia: document.getElementById('vigenciaFilter')?.value || '',
            search: document.getElementById('searchFilter')?.value || '',
            dependencia: document.getElementById('dependenciaFilter')?.value || '',
            estado: document.getElementById('estadoFilter')?.value || ''
        };
    },
    
    /**
     * Carga datos del dashboard
     */
    async loadData() {
        try {
            // Cargar datos de Firebase
            const contractsSnapshot = await getContractsCollection().get();
            const contracts = contractsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...DataUtils.cleanContractData(doc.data())
            }));
            
            // Calcular estadísticas
            this.stats = DataUtils.calculateStats(contracts);
            
            // Poblar filtro de dependencias
            this.populateDependenciesFilter(contracts);
            
            // Cargar filtros guardados
            this.loadSavedFilters();
            
            // Inicializar tabla de contratos
            await this.initContractsTable(contracts);
            
            lucide.createIcons();
            
        } catch (error) {
            console.error('Error cargando datos:', error);
            this.showErrorState();
        }
    },
    
    /**
     * Puebla filtro de dependencias
     */
    populateDependenciesFilter(contracts) {
        const dependencias = DataUtils.getUniqueValues(contracts, 'dependencia');
        const select = document.getElementById('dependenciaFilter');
        
        if (select) {
            dependencias.forEach(dep => {
                const option = document.createElement('option');
                option.value = dep;
                option.textContent = dep;
                select.appendChild(option);
            });
        }
    },
    
    /**
     * Carga filtros guardados
     */
    loadSavedFilters() {
        const savedFilters = Storage.getUserConfig('lastFilters', {});
        
        Object.entries(savedFilters).forEach(([key, value]) => {
            const element = document.getElementById(key + 'Filter');
            if (element && value) {
                element.value = value;
            }
        });
    },
    
    /**
     * Inicializa tabla de contratos
     */
    async initContractsTable(contracts) {
        const contentContainer = document.getElementById('dashboardContent');
        
        // Si ContractsManager está disponible, usarlo
        if (typeof ContractsManager !== 'undefined') {
            await ContractsManager.init(contentContainer, contracts);
        } else {
            // Fallback: mostrar tabla básica
            contentContainer.innerHTML = this.generateBasicTable(contracts);
        }
    },
    
    /**
     * Genera tabla básica (fallback)
     */
    generateBasicTable(contracts) {
        const columns = [
            { key: 'contrato', title: 'Contrato', format: 'text' },
            { key: 'objeto', title: 'Objeto', format: 'truncate', maxLength: 60 },
            { key: 'estado_cto', title: 'Estado', format: 'status' },
            { key: 'vigencia', title: 'Vigencia', format: 'text' },
            { key: 'aporte_total', title: 'Valor', format: 'currency' },
            { key: 'avance_fisico', title: 'Avance', format: 'progress' }
        ];
        
        const tableElement = UIComponents.createDataTable(columns, contracts, {
            sortable: true,
            paginated: true,
            pageSize: 10,
            searchable: false,
            actions: [
                { icon: 'eye', title: 'Ver', onClick: 'Dashboard.viewContract(this)' },
                { icon: 'edit', title: 'Editar', onClick: 'Dashboard.editContract(this)' },
                { icon: 'trash-2', title: 'Eliminar', onClick: 'Dashboard.deleteContract(this)' }
            ]
        });
        
        return `
            <div class="table-section">
                <div class="table-header">
                    <h3>Contratos Registrados</h3>
                    <div class="table-summary">
                        Total: ${contracts.length} contratos
                    </div>
                </div>
                <div class="table-wrapper">
                    ${tableElement.outerHTML}
                </div>
            </div>
        `;
    },
    
    /**
     * Muestra estado de error
     */
    showErrorState() {
        const contentContainer = document.getElementById('dashboardContent');
        
        if (contentContainer) {
            contentContainer.innerHTML = `
                <div class="error-state">
                    <i data-lucide="database-x" class="error-icon"></i>
                    <h3>Error de Conexión</h3>
                    <p>No se pudieron cargar los datos. Verifica tu conexión e intenta nuevamente.</p>
                    <button class="btn-primary" onclick="Dashboard.refreshData()">
                        <i data-lucide="refresh-cw" class="btn-icon"></i>
                        Reintentar
                    </button>
                </div>
            `;
            
            lucide.createIcons();
        }
    },
    
    /**
     * Toggle menu de usuario
     */
    toggleUserMenu() {
        const dropdown = document.getElementById('userMenuDropdown');
        const isVisible = dropdown.style.display !== 'none';
        
        if (isVisible) {
            this.closeUserMenu();
        } else {
            dropdown.style.display = 'block';
        }
    },
    
    /**
     * Cierra menu de usuario
     */
    closeUserMenu() {
        const dropdown = document.getElementById('userMenuDropdown');
        if (dropdown) {
            dropdown.style.display = 'none';
        }
    },
    
    /**
     * Monitorea estado de conexión
     */
    monitorConnection() {
        const updateStatus = () => {
            const isOnline = navigator.onLine;
            this.updateConnectionStatus(isOnline);
        };
        
        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);
        
        // Verificar inicialmente
        updateStatus();
    },
    
    /**
     * Actualiza estado de conexión
     */
    updateConnectionStatus(isOnline = navigator.onLine) {
        const statusElement = document.getElementById('connectionStatus');
        
        if (statusElement) {
            if (isOnline) {
                statusElement.className = 'status-indicator online';
                statusElement.innerHTML = `
                    <span class="status-dot"></span>
                    <span class="status-text">En línea</span>
                `;
            } else {
                statusElement.className = 'status-indicator offline';
                statusElement.innerHTML = `
                    <span class="status-dot"></span>
                    <span class="status-text">Sin conexión</span>
                `;
            }
        }
    },
    
    /**
     * Refresca datos del dashboard
     */
    async refreshData() {
        const refreshBtn = document.getElementById('refreshBtn');
        const originalContent = refreshBtn.innerHTML;
        
        // Mostrar loading
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = `
            <div class="btn-spinner">
                <span></span>
                <span></span>
                <span></span>
            </div>
            Actualizando...
        `;
        
        try {
            await this.loadData();
            UX.showToast('Datos actualizados correctamente', 'success');
        } catch (error) {
            UX.showToast('Error al actualizar datos', 'error');
        } finally {
            refreshBtn.disabled = false;
            refreshBtn.innerHTML = originalContent;
            lucide.createIcons();
        }
    },
    
    /**
     * Crea nuevo contrato
     */
    createNewContract() {
        UIComponents.createContractModal('create');
    },
    
    /**
     * Ve detalles de contrato
     */
    viewContract(button) {
        const row = button.closest('tr');
        const contractId = row.dataset.id;
        
        if (typeof ContractsManager !== 'undefined') {
            ContractsManager.viewContract(contractId);
        } else {
            UX.showToast('Función no disponible', 'warning');
        }
    },
    
    /**
     * Edita contrato
     */
    editContract(button) {
        const row = button.closest('tr');
        const contractId = row.dataset.id;
        
        if (typeof ContractsManager !== 'undefined') {
            ContractsManager.editContract(contractId);
        } else {
            UX.showToast('Función no disponible', 'warning');
        }
    },
    
    /**
     * Elimina contrato
     */
    async deleteContract(button) {
        const row = button.closest('tr');
        const contractId = row.dataset.id;
        
        const confirmed = await UX.showConfirmDialog(
            'Eliminar Contrato',
            '¿Estás seguro de que deseas eliminar este contrato? Esta acción no se puede deshacer.'
        );
        
        if (confirmed) {
            if (typeof ContractsManager !== 'undefined') {
                ContractsManager.deleteContract(contractId);
            } else {
                UX.showToast('Función no disponible', 'warning');
            }
        }
    },
    
    /**
     * Exporta datos
     */
    exportData() {
        if (typeof ContractsManager !== 'undefined') {
            ContractsManager.exportData();
        } else {
            UX.showToast('Función no disponible', 'warning');
        }
    },
    
    /**
     * Muestra perfil de usuario
     */
    showUserProfile() {
        UX.showToast('Perfil de usuario - Próximamente', 'info');
    },
    
    /**
     * Exporta todos los datos filtrados
     */
    exportAllFiltered() {
        if (typeof ContractsManager !== 'undefined') {
            ContractsManager.exportAllFiltered();
        } else {
            UX.showToast('Función no disponible', 'warning');
        }
    },

    /**
     * Toggle del menú de exportación
     */
    toggleExportMenu() {
        const menu = document.getElementById('exportMenu');
        const isVisible = menu.style.display !== 'none';
        
        if (isVisible) {
            menu.style.display = 'none';
        } else {
            menu.style.display = 'block';
        }
        
        // Cerrar al hacer clic fuera
        if (!isVisible) {
            setTimeout(() => {
                document.addEventListener('click', this.closeExportMenu, { once: true });
            }, 100);
        }
    },

    /**
     * Cierra el menú de exportación
     */
    closeExportMenu(e) {
        const menu = document.getElementById('exportMenu');
        const exportDropdown = e.target.closest('.export-dropdown');
        
        if (!exportDropdown && menu) {
            menu.style.display = 'none';
        }
    },




    /**
     * Muestra configuración
     */
    showSettings() {
        UX.showToast('Configuración - Próximamente', 'info');
    },
    
    /**
     * Cierra sesión
     */
    async logout() {
        const confirmed = await UX.showConfirmDialog(
            'Cerrar Sesión',
            '¿Estás seguro de que deseas cerrar sesión?'
        );
        
        if (confirmed) {
            Storage.clearUserConfig();
            Auth.logout();
        }
    }
};
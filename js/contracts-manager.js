// contracts-manager.js - Gestor de Contratos con Múltiples Ubicaciones

const ContractsManager = {
    allContracts: [],
    filteredContracts: [],
    currentPage: 1,
    pageSize: 15,
    sortColumn: 'fecha_actualizacion',
    sortDirection: 'desc',
    container: null,
    
    /**
     * Inicializa el gestor de contratos
     */
    async init(container, contracts = null) {
        this.container = container;
        
        if (contracts) {
            this.allContracts = contracts;
            this.filteredContracts = [...contracts];
        } else {
            await this.loadContracts();
        }
        
        // Cargar configuración de tabla guardada
        this.currentTableSettings = this.getTableSettings();
        
        this.render();
        this.setupEventListeners();
    },
    
    /**
     * Carga contratos desde Firebase
     */
    async loadContracts() {
        try {
            const contractsSnapshot = await getContractsCollection()
                .orderBy('fecha_actualizacion', 'desc')
                .get();
            
            this.allContracts = contractsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...DataUtils.cleanContractData(doc.data())
            }));
            
            this.filteredContracts = [...this.allContracts];
            
        } catch (error) {
            console.error('Error cargando contratos:', error);
            UX.showToast('Error cargando contratos', 'error');
            throw error;
        }
    },
    
    /**
     * Renderiza la tabla de contratos con UI mejorado
     */
    render() {
        if (!this.container) return;
        
        const paginatedData = this.getPaginatedData();
        const totalPages = Math.ceil(this.filteredContracts.length / this.pageSize);
        
        this.container.innerHTML = `
            <div class="contracts-section-improved">
                <!-- Header con título y contador en línea -->
                <div class="contracts-header-inline">
                    <div class="contracts-title-counter">
                        <h3>Contratos Registrados</h3>
                        <span class="contracts-count" id="contractsCount">${this.filteredContracts.length} contratos</span>
                    </div>
                    
                    <div class="table-actions">
                        <div class="view-options">
                            <button class="btn-icon-only view-toggle active" data-view="table" title="Vista de tabla">
                                <i data-lucide="table" class="view-icon"></i>
                            </button>
                            <button class="btn-icon-only view-toggle" data-view="cards" title="Vista de tarjetas">
                                <i data-lucide="grid-3x3" class="view-icon"></i>
                            </button>
                        </div>
                        
                        <div class="table-settings">
                            <button class="btn-icon-only" onclick="ContractsManager.showTableSettings()" title="Configurar tabla">
                                <i data-lucide="settings-2" class="settings-icon"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Contenedor de tabla con scroll controlado -->
                <div class="table-wrapper-improved">
                    ${this.generateImprovedTable(paginatedData)}
                </div>
                
                ${totalPages > 1 ? this.generatePagination(totalPages) : ''}
            </div>
        `;
        
        lucide.createIcons();
        this.setupTableEventListeners();
        // Aplicar configuración de tabla guardada
        const savedSettings = this.getTableSettings();
        this.applyColumnVisibility(savedSettings);
        this.applyTableOptions(savedSettings);

        // Asegurar que las clases por defecto estén aplicadas
        setTimeout(() => {
            this.applyTableOptions(savedSettings);
        }, 200);
    },
    
    /**
     * Genera la tabla mejorada con ubicaciones múltiples
     */
    generateImprovedTable(contracts) {
        return `
            <div class="table-container-improved">
                <!-- Encabezado fijo -->
                <div class="table-header-fixed">
                    <table class="data-table-header">
                        <thead>
                            <tr>
                                <th class="sortable th-centered" data-sort="contrato">
                                    <div class="th-content-centered">
                                        <span>Contrato</span>
                                        <i data-lucide="chevrons-up-down" class="sort-icon"></i>
                                    </div>
                                </th>
                                <th class="sortable th-centered" data-sort="objeto">
                                    <div class="th-content-centered">
                                        <span>Objeto</span>
                                        <i data-lucide="chevrons-up-down" class="sort-icon"></i>
                                    </div>
                                </th>
                                <th class="sortable th-centered" data-sort="estado_cto">
                                    <div class="th-content-centered">
                                        <span>Estado</span>
                                        <i data-lucide="chevrons-up-down" class="sort-icon"></i>
                                    </div>
                                </th>
                                <th class="sortable th-centered" data-sort="ubicacion">
                                    <div class="th-content-centered">
                                        <span>Ubicación</span>
                                        <i data-lucide="chevrons-up-down" class="sort-icon"></i>
                                    </div>
                                </th>
                                <th class="sortable th-centered" data-sort="vigencia">
                                    <div class="th-content-centered">
                                        <span>Vigencia</span>
                                        <i data-lucide="chevrons-up-down" class="sort-icon"></i>
                                    </div>
                                </th>
                                <th class="sortable th-centered" data-sort="aporte_total">
                                    <div class="th-content-centered">
                                        <span>Valor</span>
                                        <i data-lucide="chevrons-up-down" class="sort-icon"></i>
                                    </div>
                                </th>
                                <th class="sortable th-centered" data-sort="avance_fisico">
                                    <div class="th-content-centered">
                                        <span>Avance</span>
                                        <i data-lucide="chevrons-up-down" class="sort-icon"></i>
                                    </div>
                                </th>
                                <th class="actions-header-centered">Acciones</th>
                            </tr>
                        </thead>
                    </table>
                </div>
                
                <!-- Cuerpo de tabla con scroll -->
                <div class="table-body-scrollable" id="tableBodyContainer">
                    <table class="data-table-body">
                        <tbody>
                            ${this.generateTableRows(contracts)}
                        </tbody>
                    </table>
                </div>
                
                <!-- Pie de tabla fijo -->
                <div class="table-footer-fixed">
                    <div class="table-footer-content">
                        <span class="footer-info" id="tableFooterInfo">
                            Mostrando ${this.getDisplayRange()} de ${this.filteredContracts.length} contratos
                        </span>
                    </div>
                </div>
            </div>
        `;
    },
    
    /**
     * Genera filas de la tabla con ubicaciones múltiples
     */
    generateTableRows(contracts) {
        if (contracts.length === 0) {
            return `
                <tr class="no-data-row">
                    <td colspan="8" class="no-data-cell">
                        <div class="no-data-content">
                            <i data-lucide="inbox" class="no-data-icon"></i>
                            <h4>No hay contratos</h4>
                            <p>No se encontraron contratos que coincidan con los filtros aplicados.</p>
                            <button class="btn-primary" onclick="Dashboard.createNewContract()">
                                <i data-lucide="plus" class="btn-icon"></i>
                                Crear Primer Contrato
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }
        
        return contracts.map(contract => {
            const statusInfo = ContractStatus.getStatusInfo(contract.estado_cto);
            const progress = parseFloat(contract.avance_fisico) || 0;
            
            return `
                <tr class="contract-row" data-id="${contract.id}" data-contract='${JSON.stringify(contract).replace(/'/g, "&apos;")}'>
                    <td class="cell-contract">
                        <div class="contract-info">
                            <span class="contract-number">${contract.contrato || 'N/A'}</span>
                        </div>
                    </td>
                    
                    <td class="cell-object">
                        <div class="object-content" title="${contract.objeto || ''}">
                            <span class="object-text">${Format.truncate(contract.objeto, 80)}</span>
                            ${contract.objeto && contract.objeto.length > 80 ? `
                                <button class="btn-icon-only expand-text" onclick="ContractsManager.showFullText('${contract.id}', 'objeto')">
                                    <i data-lucide="expand" class="expand-icon"></i>
                                </button>
                            ` : ''}
                        </div>
                    </td>
                    
                    <td class="cell-status">
                        <span class="status-badge ${statusInfo.class}">
                            <i data-lucide="${statusInfo.icon}" class="badge-icon"></i>
                            ${statusInfo.label}
                        </span>
                    </td>
                    
                    <td class="cell-location">
                        ${this.generateLocationCell(contract)}
                    </td>
                    
                    <td class="cell-year">
                        <span class="year-badge">${contract.vigencia || 'N/A'}</span>
                    </td>
                    
                    <td class="cell-amount">
                        <span class="amount-value ${contract.aporte_total > 0 ? 'has-amount' : 'no-amount'}">
                            ${contract.aporte_total > 0 ? Format.currency(contract.aporte_total) : 'Sin especificar'}
                        </span>
                    </td>
                    
                    <td class="cell-progress">
                        <div class="progress-container" title="Avance físico: ${progress}%">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${progress}%"></div>
                            </div>
                            <span class="progress-text">${progress}%</span>
                        </div>
                    </td>
                    
                    <td class="cell-actions">
                        <div class="actions-menu">
                            <button class="btn-icon-only action-btn" onclick="ContractsManager.viewContract('${contract.id}')" title="Ver detalles">
                                <i data-lucide="eye" class="action-icon"></i>
                            </button>
                            <button class="btn-icon-only action-btn" onclick="ContractsManager.editContract('${contract.id}')" title="Editar">
                                <i data-lucide="edit" class="action-icon"></i>
                            </button>
                            <button class="btn-icon-only action-btn action-danger" onclick="ContractsManager.deleteContract('${contract.id}')" title="Eliminar">
                                <i data-lucide="trash-2" class="action-icon"></i>
                            </button>
                            <div class="action-divider"></div>
                            <button class="btn-icon-only action-btn" onclick="ContractsManager.duplicateContract('${contract.id}')" title="Duplicar">
                                <i data-lucide="copy" class="action-icon"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    /**
     * Genera celda de ubicación con soporte para múltiples ubicaciones
     */
    generateLocationCell(contract) {
        const ubicaciones = this.getContractLocations(contract);
        
        if (ubicaciones.length === 0) {
            return `
                <div class="location-content">
                    <span class="location-text">No especificado</span>
                </div>
            `;
        }
        
        const principal = ubicaciones[0];
        const adicionales = ubicaciones.slice(1);
        
        return `
            <div class="location-content" 
                 ${adicionales.length > 0 ? `title="${Format.formatAllUbicaciones(contract)}"` : ''}>
                <div class="location-main">
                    <span class="location-text">${principal.subregion} - ${principal.municipio}</span>
                </div>
                ${adicionales.length > 0 ? `
                    <div class="multiple-locations-indicator" title="Ver todas las ubicaciones">
                        <i data-lucide="map-pin" class="indicator-icon"></i>
                        <span>+${adicionales.length}</span>
                    </div>
                ` : ''}
            </div>
        `;
    },
    
    /**
     * Obtiene ubicaciones de un contrato (con compatibilidad)
     */
    getContractLocations(contract) {
        if (contract.ubicaciones && Array.isArray(contract.ubicaciones) && contract.ubicaciones.length > 0) {
            return contract.ubicaciones;
        }
        
        // Compatibilidad con formato anterior
        if (contract.subregion && contract.municipio) {
            return [{
                subregion: contract.subregion,
                municipio: contract.municipio
            }];
        }
        
        return [];
    },
    
    /**
     * Obtiene el rango de visualización actual
     */
    getDisplayRange() {
        const startRecord = ((this.currentPage - 1) * this.pageSize) + 1;
        const endRecord = Math.min(this.currentPage * this.pageSize, this.filteredContracts.length);
        return `${startRecord} - ${endRecord}`;
    },
    
    /**
     * Actualiza contadores dinámicamente
     */
    updateCounters() {
        const contractsCount = document.getElementById('contractsCount');
        const footerInfo = document.getElementById('tableFooterInfo');
        
        if (contractsCount) {
            contractsCount.textContent = `${this.filteredContracts.length} contratos`;
        }
        
        if (footerInfo) {
            footerInfo.textContent = `Mostrando ${this.getDisplayRange()} de ${this.filteredContracts.length} contratos`;
        }
    },
    
    /**
     * Aplica filtros con soporte para ubicaciones múltiples
     */
    applyFilters(filters) {
        let filtered = [...this.allContracts];
        
        // Filtro por búsqueda
        if (filters.search) {
            filtered = Filter.searchContracts(filtered, filters.search);
        }
        
        // Otros filtros con soporte para ubicaciones múltiples
        filtered = Filter.filterContracts(filtered, {
            vigencia: filters.vigencia,
            estado: filters.estado,
            dependencia: filters.dependencia,
            subregion: filters.subregion,
            municipio: filters.municipio
        });
        
        this.filteredContracts = filtered;
        this.currentPage = 1;
        this.render();
    },
    
    /**
     * Obtiene datos únicos para filtros con soporte de ubicaciones múltiples
     */
    getFilterOptions() {
        return {
            subregiones: DataUtils.getUniqueValues(this.allContracts, 'subregion'),
            municipios: DataUtils.getUniqueValues(this.allContracts, 'municipio'),
            dependencias: DataUtils.getUniqueValues(this.allContracts, 'dependencia'),
            vigencias: DataUtils.getUniqueValues(this.allContracts, 'vigencia'),
            estados: DataUtils.getUniqueValues(this.allContracts, 'estado_cto')
        };
    },
    
    /**
     * Configura event listeners con mejoras
     */
    setupTableEventListeners() {
        // Ordenamiento en encabezado fijo
        const sortableHeaders = this.container.querySelectorAll('.table-header-fixed .sortable');
        sortableHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const column = header.dataset.sort;
                this.handleSort(column);
            });
        });
        
        // Vista de tarjetas/tabla
        const viewToggles = this.container.querySelectorAll('.view-toggle');
        viewToggles.forEach(toggle => {
            toggle.addEventListener('click', () => {
                this.changeView(toggle.dataset.view);
            });
        });
        
        // Hover en filas
        const rows = this.container.querySelectorAll('.contract-row');
        rows.forEach(row => {
            row.addEventListener('mouseenter', () => {
                this.highlightRow(row);
            });
            
            row.addEventListener('mouseleave', () => {
                this.unhighlightRow(row);
            });
        });
        
        // Event listeners para ubicaciones múltiples
        this.setupLocationEventListeners();
    },
    
    /**
     * Configura event listeners para ubicaciones múltiples
     */
    setupLocationEventListeners() {
        const locationCells = this.container.querySelectorAll('.multiple-locations-indicator');
        locationCells.forEach(indicator => {
            indicator.addEventListener('click', (e) => {
                e.stopPropagation();
                const row = indicator.closest('.contract-row');
                const contractId = row.dataset.id;
                this.showLocationDetails(contractId);
            });
        });
    },
    
    /**
     * Muestra detalles de ubicaciones múltiples
     */
    showLocationDetails(contractId) {
        const contract = this.getContractById(contractId);
        if (!contract) return;
        
        const ubicaciones = this.getContractLocations(contract);
        
        const content = `
            <div class="locations-detail">
                <h4>Ubicaciones del Proyecto</h4>
                <div class="locations-list">
                    ${ubicaciones.map((ubicacion, index) => `
                        <div class="location-item ${index === 0 ? 'principal' : 'additional'}">
                            <i data-lucide="map-pin" class="location-icon"></i>
                            <span class="location-name">${ubicacion.subregion} - ${ubicacion.municipio}</span>
                            ${index === 0 ? '<span class="principal-tag">Principal</span>' : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        UIComponents.createModal('Ubicaciones del Contrato', content, { size: 'medium' });
    },
    
    /**
     * Maneja ordenamiento con soporte para ubicaciones
     */
    handleSort(column) {
        if (this.sortColumn === column) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = column;
            this.sortDirection = 'asc';
        }
        
        this.filteredContracts = Filter.sortContracts(this.filteredContracts, column, this.sortDirection);
        this.currentPage = 1;
        this.render();
        this.updateSortIcons(column, this.sortDirection);
    },
    
    /**
     * Actualiza iconos de ordenamiento en header fijo
     */
    updateSortIcons(activeColumn, direction) {
        const headers = this.container.querySelectorAll('.table-header-fixed .sortable');
        headers.forEach(header => {
            const icon = header.querySelector('.sort-icon');
            if (header.dataset.sort === activeColumn) {
                icon.setAttribute('data-lucide', direction === 'asc' ? 'chevron-up' : 'chevron-down');
            } else {
                icon.setAttribute('data-lucide', 'chevrons-up-down');
            }
        });
        lucide.createIcons();
    },
    
    /**
     * Genera paginación
     */
    generatePagination(totalPages) {
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);
        const pages = [];
        
        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }
        
        return `
            <div class="table-pagination">
                <div class="pagination-info">
                    <div class="page-size-selector">
                        <label>Mostrar:</label>
                        <select class="form-select page-size-select" onchange="ContractsManager.changePageSize(this.value)">
                            <option value="10" ${this.pageSize === 10 ? 'selected' : ''}>10</option>
                            <option value="15" ${this.pageSize === 15 ? 'selected' : ''}>15</option>
                            <option value="25" ${this.pageSize === 25 ? 'selected' : ''}>25</option>
                            <option value="50" ${this.pageSize === 50 ? 'selected' : ''}>50</option>
                            <option value="100" ${this.pageSize === 100 ? 'selected' : ''}>100</option>
                            <option value="200" ${this.pageSize === 200 ? 'selected' : ''}>200</option>
                        </select>
                    </div>
                </div>
                
                <div class="pagination-controls">
                    <button class="btn-icon-only" onclick="ContractsManager.goToPage(1)" 
                            ${this.currentPage === 1 ? 'disabled' : ''} title="Primera página">
                        <i data-lucide="chevrons-left" class="pagination-icon"></i>
                    </button>
                    
                    <button class="btn-icon-only" onclick="ContractsManager.goToPage(${this.currentPage - 1})" 
                            ${this.currentPage === 1 ? 'disabled' : ''} title="Página anterior">
                        <i data-lucide="chevron-left" class="pagination-icon"></i>
                    </button>
                    
                    <div class="page-numbers">
                        ${pages.map(page => `
                            <button class="page-btn ${page === this.currentPage ? 'active' : ''}" 
                                    onclick="ContractsManager.goToPage(${page})">
                                ${page}
                            </button>
                        `).join('')}
                    </div>
                    
                    <button class="btn-icon-only" onclick="ContractsManager.goToPage(${this.currentPage + 1})" 
                            ${this.currentPage === totalPages ? 'disabled' : ''} title="Página siguiente">
                        <i data-lucide="chevron-right" class="pagination-icon"></i>
                    </button>
                    
                    <button class="btn-icon-only" onclick="ContractsManager.goToPage(${totalPages})" 
                            ${this.currentPage === totalPages ? 'disabled' : ''} title="Última página">
                        <i data-lucide="chevrons-right" class="pagination-icon"></i>
                    </button>
                </div>
            </div>
        `;
    },
    
    // Resto de métodos sin cambios importantes
    setupEventListeners() {},
    
    getPaginatedData() {
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        return this.filteredContracts.slice(startIndex, endIndex);
    },
    
    goToPage(page) {
        const totalPages = Math.ceil(this.filteredContracts.length / this.pageSize);
        
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.render();
            
            const container = this.container.querySelector('.table-body-scrollable');
            if (container) {
                container.scrollTop = 0;
            }
        }
    },
    
    changePageSize(newSize) {
        this.pageSize = parseInt(newSize);
        this.currentPage = 1;
        this.render();
        Storage.saveUserConfig('pageSize', this.pageSize);
    },
    
    changeView(view) {
        const toggles = this.container.querySelectorAll('.view-toggle');
        toggles.forEach(toggle => {
            toggle.classList.toggle('active', toggle.dataset.view === view);
        });
        
        if (view === 'cards') {
            UX.showToast('Vista de tarjetas - Próximamente', 'info');
        }
        
        Storage.saveUserConfig('viewMode', view);
    },
    
    highlightRow(row) {
        row.style.transform = 'translateX(4px)';
        row.style.boxShadow = '0 2px 8px rgba(1, 141, 56, 0.15)';
    },
    
    unhighlightRow(row) {
        row.style.transform = 'translateX(0)';
        row.style.boxShadow = 'none';
    },
    
    // Métodos CRUD mantienen funcionalidad existente
    viewContract(contractId) {
        const contract = this.getContractById(contractId);
        if (contract) {
            UIComponents.createContractModal('view', contract);
        }
    },
    
    editContract(contractId) {
        const contract = this.getContractById(contractId);
        if (contract) {
            // Limpiar y migrar datos antes de editar
            const cleanedContract = DataUtils.cleanContractData({ ...contract });
            UIComponents.createContractModal('edit', cleanedContract);
        }
    },
    
    async deleteContract(contractId) {
        const contract = this.getContractById(contractId);
        if (!contract) return;
        
        const confirmed = await UX.showConfirmDialog(
            'Eliminar Contrato',
            `¿Estás seguro de que deseas eliminar el contrato "${contract.contrato}"? Esta acción no se puede deshacer.`,
            null,
            null
        );
        
        if (confirmed) {
            try {
                await getContractsCollection().doc(contractId).delete();
                
                this.allContracts = this.allContracts.filter(c => c.id !== contractId);
                this.filteredContracts = this.filteredContracts.filter(c => c.id !== contractId);
                
                this.render();
                UX.showToast('Contrato eliminado exitosamente', 'success');
                
                if (typeof Dashboard !== 'undefined') {
                    Dashboard.refreshData();
                }
                
            } catch (error) {
                console.error('Error eliminando contrato:', error);
                UX.showToast('Error al eliminar el contrato', 'error');
            }
        }
    },
    
    duplicateContract(contractId) {
        const contract = this.getContractById(contractId);
        if (contract) {
            const duplicatedData = { ...contract };
            delete duplicatedData.id;
            duplicatedData.contrato = `${contract.contrato} - COPIA`;
            duplicatedData.estado_cto = 'En estructuración';
            duplicatedData.fecha_actualizacion = new Date().toISOString().split('T')[0];
            
            UIComponents.createContractModal('create', duplicatedData);
        }
    },
    
    getContractById(contractId) {
        return this.allContracts.find(contract => contract.id === contractId);
    },
    
    showFullText(contractId, field) {
        const contract = this.getContractById(contractId);
        if (contract && contract[field]) {
            const fieldLabels = {
                'objeto': 'Objeto del Contrato',
                'observacion': 'Observaciones',
                'supervisor': 'Supervisor'
            };
            
            const title = fieldLabels[field] || 'Información';
            const content = `
                <div class="full-text-content">
                    <p>${contract[field].replace(/\n/g, '<br>')}</p>
                </div>
            `;
            
            UIComponents.createModal(title, content, { size: 'medium' });
        }
    },
    
    showTableSettings() {
        // Obtener configuración actual
        const currentSettings = this.getTableSettings();
        
        const content = `
            <div class="table-settings-content" id="tableSettingsContent">
                <div class="setting-group">
                    <h4>Columnas Visibles</h4>
                    <div class="columns-checkboxes" id="columnsCheckboxes">
                        <label class="column-checkbox">
                            <input type="checkbox" data-column="contrato" ${currentSettings.columns.contrato ? 'checked' : ''}>
                            <span class="checkbox-label">Contrato</span>
                        </label>
                        <label class="column-checkbox">
                            <input type="checkbox" data-column="objeto" ${currentSettings.columns.objeto ? 'checked' : ''}>
                            <span class="checkbox-label">Objeto</span>
                        </label>
                        <label class="column-checkbox">
                            <input type="checkbox" data-column="estado" ${currentSettings.columns.estado ? 'checked' : ''}>
                            <span class="checkbox-label">Estado</span>
                        </label>
                        <label class="column-checkbox">
                            <input type="checkbox" data-column="ubicacion" ${currentSettings.columns.ubicacion ? 'checked' : ''}>
                            <span class="checkbox-label">Ubicación</span>
                        </label>
                        <label class="column-checkbox">
                            <input type="checkbox" data-column="vigencia" ${currentSettings.columns.vigencia ? 'checked' : ''}>
                            <span class="checkbox-label">Vigencia</span>
                        </label>
                        <label class="column-checkbox">
                            <input type="checkbox" data-column="valor" ${currentSettings.columns.valor ? 'checked' : ''}>
                            <span class="checkbox-label">Valor</span>
                        </label>
                        <label class="column-checkbox">
                            <input type="checkbox" data-column="avance" ${currentSettings.columns.avance ? 'checked' : ''}>
                            <span class="checkbox-label">Avance</span>
                        </label>
                    </div>
                </div>
                
                <div class="setting-group">
                    <h4>Opciones de Visualización</h4>
                    <label class="option-checkbox">
                        <input type="checkbox" data-option="alternateRows" ${currentSettings.options.alternateRows ? 'checked' : ''}>
                        <span class="checkbox-label">Mostrar filas alternas</span>
                    </label>
                    <label class="option-checkbox">
                        <input type="checkbox" data-option="hoverHighlight" ${currentSettings.options.hoverHighlight ? 'checked' : ''}>
                        <span class="checkbox-label">Resaltado al pasar el mouse</span>
                    </label>
                    <label class="option-checkbox">
                        <input type="checkbox" data-option="compactMode" ${currentSettings.options.compactMode ? 'checked' : ''}>
                        <span class="checkbox-label">Modo compacto</span>
                    </label>
                </div>
                
                <div class="setting-group">
                    <h4>Acciones Rápidas</h4>
                    <div class="quick-actions">
                        <button type="button" class="btn-secondary btn-small" onclick="ContractsManager.selectAllColumns()">
                            <i data-lucide="check-square" class="btn-icon"></i>
                            Mostrar Todo
                        </button>
                        <button type="button" class="btn-secondary btn-small" onclick="ContractsManager.selectEssentialColumns()">
                            <i data-lucide="eye" class="btn-icon"></i>
                            Solo Esenciales
                        </button>
                        <button type="button" class="btn-secondary btn-small" onclick="ContractsManager.resetTableSettings()">
                            <i data-lucide="refresh-cw" class="btn-icon"></i>
                            Restablecer
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        const footer = `
            <button class="btn-secondary" onclick="UIComponents.closeModal(this.closest('.modal-overlay'))">
                Cancelar
            </button>
            <button class="btn-primary" onclick="ContractsManager.applyTableSettings()">
                <i data-lucide="check" class="btn-icon"></i>
                Aplicar Cambios
            </button>
        `;
        
        const modal = UIComponents.createModal('Configuración de Tabla', content, { footer });
        
        // Inicializar iconos
        lucide.createIcons();
    },
    
    exportData() {
        if (this.filteredContracts.length === 0) {
            UX.showToast('No hay datos para exportar', 'warning');
            return;
        }
        
        // Obtener solo los datos actualmente visibles en la tabla (con filtros aplicados)
        const visibleData = this.getPaginatedData();
        
        if (visibleData.length === 0) {
            UX.showToast('No hay datos visibles para exportar', 'warning');
            return;
        }
        
        // Confirmar exportación
        const totalFiltered = this.filteredContracts.length;
        const totalVisible = visibleData.length;
        
        let message = '';
        if (totalVisible === totalFiltered) {
            message = `¿Exportar ${totalVisible} contratos a Excel?`;
        } else {
            message = `¿Exportar los ${totalVisible} contratos de la página actual?\n\n(Total filtrado: ${totalFiltered} contratos)`;
        }
        
        UX.showConfirmDialog(
            'Exportar a Excel',
            message,
            () => {
                // Preparar datos para exportación
                const exportData = visibleData.map(contract => {
                    const exportContract = { ...contract };
                    delete exportContract.id;
                    return exportContract;
                });
                
                // Generar nombre de archivo con fecha y hora
                const now = new Date();
                const dateStr = now.toISOString().split('T')[0];
                const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
                const filename = `contratos_${dateStr}_${timeStr}.xlsx`;
                
                // Exportar a Excel
                Export.toXLSX(exportData, filename, 'Contratos Filtrados');
            }
        );
    },

    /**
     * Exporta todos los datos filtrados (no solo la página actual) - NUEVA FUNCIÓN
     */
    exportAllFiltered() {
        if (this.filteredContracts.length === 0) {
            UX.showToast('No hay datos para exportar', 'warning');
            return;
        }
        
        UX.showConfirmDialog(
            'Exportar Todos los Filtrados',
            `¿Exportar todos los ${this.filteredContracts.length} contratos filtrados a Excel?`,
            () => {
                const exportData = this.filteredContracts.map(contract => {
                    const exportContract = { ...contract };
                    delete exportContract.id;
                    return exportContract;
                });
                
                const now = new Date();
                const dateStr = now.toISOString().split('T')[0];
                const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
                const filename = `contratos_completo_${dateStr}_${timeStr}.xlsx`;
                
                Export.toXLSX(exportData, filename, 'Todos los Contratos');
            }
        );
    },
    





    async refreshTable() {
        try {
            await this.loadContracts();
            
            if (typeof Dashboard !== 'undefined') {
                const currentFilters = Dashboard.getActiveFilters();
                this.applyFilters(currentFilters);
            } else {
                this.render();
            }
            
        } catch (error) {
            console.error('Error refrescando tabla:', error);
            UX.showToast('Error al actualizar la tabla', 'error');
        }
    },
    
    loadSavedSettings() {
        const savedPageSize = Storage.getUserConfig('pageSize', 15);
        const savedViewMode = Storage.getUserConfig('viewMode', 'table');
        
        this.pageSize = savedPageSize;
    },


    /**
     * Obtiene configuración actual de la tabla
     */
    getTableSettings() {
        const defaultSettings = {
            columns: {
                contrato: true,
                objeto: true,
                estado: true,
                ubicacion: true,
                vigencia: true,
                valor: true,
                avance: true
            },
            options: {
                alternateRows: true,
                hoverHighlight: true,
                compactMode: false
            }
        };
        
        return Storage.getUserConfig('tableSettings', defaultSettings);
    },

    /**
     * Guarda configuración de tabla
     */
    saveTableSettings(settings) {
        Storage.saveUserConfig('tableSettings', settings);
        this.currentTableSettings = settings;
    },

    /**
     * Aplica configuración de tabla desde el modal
     */
    applyTableSettings() {
        const modal = document.querySelector('.modal-overlay');
        if (!modal) return;
        
        const settings = {
            columns: {},
            options: {}
        };
        
        // Obtener configuración de columnas
        const columnCheckboxes = modal.querySelectorAll('[data-column]');
        columnCheckboxes.forEach(checkbox => {
            const column = checkbox.dataset.column;
            settings.columns[column] = checkbox.checked;
        });
        
        // Obtener configuración de opciones
        const optionCheckboxes = modal.querySelectorAll('[data-option]');
        optionCheckboxes.forEach(checkbox => {
            const option = checkbox.dataset.option;
            settings.options[option] = checkbox.checked;
        });
        
        // Validar que al menos una columna esté seleccionada
        const hasVisibleColumns = Object.values(settings.columns).some(visible => visible);
        if (!hasVisibleColumns) {
            UX.showToast('Debe seleccionar al menos una columna', 'warning');
            return;
        }
        
        // Guardar y aplicar configuración
        this.saveTableSettings(settings);
        this.applyColumnVisibility(settings);
        this.applyTableOptions(settings);
        
        // Cerrar modal
        UIComponents.closeModal(modal);
        
        UX.showToast('Configuración aplicada exitosamente', 'success');
    },

    /**
     * Aplica visibilidad de columnas
     */
    applyColumnVisibility(settings) {
        const table = this.container;
        if (!table) return;
        
        // Mapeo de columnas con sus índices
        const columnMapping = {
            contrato: 1,
            objeto: 2,
            estado: 3,
            ubicacion: 4,
            vigencia: 5,
            valor: 6,
            avance: 7
        };
        
        Object.entries(settings.columns).forEach(([column, visible]) => {
            const columnIndex = columnMapping[column];
            if (columnIndex) {
                const headerCells = table.querySelectorAll(`.data-table-header th:nth-child(${columnIndex})`);
                const bodyCells = table.querySelectorAll(`.data-table-body td:nth-child(${columnIndex})`);
                
                const display = visible ? '' : 'none';
                
                headerCells.forEach(cell => {
                    cell.style.display = display;
                });
                
                bodyCells.forEach(cell => {
                    cell.style.display = display;
                });
            }
        });
    },

    /**
     * Aplica opciones de visualización
     */
    applyTableOptions(settings) {
        const table = this.container;
        if (!table) return;
        
        const contractsSection = table.querySelector('.contracts-section-improved');
        if (!contractsSection) return;
        
        // Aplicar/quitar clases según configuración
        if (settings.options.alternateRows) {
            contractsSection.classList.add('alternate-rows');
        } else {
            contractsSection.classList.remove('alternate-rows');
        }
        
        if (settings.options.hoverHighlight) {
            contractsSection.classList.add('hover-highlight');
        } else {
            contractsSection.classList.remove('hover-highlight');
        }
        
        if (settings.options.compactMode) {
            contractsSection.classList.add('compact-mode');
        } else {
            contractsSection.classList.remove('compact-mode');
        }
        
        // Forzar re-render de iconos en modo compacto
        if (settings.options.compactMode) {
            setTimeout(() => {
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }
            }, 100);
        }
    },




    /**
     * Selecciona todas las columnas
     */
    selectAllColumns() {
        const modal = document.querySelector('.modal-overlay');
        if (!modal) return;
        
        const checkboxes = modal.querySelectorAll('[data-column]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = true;
        });
    },

    /**
     * Selecciona solo columnas esenciales
     */
    selectEssentialColumns() {
        const modal = document.querySelector('.modal-overlay');
        if (!modal) return;
        
        const essentialColumns = ['contrato', 'objeto', 'estado'];
        const checkboxes = modal.querySelectorAll('[data-column]');
        
        checkboxes.forEach(checkbox => {
            const column = checkbox.dataset.column;
            checkbox.checked = essentialColumns.includes(column);
        });
    },

    /**
     * Restablece configuración de tabla
     */
    resetTableSettings() {
        const modal = document.querySelector('.modal-overlay');
        if (!modal) return;
        
        // Restablecer checkboxes a valores por defecto
        const checkboxes = modal.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            if (checkbox.dataset.column) {
                checkbox.checked = true; // Todas las columnas visibles por defecto
            } else if (checkbox.dataset.option) {
                const option = checkbox.dataset.option;
                checkbox.checked = option === 'alternateRows' || option === 'hoverHighlight';
            }
        });
    },





};
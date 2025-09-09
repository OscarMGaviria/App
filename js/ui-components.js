// ui-components.js - Componentes UI con Soporte para Múltiples Ubicaciones

const UIComponents = {
    /**
     * Inicializa los componentes UI
     */
    init() {
        this.setupGlobalEventListeners();
    },

    /**
     * Configura event listeners globales
     */
    setupGlobalEventListeners() {
        // Cerrar modales con ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // Cerrar modales clickeando fuera
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.closeModal(e.target);
            }
        });
    },

    /**
     * Crea modal básico
     */
    createModal(title, content, options = {}) {
        const defaultOptions = {
            size: 'medium',
            closable: true,
            footer: null,
            onClose: null
        };
        
        const opts = { ...defaultOptions, ...options };
        
        const modal = DOM.create('div', ['modal-overlay']);
        const sizeClass = `modal-${opts.size}`;
        
        modal.innerHTML = `
            <div class="modal-container ${sizeClass}">
                <div class="modal-header">
                    <h3>${title}</h3>
                    ${opts.closable ? `
                        <button class="modal-close" onclick="UIComponents.closeModal(this.closest('.modal-overlay'))">
                            <i data-lucide="x" class="close-icon"></i>
                        </button>
                    ` : ''}
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                ${opts.footer ? `
                    <div class="modal-footer">
                        ${opts.footer}
                    </div>
                ` : ''}
            </div>
        `;
        
        document.body.appendChild(modal);
        lucide.createIcons();
        
        // Agregar callback de cierre
        if (opts.onClose) {
            modal.addEventListener('modal-close', opts.onClose);
        }
        
        return modal;
    },

    /**
     * Crea modal de confirmación
     */
    createConfirmModal(title, message, onConfirm, onCancel = null) {
        const content = `
            <div class="confirm-content">
                <div class="confirm-icon">
                    <i data-lucide="alert-triangle" class="warning-icon"></i>
                </div>
                <p class="confirm-message">${message}</p>
            </div>
        `;
        
        const footer = `
            <button class="btn-secondary" id="cancelBtn">
                <i data-lucide="x" class="btn-icon"></i>
                Cancelar
            </button>
            <button class="btn-primary" id="confirmBtn">
                <i data-lucide="check" class="btn-icon"></i>
                Confirmar
            </button>
        `;
        
        const modal = this.createModal(title, content, {
            size: 'small',
            footer: footer,
            closable: false
        });
        
        // Event listeners
        const confirmBtn = modal.querySelector('#confirmBtn');
        const cancelBtn = modal.querySelector('#cancelBtn');
        
        confirmBtn.onclick = () => {
            this.closeModal(modal);
            if (onConfirm) onConfirm();
        };
        
        cancelBtn.onclick = () => {
            this.closeModal(modal);
            if (onCancel) onCancel();
        };
        
        return modal;
    },

    /**
     * Crea modal de contrato (CRUD) con múltiples ubicaciones
     */
    createContractModal(mode, contractData = null) {
        const isEdit = mode === 'edit';
        const isView = mode === 'view';
        const title = isView ? 'Detalles del Contrato' : 
                     isEdit ? 'Editar Contrato' : 'Nuevo Contrato';
        
        const content = this.generateContractForm(mode, contractData);
        
        const footer = isView ? `
            <button class="btn-secondary" onclick="UIComponents.closeModal(this.closest('.modal-overlay'))">
                <i data-lucide="x" class="btn-icon"></i>
                Cerrar
            </button>
        ` : `
            <button class="btn-secondary" onclick="UIComponents.closeModal(this.closest('.modal-overlay'))">
                <i data-lucide="x" class="btn-icon"></i>
                Cancelar
            </button>
            <button class="btn-primary" id="saveContractBtn">
                <i data-lucide="save" class="btn-icon"></i>
                ${isEdit ? 'Actualizar' : 'Guardar'} Contrato
            </button>
        `;
        
        const modal = this.createModal(title, content, {
            size: 'large',
            footer: footer
        });
        
        // Inicializar pestañas
        this.initTabs(modal);
        
        // Si no es solo vista, configurar validaciones y guardado
        if (!isView) {
            this.setupContractFormValidation(modal, isEdit, contractData);
        }
        
        // Inicializar sistema de ubicaciones
        this.initLocationSystem(modal, contractData, isView);
        
        return modal;
    },

    /**
     * Genera formulario de contrato con pestañas
     */
    generateContractForm(mode, data = null) {
        const isView = mode === 'view';
        const readonly = isView ? 'readonly' : '';
        const disabled = isView ? 'disabled' : '';
        
        return `
            <div class="tabs-container">
                <div class="tabs-nav">
                    <button class="tab-button active" data-tab="general">
                        <i data-lucide="file-text" class="tab-icon"></i>
                        General
                    </button>
                    <button class="tab-button" data-tab="ubicacion">
                        <i data-lucide="map-pin" class="tab-icon"></i>
                        Ubicación
                    </button>
                    <button class="tab-button" data-tab="seguimiento">
                        <i data-lucide="activity" class="tab-icon"></i>
                        Seguimiento
                    </button>
                    <button class="tab-button" data-tab="financiero">
                        <i data-lucide="dollar-sign" class="tab-icon"></i>
                        Financiero
                    </button>
                    <button class="tab-button" data-tab="observaciones">
                        <i data-lucide="message-square" class="tab-icon"></i>
                        Observaciones
                    </button>
                </div>
                
                <div class="tab-content active" id="tab-general">
                    ${this.generateGeneralTab(data, readonly, disabled)}
                </div>
                
                <div class="tab-content" id="tab-ubicacion">
                    ${this.generateUbicacionTab(data, readonly, disabled)}
                </div>
                
                <div class="tab-content" id="tab-seguimiento">
                    ${this.generateSeguimientoTab(data, readonly, disabled)}
                </div>
                
                <div class="tab-content" id="tab-financiero">
                    ${this.generateFinancieroTab(data, readonly, disabled)}
                </div>
                
                <div class="tab-content" id="tab-observaciones">
                    ${this.generateObservacionesTab(data, readonly, disabled)}
                </div>
            </div>
        `;
    },

    /**
     * Genera pestaña General (sin cambios)
     */
    generateGeneralTab(data, readonly, disabled) {
        return `
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="hash" class="label-icon"></i>
                        Número de Contrato <span class="required">*</span>
                    </label>
                    <input type="text" class="form-input" name="contrato" ${readonly}
                           value="${data?.contrato || ''}" placeholder="Ej: 001-2024">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="calendar" class="label-icon"></i>
                        Vigencia <span class="required">*</span>
                    </label>
                    <select class="form-select" name="vigencia" ${disabled}>
                        <option value="">Seleccionar vigencia</option>
                        <option value="2024" ${data?.vigencia === '2024' ? 'selected' : ''}>2024</option>
                        <option value="2025" ${data?.vigencia === '2025' ? 'selected' : ''}>2025</option>
                        <option value="2026" ${data?.vigencia === '2026' ? 'selected' : ''}>2026</option>
                    </select>
                </div>
                
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="file-text" class="label-icon"></i>
                        Objeto del Contrato <span class="required">*</span>
                    </label>
                    <textarea class="form-textarea" name="objeto" ${readonly} rows="3"
                              placeholder="Descripción detallada del objeto contractual">${data?.objeto || ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="building" class="label-icon"></i>
                        Contratista <span class="required">*</span>
                    </label>
                    <input type="text" class="form-input" name="contratista" ${readonly}
                           value="${data?.contratista || ''}" placeholder="Nombre del contratista">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="flag" class="label-icon"></i>
                        Estado del Contrato
                    </label>
                    <select class="form-select" name="estado_cto" ${disabled}>
                        <option value="">Seleccionar estado</option>
                        <option value="En estructuración" ${data?.estado_cto === 'En estructuración' ? 'selected' : ''}>En estructuración</option>
                        <option value="En Perfeccionamiento" ${data?.estado_cto === 'En Perfeccionamiento' ? 'selected' : ''}>En Perfeccionamiento</option>
                        <option value="En Ejecución" ${data?.estado_cto === 'En Ejecución' ? 'selected' : ''}>En Ejecución</option>
                        <option value="Suspendido" ${data?.estado_cto === 'Suspendido' ? 'selected' : ''}>Suspendido</option>
                        <option value="Terminado" ${data?.estado_cto === 'Terminado' ? 'selected' : ''}>Terminado</option>
                        <option value="Por liquidar" ${data?.estado_cto === 'Por liquidar' ? 'selected' : ''}>Por liquidar</option>
                        <option value="Liquidado" ${data?.estado_cto === 'Liquidado' ? 'selected' : ''}>Liquidado</option>
                        <option value="Anulado" ${data?.estado_cto === 'Anulado' ? 'selected' : ''}>Anulado</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="building-2" class="label-icon"></i>
                        Dependencia <span class="required">*</span>
                    </label>
                    <select class="form-select" name="dependencia" ${disabled}>
                        <option value="">Seleccionar dependencia</option>
                        <option value="Dirección Asuntos Legales" ${data?.dependencia === 'Dirección Asuntos Legales' ? 'selected' : ''}>Dirección Asuntos Legales</option>
                        <option value="Dirección Desarrollo Físico" ${data?.dependencia === 'Dirección Desarrollo Físico' ? 'selected' : ''}>Dirección Desarrollo Físico</option>
                        <option value="Dirección Estructuración Proyectos" ${data?.dependencia === 'Dirección Estructuración Proyectos' ? 'selected' : ''}>Dirección Estructuración Proyectos</option>
                        <option value="Dirección Gestión Predial" ${data?.dependencia === 'Dirección Gestión Predial' ? 'selected' : ''}>Dirección Gestión Predial</option>
                        <option value="Dirección Gestión Social y Ambiental" ${data?.dependencia === 'Dirección Gestión Social y Ambiental' ? 'selected' : ''}>Dirección Gestión Social y Ambiental</option>
                        <option value="Dirección Instrumentos Financiación" ${data?.dependencia === 'Dirección Instrumentos Financiación' ? 'selected' : ''}>Dirección Instrumentos Financiación</option>
                        <option value="Dirección Proyectos Especiales" ${data?.dependencia === 'Dirección Proyectos Especiales' ? 'selected' : ''}>Dirección Proyectos Especiales</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="user" class="label-icon"></i>
                        Supervisor
                    </label>
                    <input type="text" class="form-input" name="supervisor" ${readonly}
                        value="${data?.supervisor || ''}" placeholder="Nombre del supervisor">
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="users" class="label-icon"></i>
                        Interventoría
                    </label>
                    <input type="text" class="form-input" name="interventoria" ${readonly}
                        value="${data?.interventoria || ''}" placeholder="Empresa o persona de interventoría">
                </div>
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="bar-chart" class="label-icon"></i>
                        Indicadores
                    </label>
                    <select class="form-select" name="indicadores" ${disabled}>
                        <option value="">Seleccionar indicador</option>
                        <option value="Vía primaria mantenida" ${data?.indicadores === 'Vía primaria mantenida' ? 'selected' : ''}>Vía primaria mantenida</option>
                        <option value="Cables aéreos sostenibles construidos y operando" ${data?.indicadores === 'Cables aéreos sostenibles construidos y operando' ? 'selected' : ''}>Cables aéreos sostenibles construidos y operando</option>
                        <option value="Muelles o embarcaderos mejorados" ${data?.indicadores === 'Muelles o embarcaderos mejorados' ? 'selected' : ''}>Muelles o embarcaderos mejorados</option>
                        <option value="Vías secundarias mejoradas" ${data?.indicadores === 'Vías secundarias mejoradas' ? 'selected' : ''}>Vías secundarias mejoradas</option>
                        <option value="Vías secundarias mantenidas" ${data?.indicadores === 'Vías secundarias mantenidas' ? 'selected' : ''}>Vías secundarias mantenidas</option>
                        <option value="Vías terciarias mantenidas" ${data?.indicadores === 'Vías terciarias mantenidas' ? 'selected' : ''}>Vías terciarias mantenidas</option>
                        <option value="Vía urbana mejorada" ${data?.indicadores === 'Vía urbana mejorada' ? 'selected' : ''}>Vía urbana mejorada</option>
                        <option value="Estudios y diseños para proyectos de infraestructura realizados" ${data?.indicadores === 'Estudios y diseños para proyectos de infraestructura realizados' ? 'selected' : ''}>Estudios y diseños para proyectos de infraestructura realizados</option>
                        <option value="Vía férrea estructurada" ${data?.indicadores === 'Vía férrea estructurada' ? 'selected' : ''}>Vía férrea estructurada</option>
                        <option value="Estudios de preinversión para el sistema férreo realizado" ${data?.indicadores === 'Estudios de preinversión para el sistema férreo realizado' ? 'selected' : ''}>Estudios de preinversión para el sistema férreo realizado</option>
                        <option value="Sistema de transporte público de pasajeros cofinanciado" ${data?.indicadores === 'Sistema de transporte público de pasajeros cofinanciado' ? 'selected' : ''}>Sistema de transporte público de pasajeros cofinanciado</option>
                    </select>
                </div>
            </div>
        `;
    },

    /**
     * Genera pestaña Ubicación con sistema de múltiples ubicaciones
     */
    generateUbicacionTab(data, readonly, disabled) {
        return `
            <div class="form-grid">
                <!-- Ubicación Principal -->
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="map-pin" class="label-icon"></i>
                        Ubicación Principal <span class="required">*</span>
                    </label>
                    <div class="location-row">
                        <div class="location-select-group">
                            <select class="form-select" id="subregionPrincipal" name="subregion_principal" ${disabled}>
                                <option value="">Seleccionar subregión</option>
                                ${LocationUtils.generateSubregionOptions()}
                            </select>
                        </div>
                        <div class="location-select-group">
                            <select class="form-select" id="municipioPrincipal" name="municipio_principal" ${disabled}>
                                <option value="">Seleccionar municipio</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <!-- Ubicaciones Adicionales -->
                ${!readonly ? `
                    <div class="form-group form-group-full">
                        <label class="form-label">
                            <i data-lucide="plus-circle" class="label-icon"></i>
                            Ubicaciones Adicionales
                            <span class="optional-text">(Opcional - Para proyectos multi-municipales)</span>
                        </label>
                        <div class="additional-locations-container">
                            <div class="location-row">
                                <div class="location-select-group">
                                    <select class="form-select" id="subregionAdicional">
                                        <option value="">Seleccionar subregión</option>
                                        ${LocationUtils.generateSubregionOptions()}
                                    </select>
                                </div>
                                <div class="location-select-group">
                                    <select class="form-select" id="municipioAdicional">
                                        <option value="">Seleccionar municipio</option>
                                    </select>
                                </div>
                                <div class="location-actions">
                                    <button type="button" class="btn-primary" id="addLocationBtn">
                                        <i data-lucide="plus" class="btn-icon"></i>
                                        Agregar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}
                
                <!-- Lista de Ubicaciones Seleccionadas -->
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="map" class="label-icon"></i>
                        Ubicaciones del Proyecto
                    </label>
                    <div class="selected-locations" id="selectedLocations">
                        <!-- Se llena dinámicamente -->
                    </div>
                </div>
                <!-- Coordenadas Geográficas -->
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="map-pin" class="label-icon"></i>
                        Coordenadas Geográficas
                        <span class="optional-text">(Opcional - Formato: Latitud, Longitud)</span>
                    </label>
                    <div class="coordinates-container" id="coordinatesContainer">
                        <!-- Se llena dinámicamente -->
                    </div>
                    ${!readonly ? `
                        <div class="coordinates-input-row">
                            <input type="text" class="form-input coordinate-input" id="latitudInput" 
                                placeholder="Latitud (ej: 6.2442)" pattern="^-?[0-9]+(\\.[0-9]+)?$">
                            <input type="text" class="form-input coordinate-input" id="longitudInput" 
                                placeholder="Longitud (ej: -75.5812)" pattern="^-?[0-9]+(\\.[0-9]+)?$">
                            <button type="button" class="btn-primary" id="addCoordinateBtn">
                                <i data-lucide="plus" class="btn-icon"></i>
                                Agregar
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    },

    /**
     * Genera pestaña Seguimiento (sin cambios)
     */
    generateSeguimientoTab(data, readonly, disabled) {
        return `
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="calendar" class="label-icon"></i>
                        Fecha de Inicio
                    </label>
                    <input type="date" class="form-input" name="fecha_inicio" ${readonly}
                           value="${data?.fecha_inicio || ''}">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="calendar-x" class="label-icon"></i>
                        Fecha de Terminación
                    </label>
                    <input type="date" class="form-input" name="fecha_termina" ${readonly}
                           value="${data?.fecha_termina || ''}">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="activity" class="label-icon"></i>
                        Avance Físico (%)
                    </label>
                    <input type="number" class="form-input" name="avance_fisico" ${readonly}
                           value="${data?.avance_fisico || '0'}" min="0" max="100" step="0.1">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="trending-up" class="label-icon"></i>
                        Avance Financiero (%)
                    </label>
                    <input type="number" class="form-input" name="avance_financiero" ${readonly}
                           value="${data?.avance_financiero || '0'}" min="0" max="100" step="0.1">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="target" class="label-icon"></i>
                        Meta
                    </label>
                    <input type="text" class="form-input" name="meta" ${readonly}
                           value="${data?.meta || ''}" placeholder="Meta del proyecto">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="package" class="label-icon"></i>
                        Unidad de Medida
                    </label>
                    <select class="form-select" name="unidad" ${disabled}>
                        <option value="">Seleccionar unidad</option>
                        <option value="Kilómetro" ${data?.unidad === 'Kilómetro' ? 'selected' : ''}>Kilómetro</option>
                        <option value="Número" ${data?.unidad === 'Número' ? 'selected' : ''}>Número</option>
                        <option value="Otro" ${data?.unidad === 'Otro' ? 'selected' : ''}>Otro</option>
                    </select>
                </div>
                
            </div>
        `;
    },

    /**
     * Genera pestaña Financiero (sin cambios)
     */
    generateFinancieroTab(data, readonly, disabled) {
        return `
            <div class="form-grid">
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="dollar-sign" class="label-icon"></i>
                        Aporte Departamento
                    </label>
                    <input type="number" class="form-input money-input" name="aporte_dto" ${readonly}
                           value="${data?.aporte_dto || '0'}" min="0" step="1000">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="landmark" class="label-icon"></i>
                        Aporte Municipio
                    </label>
                    <input type="number" class="form-input money-input" name="aporte_mpio" ${readonly}
                           value="${data?.aporte_mpio || '0'}" min="0" step="1000">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="calculator" class="label-icon"></i>
                        Aporte Total
                    </label>
                    <input type="number" class="form-input money-input" name="aporte_total" readonly
                           value="${data?.aporte_total || '0'}" min="0">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="percent" class="label-icon"></i>
                        % Departamento
                    </label>
                    <input type="number" class="form-input" name="percen_dtop" ${readonly}
                           value="${data?.percen_dtop || '0'}" min="0" max="100" step="0.1">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="percent" class="label-icon"></i>
                        % Municipio
                    </label>
                    <input type="number" class="form-input" name="percen_mpio" ${readonly}
                           value="${data?.percen_mpio || '0'}" min="0" max="100" step="0.1">
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="credit-card" class="label-icon"></i>
                        Desembolso
                    </label>
                    <input type="number" class="form-input money-input" name="desembolso" ${readonly}
                           value="${data?.desembolso || '0'}" min="0" step="1000">
                </div>
                
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="banknote" class="label-icon"></i>
                        Financiación
                    </label>
                    <select class="form-select" name="financiacion" ${disabled}>
                        <option value="">Seleccionar fuente de financiación</option>
                        <option value="Recursos propios" ${data?.financiacion === 'Recursos propios' ? 'selected' : ''}>Recursos propios</option>
                        <option value="Regalías" ${data?.financiacion === 'Regalías' ? 'selected' : ''}>Regalías</option>
                        <option value="Valorización" ${data?.financiacion === 'Valorización' ? 'selected' : ''}>Valorización</option>
                        <option value="Mixta" ${data?.financiacion === 'Mixta' ? 'selected' : ''}>Mixta</option>
                    </select>
                </div>
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="folder" class="label-icon"></i>
                        Tipo de Proyecto
                    </label>
                    <select class="form-select" name="tipo_proyecto" ${disabled}>
                        <option value="">Seleccionar tipo de proyecto</option>
                        <option value="170152 - Ampliación capacidad Metro de Medellín" ${data?.tipo_proyecto === '170152 - Ampliación capacidad Metro de Medellín' ? 'selected' : ''}>170152 - Ampliación capacidad Metro de Medellín</option>
                        <option value="170155 - MM Red Vial Terciaria" ${data?.tipo_proyecto === '170155 - MM Red Vial Terciaria' ? 'selected' : ''}>170155 - MM Red Vial Terciaria</option>
                        <option value="170156 - MM Red Vial Secundaria" ${data?.tipo_proyecto === '170156 - MM Red Vial Secundaria' ? 'selected' : ''}>170156 - MM Red Vial Secundaria</option>
                        <option value="170158 - MR Red Vial" ${data?.tipo_proyecto === '170158 - MR Red Vial' ? 'selected' : ''}>170158 - MR Red Vial</option>
                        <option value="170159 - Estudios y diseños para Mejoramiento de red vial" ${data?.tipo_proyecto === '170159 - Estudios y diseños para Mejoramiento de red vial' ? 'selected' : ''}>170159 - Estudios y diseños para Mejoramiento de red vial</option>
                        <option value="170160 - Mantenimiento e intervención de Vías Urbanas" ${data?.tipo_proyecto === '170160 - Mantenimiento e intervención de Vías Urbanas' ? 'selected' : ''}>170160 - Mantenimiento e intervención de Vías Urbanas</option>
                        <option value="170161 - Mantenimiento y operación Túnel del Toyo" ${data?.tipo_proyecto === '170161 - Mantenimiento y operación Túnel del Toyo' ? 'selected' : ''}>170161 - Mantenimiento y operación Túnel del Toyo</option>
                    </select>
                </div>
            </div>
        `;
    },

    /**
     * Genera pestaña Observaciones con impactos dinámicos
     */
    generateObservacionesTab(data, readonly, disabled) {
        return `
            <div class="form-grid">
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="message-square" class="label-icon"></i>
                        Observaciones
                    </label>
                    <textarea class="form-textarea" name="observacion" ${readonly} rows="6"
                            placeholder="Observaciones del contrato">${data?.observacion || ''}</textarea>
                </div>
                
                <!-- Impactos con checkboxes dinámicos -->
                <div class="form-group form-group-full">
                    <label class="form-label">
                        <i data-lucide="alert-triangle" class="label-icon"></i>
                        Tipos de Impacto
                    </label>
                    <div class="impacts-container">
                        <!-- Impacto Ambiental -->
                        <div class="impact-group">
                            <div class="impact-checkbox-wrapper">
                                <label class="impact-checkbox">
                                    <input type="checkbox" id="hasImpactoAmbiental" ${readonly ? 'disabled' : ''} 
                                        ${data?.imp_amb ? 'checked' : ''}>
                                    <span class="checkbox-label">
                                        <i data-lucide="leaf" class="impact-icon"></i>
                                        Impacto Ambiental
                                    </span>
                                </label>
                            </div>
                            <div class="impact-details" id="impactoAmbientalDetails" style="display: ${data?.imp_amb ? 'block' : 'none'};">
                                <textarea class="form-textarea impact-textarea" name="imp_amb" ${readonly} rows="3"
                                        placeholder="Describe el impacto ambiental del proyecto...">${data?.imp_amb || ''}</textarea>
                            </div>
                        </div>
                        
                        <!-- Impacto Social -->
                        <div class="impact-group">
                            <div class="impact-checkbox-wrapper">
                                <label class="impact-checkbox">
                                    <input type="checkbox" id="hasImpactoSocial" ${readonly ? 'disabled' : ''} 
                                        ${data?.imp_social ? 'checked' : ''}>
                                    <span class="checkbox-label">
                                        <i data-lucide="users" class="impact-icon"></i>
                                        Impacto Social
                                    </span>
                                </label>
                            </div>
                            <div class="impact-details" id="impactoSocialDetails" style="display: ${data?.imp_social ? 'block' : 'none'};">
                                <textarea class="form-textarea impact-textarea" name="imp_social" ${readonly} rows="3"
                                        placeholder="Describe el impacto social del proyecto...">${data?.imp_social || ''}</textarea>
                            </div>
                        </div>
                        
                        <!-- Impacto Predial -->
                        <div class="impact-group">
                            <div class="impact-checkbox-wrapper">
                                <label class="impact-checkbox">
                                    <input type="checkbox" id="hasImpactoPredial" ${readonly ? 'disabled' : ''} 
                                        ${data?.imp_predial ? 'checked' : ''}>
                                    <span class="checkbox-label">
                                        <i data-lucide="home" class="impact-icon"></i>
                                        Impacto Predial
                                    </span>
                                </label>
                            </div>
                            <div class="impact-details" id="impactoPredialDetails" style="display: ${data?.imp_predial ? 'block' : 'none'};">
                                <textarea class="form-textarea impact-textarea" name="imp_predial" ${readonly} rows="3"
                                        placeholder="Describe el impacto predial del proyecto...">${data?.imp_predial || ''}</textarea>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Campo de impacto general simplificado -->
                <div class="form-group">
                    <label class="form-label">
                        <i data-lucide="zap" class="label-icon"></i>
                        Clasificación General
                    </label>
                    <select class="form-select" name="impacto" ${disabled}>
                        <option value="">Seleccionar clasificación</option>
                        <option value="Bajo" ${data?.impacto === 'Bajo' ? 'selected' : ''}>Bajo</option>
                        <option value="Medio" ${data?.impacto === 'Medio' ? 'selected' : ''}>Medio</option>
                        <option value="Alto" ${data?.impacto === 'Alto' ? 'selected' : ''}>Alto</option>
                        <option value="Crítico" ${data?.impacto === 'Crítico' ? 'selected' : ''}>Crítico</option>
                    </select>
                </div>
            </div>
        `;
    },



    /**
     * Configura event listeners para impactos dinámicos
     */
    setupImpactsEventListeners(modal) {
        const impactTypes = [
            { 
                checkbox: 'hasImpactoAmbiental', 
                details: 'impactoAmbientalDetails',
                name: 'Impacto Ambiental'
            },
            { 
                checkbox: 'hasImpactoSocial', 
                details: 'impactoSocialDetails',
                name: 'Impacto Social'
            },
            { 
                checkbox: 'hasImpactoPredial', 
                details: 'impactoPredialDetails',
                name: 'Impacto Predial'
            }
        ];

        impactTypes.forEach(impact => {
            const checkbox = modal.querySelector(`#${impact.checkbox}`);
            const details = modal.querySelector(`#${impact.details}`);
            const textarea = details?.querySelector('textarea');

            if (checkbox && details && textarea) {
                checkbox.addEventListener('change', async () => {
                    if (checkbox.checked) {
                        // Activar - mostrar el campo
                        this.showImpactDetails(details, textarea);
                    } else {
                        // Desactivar - verificar si hay contenido
                        const currentContent = textarea.value.trim();
                        
                        if (currentContent.length > 0) {
                            // Hay contenido, pedir confirmación
                            const confirmed = await UX.showConfirmDialog(
                                'Confirmar eliminación',
                                `¿Estás seguro de que deseas desmarcar "${impact.name}"?\n\nSe perderá toda la información escrita:\n\n"${this.truncateText(currentContent, 100)}"`,
                                null, // onConfirm será manejado por el Promise
                                null  // onCancel será manejado por el Promise
                            );
                            
                            if (confirmed) {
                                // Usuario confirmó - limpiar y ocultar
                                textarea.value = '';
                                this.hideImpactDetails(details);
                                UX.showToast(`${impact.name} eliminado`, 'info');
                            } else {
                                // Usuario canceló - reactivar checkbox
                                checkbox.checked = true;
                                UX.showToast('Operación cancelada', 'info');
                            }
                        } else {
                            // No hay contenido, ocultar directamente
                            this.hideImpactDetails(details);
                        }
                    }
                });
            }
        });
    },

    /**
     * Muestra los detalles de impacto con animación
     */
    showImpactDetails(details, textarea) {
        details.style.display = 'block';
        textarea?.focus();
        
        // Animación suave de entrada
        details.style.opacity = '0';
        details.style.transform = 'translateY(-10px)';
        
        requestAnimationFrame(() => {
            details.style.transition = 'all 0.3s ease';
            details.style.opacity = '1';
            details.style.transform = 'translateY(0)';
        });
    },

    /**
     * Oculta los detalles de impacto con animación
     */
    hideImpactDetails(details) {
        // Animación de salida
        details.style.transition = 'all 0.3s ease';
        details.style.opacity = '0';
        details.style.transform = 'translateY(-10px)';
        
        setTimeout(() => {
            details.style.display = 'none';
        }, 300);
    },

    /**
     * Trunca texto para mostrar en confirmaciones
     */
    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    },





    /**
     * Inicializa sistema de ubicaciones múltiples
     */
    initLocationSystem(modal, contractData, isView) {
        // Variables para manejar ubicaciones
        modal.ubicaciones = [];
        
        // Cargar datos existentes si los hay
        if (contractData && contractData.ubicaciones && Array.isArray(contractData.ubicaciones)) {
            modal.ubicaciones = [...contractData.ubicaciones];
        } else if (contractData && contractData.subregion && contractData.municipio) {
            // Migrar formato anterior
            modal.ubicaciones = [{
                subregion: contractData.subregion,
                municipio: contractData.municipio
            }];
        }
        
        // Inicializar sistema de coordenadas
        modal.coordenadas = [];
        
        // Cargar coordenadas existentes (puede no existir en registros antiguos)
        if (contractData && contractData.coordenadas && Array.isArray(contractData.coordenadas)) {
            modal.coordenadas = [...contractData.coordenadas];
        } else {
            modal.coordenadas = []; // Inicializar vacío para registros antiguos
        }
        
        // Limpiar datos del contrato antes de mostrar
        if (contractData) {
            contractData = DataUtils.cleanContractData(contractData);
        }
        
        // Configurar event listeners si no es vista
        if (!isView) {
            this.setupLocationEventListeners(modal);
            this.setupCoordinatesEventListeners(modal);
        }
        
        // Renderizar ubicaciones y coordenadas existentes
        this.renderSelectedLocations(modal);
        this.renderCoordinates(modal);
        
        // Cargar ubicación principal si existe
        if (modal.ubicaciones.length > 0) {
            const principal = modal.ubicaciones[0];
            const subregionSelect = modal.querySelector('#subregionPrincipal');
            const municipioSelect = modal.querySelector('#municipioPrincipal');
            
            if (subregionSelect) {
                subregionSelect.value = principal.subregion;
                this.updateMunicipioOptions(subregionSelect, municipioSelect, principal.municipio);
            }
        }
    },


    /**
     * Configura event listeners para coordenadas
     */
    setupCoordinatesEventListeners(modal) {
        const addCoordinateBtn = modal.querySelector('#addCoordinateBtn');
        if (addCoordinateBtn) {
            addCoordinateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const editingIndex = addCoordinateBtn.getAttribute('data-editing-index');
                if (editingIndex !== null && editingIndex !== undefined && editingIndex !== '') {
                    this.updateCoordinate(modal, parseInt(editingIndex));
                } else {
                    this.addCoordinate(modal);
                }
            });
        }
        
        // Enter en inputs de coordenadas
        const latInput = modal.querySelector('#latitudInput');
        const lngInput = modal.querySelector('#longitudInput');
        
        [latInput, lngInput].forEach(input => {
            if (input) {
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        const editingIndex = addCoordinateBtn?.getAttribute('data-editing-index');
                        if (editingIndex !== null && editingIndex !== undefined && editingIndex !== '') {
                            this.updateCoordinate(modal, parseInt(editingIndex));
                        } else {
                            this.addCoordinate(modal);
                        }
                    }
                });
                
                // Escape para cancelar edición
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape') {
                        const editingIndex = addCoordinateBtn?.getAttribute('data-editing-index');
                        if (editingIndex !== null && editingIndex !== undefined && editingIndex !== '') {
                            this.resetCoordinateButton(modal);
                            latInput.value = '';
                            lngInput.value = '';
                            UX.showToast('Edición cancelada', 'info');
                        }
                    }
                });
            }
        });
    },



    /**
     * Agrega nueva coordenada
     */
    addCoordinate(modal) {
        const latInput = modal.querySelector('#latitudInput');
        const lngInput = modal.querySelector('#longitudInput');
        
        const lat = latInput.value.trim();
        const lng = lngInput.value.trim();
        
        if (!lat || !lng) {
            UX.showToast('Ingresa latitud y longitud', 'warning');
            return;
        }
        
        // Validar formato
        const latNum = parseFloat(lat);
        const lngNum = parseFloat(lng);
        
        if (isNaN(latNum) || isNaN(lngNum)) {
            UX.showToast('Coordenadas deben ser números válidos', 'error');
            return;
        }
        
        // Validar rangos (Colombia aproximadamente)
        if (latNum < -4.5 || latNum > 13.5 || lngNum < -82 || lngNum > -66) {
            UX.showToast('Coordenadas fuera del rango de Colombia', 'warning');
        }
        
        // Verificar duplicados
        const exists = modal.coordenadas.some(coord => 
            Math.abs(coord.lat - latNum) < 0.0001 && Math.abs(coord.lng - lngNum) < 0.0001
        );
        
        if (exists) {
            UX.showToast('Esta coordenada ya existe', 'warning');
            return;
        }
        
        // Agregar coordenada
        modal.coordenadas.push({ lat: latNum, lng: lngNum });
        
        
        // Limpiar inputs
        latInput.value = '';
        lngInput.value = '';
        
        // Re-renderizar (esto ya incluye los event listeners)
        this.renderCoordinates(modal);
        
        UX.showToast('Coordenada agregada exitosamente', 'success');
    },


    /**
     * Renderiza coordenadas
     */
    renderCoordinates(modal) {
        const container = modal.querySelector('#coordinatesContainer');
        if (!container) return;
        
        if (modal.coordenadas.length === 0) {
            container.innerHTML = `
                <div class="no-coordinates">
                    <i data-lucide="map-pin" class="no-coordinates-icon"></i>
                    <p>No hay coordenadas registradas</p>
                </div>
            `;
            lucide.createIcons();
            return;
        }
        
        const coordinatesHTML = modal.coordenadas.map((coord, index) => `
            <div class="coordinate-chip" data-index="${index}">
                <div class="coordinate-info">
                    <span class="coordinate-text">${coord.lat.toFixed(6)}, ${coord.lng.toFixed(6)}</span>
                    <span class="coordinate-label">Punto ${index + 1}</span>
                </div>
                <div class="coordinate-actions">
                    <button type="button" class="edit-coordinate" data-index="${index}" title="Editar coordenada">
                        <i data-lucide="edit" class="edit-icon"></i>
                    </button>
                    <button type="button" class="remove-coordinate" data-index="${index}" title="Eliminar coordenada">
                        <i data-lucide="x" class="remove-icon"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        container.innerHTML = coordinatesHTML;
        lucide.createIcons();
        
        // Agregar event listeners después de crear el HTML
        this.attachCoordinateEventListeners(modal);
    },



    /**
     * Agrega event listeners a los botones de coordenadas
     */
    attachCoordinateEventListeners(modal) {
        // Event listeners para botones de editar
        const editButtons = modal.querySelectorAll('.edit-coordinate');
        editButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const index = parseInt(button.getAttribute('data-index'));
                this.editCoordinate(modal, index); // Pasar modal como primer parámetro
            });
        });
        
        // Event listeners para botones de eliminar
        const removeButtons = modal.querySelectorAll('.remove-coordinate');
        removeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const index = parseInt(button.getAttribute('data-index'));
                this.removeCoordinate(modal, index); // Pasar modal como primer parámetro
            });
        });
    },



    /**
     * Remueve coordenada
     */
    removeCoordinate(modal, index) {
        if (!modal || !modal.coordenadas) return;
        
        // Si está en modo edición y se elimina la coordenada que se está editando
        const addBtn = modal.querySelector('#addCoordinateBtn');
        const editingIndex = addBtn?.getAttribute('data-editing-index');
        
        if (editingIndex && parseInt(editingIndex) === index) {
            this.resetCoordinateButton(modal);
            const latInput = modal.querySelector('#latitudInput');
            const lngInput = modal.querySelector('#longitudInput');
            if (latInput) latInput.value = '';
            if (lngInput) lngInput.value = '';
        }
        
        // Remover coordenada
        modal.coordenadas.splice(index, 1);
        
        // Re-renderizar
        this.renderCoordinates(modal);

        UX.showToast('Coordenada removida', 'success');
    },



    /**
     * Edita coordenada existente
     */
    editCoordinate(modal, index) {
        if (!modal || !modal.coordenadas || !modal.coordenadas[index]) return;
        
        const coord = modal.coordenadas[index];
        const latInput = modal.querySelector('#latitudInput');
        const lngInput = modal.querySelector('#longitudInput');
        const addBtn = modal.querySelector('#addCoordinateBtn');
        
        if (!latInput || !lngInput || !addBtn) return;
        
        // Llenar inputs con valores actuales
        latInput.value = coord.lat.toString();
        lngInput.value = coord.lng.toString();
        
        // Cambiar botón a modo edición
        addBtn.innerHTML = `
            <i data-lucide="check" class="btn-icon"></i>
            Actualizar
        `;
        addBtn.setAttribute('data-editing-index', index);
        
        // Resaltar la coordenada que se está editando
        const chips = modal.querySelectorAll('.coordinate-chip');
        chips.forEach(chip => chip.classList.remove('editing'));
        if (chips[index]) {
            chips[index].classList.add('editing');
        }
        
        // Scroll hacia los inputs
        latInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        latInput.focus();
        
        lucide.createIcons();
        UX.showToast(`Editando coordenada ${index + 1}`, 'info');
    },   



    /**
     * Actualiza coordenada editada
     */
    updateCoordinate(modal, index) {
        const latInput = modal.querySelector('#latitudInput');
        const lngInput = modal.querySelector('#longitudInput');
        
        if (!latInput || !lngInput) return;
        
        const lat = latInput.value.trim();
        const lng = lngInput.value.trim();
        
        if (!lat || !lng) {
            UX.showToast('Ingresa latitud y longitud', 'warning');
            return;
        }
        
        // Validar formato
        const latNum = parseFloat(lat);
        const lngNum = parseFloat(lng);
        
        if (isNaN(latNum) || isNaN(lngNum)) {
            UX.showToast('Coordenadas deben ser números válidos', 'error');
            return;
        }
        
        // Validar rangos (Colombia aproximadamente)
        if (latNum < -4.5 || latNum > 13.5 || lngNum < -82 || lngNum > -66) {
            UX.showToast('Coordenadas fuera del rango de Colombia', 'warning');
        }
        
        // Verificar duplicados (excluyendo la coordenada actual)
        const exists = modal.coordenadas.some((coord, i) => 
            i !== index && 
            Math.abs(coord.lat - latNum) < 0.0001 && 
            Math.abs(coord.lng - lngNum) < 0.0001
        );
        
        if (exists) {
            UX.showToast('Esta coordenada ya existe', 'warning');
            return;
        }
        
        // Actualizar coordenada
        modal.coordenadas[index] = { lat: latNum, lng: lngNum };
        
        // Restaurar botón a modo agregar
        this.resetCoordinateButton(modal);
        
        // Limpiar inputs
        latInput.value = '';
        lngInput.value = '';
        
        // Re-renderizar
        this.renderCoordinates(modal);
        
        UX.showToast('Coordenada actualizada exitosamente', 'success');
    },



    /**
     * Resetea el botón de coordenadas al modo agregar
     */
    resetCoordinateButton(modal) {
        const addBtn = modal.querySelector('#addCoordinateBtn');
        if (!addBtn) return;
        
        addBtn.innerHTML = `
            <i data-lucide="plus" class="btn-icon"></i>
            Agregar
        `;
        addBtn.removeAttribute('data-editing-index');
        addBtn.onclick = () => this.addCoordinate(modal);
        
        // Quitar resaltado de edición
        const chips = modal.querySelectorAll('.coordinate-chip');
        chips.forEach(chip => chip.classList.remove('editing'));
        
        lucide.createIcons();
    },



    /**
     * Configura event listeners para el sistema de ubicaciones
     */
    setupLocationEventListeners(modal) {
        // Cambio en subregión principal
        const subregionPrincipal = modal.querySelector('#subregionPrincipal');
        const municipioPrincipal = modal.querySelector('#municipioPrincipal');
        
        if (subregionPrincipal) {
            subregionPrincipal.addEventListener('change', () => {
                this.updateMunicipioOptions(subregionPrincipal, municipioPrincipal);
                this.updatePrincipalLocation(modal);
            });
        }
        
        if (municipioPrincipal) {
            municipioPrincipal.addEventListener('change', () => {
                this.updatePrincipalLocation(modal);
            });
        }
        
        // Cambio en subregión adicional
        const subregionAdicional = modal.querySelector('#subregionAdicional');
        const municipioAdicional = modal.querySelector('#municipioAdicional');
        
        if (subregionAdicional) {
            subregionAdicional.addEventListener('change', () => {
                this.updateMunicipioOptions(subregionAdicional, municipioAdicional);
            });
        }
        
        // Botón agregar ubicación adicional
        const addLocationBtn = modal.querySelector('#addLocationBtn');
        if (addLocationBtn) {
            addLocationBtn.addEventListener('click', () => {
                this.addAdditionalLocation(modal);
            });
        }
    },

    /**
     * Actualiza opciones de municipios según subregión seleccionada
     */
    updateMunicipioOptions(subregionSelect, municipioSelect, selectedMunicipio = '') {
        const subregion = subregionSelect.value;
        
        // Limpiar opciones actuales
        municipioSelect.innerHTML = '<option value="">Seleccionar municipio</option>';
        
        if (subregion) {
            const municipios = LocationUtils.getMunicipiosBySubregion(subregion);
            municipios.forEach(municipio => {
                const option = document.createElement('option');
                option.value = municipio;
                option.textContent = municipio;
                if (municipio === selectedMunicipio) {
                    option.selected = true;
                }
                municipioSelect.appendChild(option);
            });
        }
    },

    /**
     * Actualiza ubicación principal
     */
    updatePrincipalLocation(modal) {
        const subregion = modal.querySelector('#subregionPrincipal').value;
        const municipio = modal.querySelector('#municipioPrincipal').value;
        
        if (subregion && municipio) {
            // Actualizar o crear ubicación principal
            if (modal.ubicaciones.length === 0) {
                modal.ubicaciones.push({ subregion, municipio });
            } else {
                modal.ubicaciones[0] = { subregion, municipio };
            }
            
            this.renderSelectedLocations(modal);
        }
    },

    /**
     * Agrega ubicación adicional
     */
    addAdditionalLocation(modal) {
        const subregionSelect = modal.querySelector('#subregionAdicional');
        const municipioSelect = modal.querySelector('#municipioAdicional');
        
        const subregion = subregionSelect.value;
        const municipio = municipioSelect.value;
        
        if (!subregion || !municipio) {
            UX.showToast('Selecciona subregión y municipio', 'warning');
            return;
        }
        
        // Verificar que no esté duplicada
        const exists = modal.ubicaciones.some(ub => 
            ub.subregion === subregion && ub.municipio === municipio
        );
        
        if (exists) {
            UX.showToast('Esta ubicación ya está agregada', 'warning');
            return;
        }
        
        // Agregar nueva ubicación
        modal.ubicaciones.push({ subregion, municipio });
        
        // Limpiar selectors
        subregionSelect.value = '';
        municipioSelect.innerHTML = '<option value="">Seleccionar municipio</option>';
        
        // Re-renderizar lista
        this.renderSelectedLocations(modal);
        
        UX.showToast('Ubicación agregada exitosamente', 'success');
    },

    /**
     * Renderiza lista de ubicaciones seleccionadas
     */
    renderSelectedLocations(modal) {
        const container = modal.querySelector('#selectedLocations');
        if (!container) return;
        
        if (modal.ubicaciones.length === 0) {
            container.innerHTML = `
                <div class="no-locations">
                    <i data-lucide="map-pin" class="no-locations-icon"></i>
                    <p>No hay ubicaciones seleccionadas</p>
                </div>
            `;
            lucide.createIcons();
            return;
        }
        
        const locationsHTML = modal.ubicaciones.map((ubicacion, index) => `
            <div class="location-chip ${index === 0 ? 'principal' : 'additional'}" data-index="${index}">
                <div class="location-info">
                    <i data-lucide="map-pin" class="chip-icon"></i>
                    <span class="location-text">${ubicacion.subregion} - ${ubicacion.municipio}</span>
                    ${index === 0 ? '<span class="principal-badge">Principal</span>' : ''}
                </div>
                ${index > 0 ? `
                    <button type="button" class="remove-location" onclick="UIComponents.removeLocation(this, ${index})">
                        <i data-lucide="x" class="remove-icon"></i>
                    </button>
                ` : ''}
            </div>
        `).join('');
        
        container.innerHTML = locationsHTML;
        lucide.createIcons();
    },

    /**
     * Remueve ubicación adicional
     */
    removeLocation(button, index) {
        const modal = button.closest('.modal-container');
        if (!modal || !modal.ubicaciones) return;
        
        if (index === 0) {
            UX.showToast('No se puede eliminar la ubicación principal', 'warning');
            return;
        }
        
        // Remover ubicación
        modal.ubicaciones.splice(index, 1);
        
        // Re-renderizar
        this.renderSelectedLocations(modal);
        
        UX.showToast('Ubicación removida', 'success');
    },

    /**
     * Inicializa sistema de pestañas
     */
    initTabs(container) {
        const tabButtons = container.querySelectorAll('.tab-button');
        const tabContents = container.querySelectorAll('.tab-content');
        
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.dataset.tab;
                
                // Remover active de todos
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                
                // Activar actual
                button.classList.add('active');
                const targetContent = container.querySelector(`#tab-${targetTab}`);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
                
                // Reinicializar iconos
                lucide.createIcons();
            });
        });
    },

    /**
     * Configura validación del formulario de contrato
     */
    setupContractFormValidation(modal, isEdit, contractData) {
        const form = modal.querySelector('.tabs-container');
        const saveBtn = modal.querySelector('#saveContractBtn');
        
        // Calcular total automáticamente
        this.setupAutoCalculation(form);
        
        // Configurar impactos dinámicos
        this.setupImpactsEventListeners(modal);
        
        // Configurar guardado
        saveBtn.addEventListener('click', async () => {
            const formData = this.getContractFormData(form, modal);
            const isValid = this.validateContractForm(formData, form);
            
            if (isValid) {
                await this.saveContract(formData, isEdit, contractData, modal);
            }
        });
    },

    /**
     * Configura cálculo automático de totales
     */
    setupAutoCalculation(form) {
        const dtoInput = form.querySelector('[name="aporte_dto"]');
        const mpioInput = form.querySelector('[name="aporte_mpio"]');
        const totalInput = form.querySelector('[name="aporte_total"]');
        
        const calculateTotal = () => {
            const dto = parseFloat(dtoInput.value.replace(/,/g, '')) || 0;
            const mpio = parseFloat(mpioInput.value.replace(/,/g, '')) || 0;
            const total = dto + mpio;
            totalInput.value = Format.numberWithFormat(total);
        };
        
        const formatInput = (input) => {
            const value = input.value.replace(/,/g, '');
            const number = parseFloat(value);
            if (!isNaN(number)) {
                input.value = Format.numberWithFormat(number);
            }
        };
        
        dtoInput?.addEventListener('blur', () => {
            formatInput(dtoInput);
            calculateTotal();
        });
        
        mpioInput?.addEventListener('blur', () => {
            formatInput(mpioInput);
            calculateTotal();
        });
        
        // Permitir solo números, comas y puntos
        [dtoInput, mpioInput].forEach(input => {
            if (input) {
                input.addEventListener('keypress', (e) => {
                    const char = e.key;
                    if (!/[0-9,.]/.test(char) && !['Backspace', 'Delete', 'Tab', 'Enter'].includes(e.key)) {
                        e.preventDefault();
                    }
                });
            }
        });
    },


    /**
     * Obtiene datos del formulario de contrato con ubicaciones e impactos dinámicos
     */
    getContractFormData(form, modal) {
        const formData = {};
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            if (input.name && !input.name.includes('_principal') && !input.name.includes('_adicional')) {
                // Para campos de impacto, solo guardar si el checkbox está marcado
                if (['imp_amb', 'imp_social', 'imp_predial'].includes(input.name)) {
                    const checkboxId = input.name === 'imp_amb' ? 'hasImpactoAmbiental' : 
                                    input.name === 'imp_social' ? 'hasImpactoSocial' : 'hasImpactoPredial';
                    const checkbox = form.querySelector(`#${checkboxId}`);
                    
                    if (checkbox && checkbox.checked) {
                        formData[input.name] = input.value.trim();
                    } else {
                        formData[input.name] = ''; // Limpiar el campo si no está seleccionado
                    }
                } else {
                    formData[input.name] = input.value.trim();
                }
            }
        });
        
        // Agregar ubicaciones del modal
        if (modal.ubicaciones && modal.ubicaciones.length > 0) {
            formData.ubicaciones = [...modal.ubicaciones];
        }
        
        // Agregar coordenadas del modal
        if (modal.coordenadas && modal.coordenadas.length > 0) {
            formData.coordenadas = [...modal.coordenadas];
        } else {
            formData.coordenadas = [];
        }
        
        // Agregar fecha de actualización
        formData.fecha_actualizacion = new Date().toISOString().split('T')[0];
        
        return formData;
    },



    /**
     * Valida formulario de contrato con ubicaciones e impactos
     */
    validateContractForm(data, form) {
        const errors = [];
        
        // Validaciones requeridas
        const required = ['contrato', 'objeto', 'contratista', 'vigencia', 'dependencia'];
        required.forEach(field => {
            if (!data[field]) {
                errors.push(`${field} es requerido`);
                const input = form.querySelector(`[name="${field}"]`);
                if (input) input.classList.add('error');
            }
        });
        
        // Validar ubicaciones
        if (!data.ubicaciones || data.ubicaciones.length === 0) {
            errors.push('Debe especificar al menos una ubicación');
        } else {
            const invalidLocations = data.ubicaciones.filter(ub => !Validate.ubicacion(ub));
            if (invalidLocations.length > 0) {
                errors.push('Hay ubicaciones inválidas');
            }
        }
        
        // Validar coordenadas (opcional)
        if (data.coordenadas && Array.isArray(data.coordenadas) && data.coordenadas.length > 0) {
            const invalidCoords = data.coordenadas.filter(coord => 
                !coord.lat || !coord.lng || 
                isNaN(parseFloat(coord.lat)) || isNaN(parseFloat(coord.lng))
            );
            if (invalidCoords.length > 0) {
                errors.push('Hay coordenadas inválidas');
            } 
        }
        
        // Validar impactos - opcional pero si están marcados deben tener contenido
        const impactTypes = [
            { checkbox: 'hasImpactoAmbiental', field: 'imp_amb', name: 'Impacto Ambiental' },
            { checkbox: 'hasImpactoSocial', field: 'imp_social', name: 'Impacto Social' },
            { checkbox: 'hasImpactoPredial', field: 'imp_predial', name: 'Impacto Predial' }
        ];
        
        impactTypes.forEach(impact => {
            const checkbox = form.querySelector(`#${impact.checkbox}`);
            if (checkbox && checkbox.checked) {
                if (!data[impact.field] || data[impact.field].trim().length < 10) {
                    errors.push(`${impact.name} debe tener al menos 10 caracteres`);
                    const textarea = form.querySelector(`[name="${impact.field}"]`);
                    if (textarea) textarea.classList.add('error');
                }
            }
        });
        
        // Validaciones específicas numéricas
        if (data.avance_fisico && (data.avance_fisico < 0 || data.avance_fisico > 100)) {
            errors.push('Avance físico debe estar entre 0 y 100');
        }
        
        if (data.avance_financiero && (data.avance_financiero < 0 || data.avance_financiero > 100)) {
            errors.push('Avance financiero debe estar entre 0 y 100');
        }
        
        if (errors.length > 0) {
            UX.showToast(`Errores de validación: ${errors.join(', ')}`, 'error');
            return false;
        }
        
        return true;
    },





    /**
     * Guarda contrato en Firebase con ubicaciones
     */
    async saveContract(data, isEdit, originalData, modal) {
        const saveBtn = modal.querySelector('#saveContractBtn');
        const originalText = saveBtn.innerHTML;
        
        // Mostrar loading
        saveBtn.disabled = true;
        saveBtn.innerHTML = `
            <div class="spinner-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            Guardando...
        `;
        
        try {
            const contractsRef = getContractsCollection();
            
            // Limpiar y preparar datos para Firebase
            const cleanedData = DataUtils.cleanContractData(data);
            const firebaseData = DataUtils.prepareForFirebase(cleanedData);

            
            if (isEdit && originalData) {
                // Actualizar contrato existente
                await contractsRef.doc(originalData.id).update(firebaseData);
                UX.showToast('Contrato actualizado exitosamente', 'success');
            } else {
                // Crear nuevo contrato
                await contractsRef.add(firebaseData);
                UX.showToast('Contrato creado exitosamente', 'success');
            }
            
            // Cerrar modal
            this.closeModal(modal);
            
            // Recargar tabla si existe
            if (typeof ContractsManager !== 'undefined') {
                ContractsManager.refreshTable();
            }
            
        } catch (error) {
            console.error('Error guardando contrato:', error);
            UX.showToast('Error al guardar el contrato. Intenta nuevamente.', 'error');
        } finally {
            // Restaurar botón
            saveBtn.disabled = false;
            saveBtn.innerHTML = originalText;
        }
    },

    /**
     * Crea tabla de datos (sin cambios en funcionalidad principal)
     */
    createDataTable(columns, data, options = {}) {
        const defaultOptions = {
            sortable: true,
            paginated: true,
            pageSize: 10,
            searchable: true,
            actions: null
        };
        
        const opts = { ...defaultOptions, ...options };
        
        const tableContainer = DOM.create('div', ['table-container']);
        
        let html = `
            <div class="table-header">
                ${opts.searchable ? `
                    <div class="table-search">
                        <i data-lucide="search" class="search-icon"></i>
                        <input type="text" class="table-search-input" placeholder="Buscar...">
                    </div>
                ` : ''}
                <div class="table-info">
                    <span class="table-count">${data.length} registros</span>
                </div>
            </div>
            
            <table class="data-table">
                <thead>
                    <tr>
                        ${columns.map(col => `
                            <th class="${opts.sortable ? 'sortable' : ''}" data-sort="${col.key}">
                                ${col.title}
                                ${opts.sortable ? '<i data-lucide="chevron-up-down" class="sort-icon"></i>' : ''}
                            </th>
                        `).join('')}
                        ${opts.actions ? '<th>Acciones</th>' : ''}
                    </tr>
                </thead>
                <tbody class="table-body">
                    ${this.generateTableRows(columns, data, opts.actions)}
                </tbody>
            </table>
        `;
        
        if (opts.paginated) {
            html += `
                <div class="table-pagination">
                    <div class="pagination-info">
                        Mostrando <span class="page-start">1</span> - <span class="page-end">${Math.min(opts.pageSize, data.length)}</span> 
                        de <span class="total-records">${data.length}</span> registros
                    </div>
                    <div class="pagination-controls">
                        <button class="btn-icon-only" id="prevPage" disabled>
                            <i data-lucide="chevron-left"></i>
                        </button>
                        <span class="page-numbers"></span>
                        <button class="btn-icon-only" id="nextPage">
                            <i data-lucide="chevron-right"></i>
                        </button>
                    </div>
                </div>
            `;
        }
        
        tableContainer.innerHTML = html;
        
        // Configurar funcionalidades
        this.setupTableFeatures(tableContainer, columns, data, opts);
        
        lucide.createIcons();
        return tableContainer;
    },

    /**
     * Genera filas de la tabla
     */
    generateTableRows(columns, data, actions) {
        return data.map(row => {
            const cells = columns.map(col => {
                let value = row[col.key] || '';
                
                // Formatear según tipo
                if (col.format) {
                    switch (col.format) {
                        case 'currency':
                            value = Format.currency(value);
                            break;
                        case 'date':
                            value = Format.dateShort(value);
                            break;
                        case 'percentage':
                            value = Format.percentage(value);
                            break;
                        case 'truncate':
                            value = Format.truncate(value, col.maxLength || 50);
                            break;
                        case 'status':
                            const statusInfo = ContractStatus.getStatusInfo(value);
                            value = `
                                <span class="status-badge ${statusInfo.class}">
                                    <i data-lucide="${statusInfo.icon}" class="badge-icon"></i>
                                    ${statusInfo.label}
                                </span>
                            `;
                            break;
                        case 'progress':
                            value = `
                                <div class="progress-container">
                                    <div class="progress-bar">
                                        <div class="progress-fill" style="width: ${value}%"></div>
                                    </div>
                                    <span class="progress-text">${value}%</span>
                                </div>
                            `;
                            break;
                    }
                }
                
                const cellClass = col.className || '';
                return `<td class="${cellClass}">${value}</td>`;
            }).join('');
            
            const actionsCell = actions ? `
                <td class="cell-actions">
                    ${actions.map(action => `
                        <button class="btn-icon-only" onclick="${action.onClick}" title="${action.title}">
                            <i data-lucide="${action.icon}"></i>
                        </button>
                    `).join('')}
                </td>
            ` : '';
            
            return `<tr data-id="${row.id || ''}">${cells}${actionsCell}</tr>`;
        }).join('');
    },

    /**
     * Resto de métodos sin cambios...
     */
    setupTableFeatures(container, columns, data, options) {
        // Implementación básica - mantener funcionalidad existente
    },

    /**
     * Cierra modal específico
     */
    closeModal(modal) {
        if (modal) {
            // Disparar evento de cierre
            modal.dispatchEvent(new CustomEvent('modal-close'));
            
            // Remover modal
            modal.remove();
        }
    },

    /**
     * Cierra todos los modales
     */
    closeAllModals() {
        const modals = document.querySelectorAll('.modal-overlay');
        modals.forEach(modal => this.closeModal(modal));
    },

    /**
     * Muestra tooltip
     */
    showTooltip(element, content, position = 'top') {
        const tooltip = DOM.create('div', ['tooltip', `tooltip-${position}`]);
        tooltip.textContent = content;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        
        let top, left;
        
        switch (position) {
            case 'top':
                top = rect.top - tooltipRect.height - 5;
                left = rect.left + (rect.width - tooltipRect.width) / 2;
                break;
            case 'bottom':
                top = rect.bottom + 5;
                left = rect.left + (rect.width - tooltipRect.width) / 2;
                break;
            case 'left':
                top = rect.top + (rect.height - tooltipRect.height) / 2;
                left = rect.left - tooltipRect.width - 5;
                break;
            case 'right':
                top = rect.top + (rect.height - tooltipRect.height) / 2;
                left = rect.right + 5;
                break;
        }
        
        tooltip.style.top = `${top}px`;
        tooltip.style.left = `${left}px`;
        
        // Auto-remover después de 3 segundos
        setTimeout(() => {
            if (tooltip.parentElement) {
                tooltip.remove();
            }
        }, 3000);
        
        return tooltip;
    }
};
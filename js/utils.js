// utils.js - Funciones Auxiliares con Soporte para Múltiples Ubicaciones

/**
 * Datos de subregiones y municipios de Antioquia
 */
const ANTIOQUIA_DATA = {
    "Valle de Aburrá": [
        "Medellín", "Barbosa", "Girardota", "Bello", "Copacabana", 
        "Envigado", "Itagüí", "La Estrella", "Sabaneta", "Caldas"
    ],
    "Bajo Cauca": [
        "Cáceres", "Caucasia", "El Bagre", "Nechí", "Tarazá", "Zaragoza"
    ],
    "Magdalena Medio": [
        "Puerto Berrío", "Puerto Nare", "Puerto Triunfo", "Yondó", "Caracolí", "Maceo"
    ],
    "Nordeste": [
        "Cisneros", "San Roque", "Santo Domingo", "Amalfi", "Vegachí", 
        "Yalí", "Yolombó", "Segovia", "Remedios", "Anorí"
    ],
    "Norte": [
        "Carolina del Príncipe", "Gómez Plata", "Guadalupe", "Angostura", "Briceño", 
        "Campamento", "Valdivia", "Yarumal", "Belmira", "Donmatías", "Entrerríos", 
        "San José de la Montaña", "San Pedro de los Milagros", "Santa Rosa de Osos", 
        "Ituango", "San Andrés de Cuerquia", "Toledo"
    ],
    "Occidente": [
        "Abriaquí", "Cañasgordas", "Dabeiba", "Frontino", "Peque", "Uramita", 
        "Anzá", "Armenia", "Buriticá", "Caicedo", "Ebéjico", "Giraldo", 
        "Heliconia", "Liborina", "Olaya", "Sabanalarga", "San Jerónimo", 
        "Santa Fe de Antioquia", "Sopetrán"
    ],
    "Oriente": [
        "Abejorral", "Argelia", "Nariño", "Sonsón", "Alejandría", "Concepción", 
        "El Peñol", "Guatapé", "Granada", "San Carlos", "San Rafael", "Cocorná", 
        "San Francisco", "San Luis", "El Carmen de Viboral", "El Retiro", 
        "El Santuario", "Guarne", "La Ceja del Tambo", "La Unión", "Marinilla", 
        "Rionegro", "San Vicente Ferrer"
    ],
    "Suroeste": [
        "Amagá", "Angelópolis", "Fredonia", "Venecia", "Titiribí", "Andes", 
        "Betania", "Ciudad Bolívar", "Hispania", "Jardín", "Betulia", "Concordia", 
        "Salgar", "Urrao", "Caramanta", "Jericó", "La Pintada", "Montebello", 
        "Pueblorrico", "Santa Bárbara", "Támesis", "Tarso", "Valparaíso"
    ],
    "Urabá": [
        "Apartadó", "Carepa", "Chigorodó", "Mutatá", "Turbo", "Arboletes", 
        "Necoclí", "San Juan de Urabá", "San Pedro de Urabá", "Murindó", "Vigía del Fuerte"
    ]
};

/**
 * Utilidades de Formateo (actualizadas)
 */
const Format = {
    /**
     * Formatea montos monetarios en pesos colombianos
     */
    currency(amount) {
        if (!amount || amount === 0) return 'No especificado';
        
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
            useGrouping: true
        }).format(amount).replace(/\./g, ',').replace(/,([0-9]{2})$/, '.$1');
    },



    /**
     * Exporta todos los datos filtrados (no solo la página actual)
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


    /**
     * Formatea números con coma para miles y punto para decimales
     */
    numberWithFormat(num) {
        if (!num && num !== 0) return '0';
        const number = parseFloat(num);
        if (isNaN(number)) return '0';
        
        return new Intl.NumberFormat('es-CO', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
            useGrouping: true
        }).format(number).replace(/\./g, ',').replace(/,([0-9]{1,2})$/, '.$1');
    },


    /**
     * Formatea números con separadores de miles
     */
    number(num) {
        if (!num || num === 0) return '0';
        return new Intl.NumberFormat('es-CO').format(num);
    },
    
    /**
     * Formatea fechas al formato colombiano
     */
    date(dateString) {
        if (!dateString) return 'No especificado';
        
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Fecha inválida';
        
        return new Intl.DateTimeFormat('es-CO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    },
    
    /**
     * Formatea fechas de forma corta (DD/MM/AAAA)
     */
    dateShort(dateString) {
        if (!dateString) return 'N/A';
        
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'N/A';
        
        return new Intl.DateTimeFormat('es-CO', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(date);
    },
    
    /**
     * Formatea porcentajes
     */
    percentage(value) {
        if (!value && value !== 0) return '0%';
        const num = parseFloat(value);
        if (isNaN(num)) return '0%';
        return `${num.toFixed(1)}%`;
    },
    
    /**
     * Trunca texto largo y agrega elipsis
     */
    truncate(text, maxLength = 50) {
        if (!text) return 'No especificado';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength - 3) + '...';
    },
    
    /**
     * Capitaliza la primera letra de cada palabra
     */
    titleCase(str) {
        if (!str) return '';
        return str.replace(/\w\S*/g, (txt) => {
            return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        });
    },
    
    /**
     * Formatea ubicaciones múltiples para mostrar
     */
    formatUbicaciones(contract) {
        if (contract.ubicaciones && contract.ubicaciones.length > 0) {
            const principal = contract.ubicaciones[0];
            const adicionales = contract.ubicaciones.slice(1);
            
            let texto = `${principal.subregion} - ${principal.municipio}`;
            
            if (adicionales.length > 0) {
                texto += ` (+${adicionales.length})`;
            }
            
            return texto;
        }
        
        // Compatibilidad con formato anterior
        if (contract.subregion && contract.municipio) {
            return `${contract.subregion} - ${contract.municipio}`;
        }
        
        return 'No especificado';
    },
    
    /**
     * Formatea todas las ubicaciones como texto completo
     */
    formatAllUbicaciones(contract) {
        if (contract.ubicaciones && contract.ubicaciones.length > 0) {
            return contract.ubicaciones
                .map(ub => `${ub.subregion} - ${ub.municipio}`)
                .join(', ');
        }
        
        // Compatibilidad con formato anterior
        if (contract.subregion && contract.municipio) {
            return `${contract.subregion} - ${contract.municipio}`;
        }
        
        return 'No especificado';
    }
};

/**
 * Utilidades de Validación (actualizadas)
 */
const Validate = {
    /**
     * Valida formato de email
     */
    email(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    /**
     * Valida si una fecha es válida
     */
    date(dateString) {
        const date = new Date(dateString);
        return !isNaN(date.getTime());
    },
    
    /**
     * Valida si un número es positivo
     */
    positiveNumber(value) {
        const num = parseFloat(value);
        return !isNaN(num) && num >= 0;
    },
    
    /**
     * Valida porcentaje (0-100)
     */
    percentage(value) {
        const num = parseFloat(value);
        return !isNaN(num) && num >= 0 && num <= 100;
    },
    
    /**
     * Valida texto requerido
     */
    required(value) {
        return value && value.toString().trim().length > 0;
    },
    
    /**
     * Valida número de contrato
     */
    contractNumber(contractNum) {
        if (!contractNum) return false;
        const contractRegex = /^[\w\s\-\/]+$/;
        return contractRegex.test(contractNum.toString().trim());
    },
    
    /**
     * Valida ubicación
     */
    ubicacion(ubicacion) {
        if (!ubicacion || !ubicacion.subregion || !ubicacion.municipio) {
            return false;
        }
        
        const municipios = ANTIOQUIA_DATA[ubicacion.subregion];
        if (!municipios) return false;
        
        return municipios.includes(ubicacion.municipio);
    },
    
    /**
     * Valida array de ubicaciones
     */
    ubicaciones(ubicaciones) {
        if (!Array.isArray(ubicaciones) || ubicaciones.length === 0) {
            return false;
        }
        
        return ubicaciones.every(ub => this.ubicacion(ub));
    }
};

/**
 * Utilidades de DOM (sin cambios)
 */
const DOM = {
    /**
     * Crea un elemento con clases y atributos
     */
    create(tag, classes = [], attributes = {}) {
        const element = document.createElement(tag);
        
        if (classes.length > 0) {
            element.classList.add(...classes);
        }
        
        Object.entries(attributes).forEach(([key, value]) => {
            element.setAttribute(key, value);
        });
        
        return element;
    },
    
    /**
     * Encuentra el elemento más cercano con una clase específica
     */
    closest(element, selector) {
        return element.closest(selector);
    },
    
    /**
     * Agrega event listener con cleanup automático
     */
    on(element, event, handler, options = {}) {
        element.addEventListener(event, handler, options);
        
        return () => element.removeEventListener(event, handler, options);
    },
    
    /**
     * Muestra/oculta elemento con animación
     */
    toggle(element, show = null) {
        const isVisible = element.style.display !== 'none';
        const shouldShow = show !== null ? show : !isVisible;
        
        if (shouldShow && !isVisible) {
            element.style.display = '';
            element.style.opacity = '0';
            element.style.transform = 'translateY(-10px)';
            
            requestAnimationFrame(() => {
                element.style.transition = 'all 0.3s ease';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            });
        } else if (!shouldShow && isVisible) {
            element.style.transition = 'all 0.3s ease';
            element.style.opacity = '0';
            element.style.transform = 'translateY(-10px)';
            
            setTimeout(() => {
                element.style.display = 'none';
            }, 300);
        }
    }
};

/**
 * Utilidades de Estados de Contratos (sin cambios)
 */
const ContractStatus = {
    /**
     * Obtiene información del estado del contrato
     */
    getStatusInfo(status) {
        const statusMap = {
            'En Ejecución': {
                class: 'status-en-ejecucion',
                icon: 'play-circle',
                label: 'En Ejecución',
                priority: 1
            },
            'Por liquidar': {
                class: 'status-por-liquidar',
                icon: 'file-text',
                label: 'Por Liquidar',
                priority: 2
            },
            'Suspendido': {
                class: 'status-suspendido',
                icon: 'pause-circle',
                label: 'Suspendido',
                priority: 3
            },
            'Liquidado': {
                class: 'status-liquidado',
                icon: 'check-circle',
                label: 'Liquidado',
                priority: 4
            },
            'Terminado': {
                class: 'status-terminado',
                icon: 'flag',
                label: 'Terminado',
                priority: 5
            },
            'Anulado': {
                class: 'status-anulado',
                icon: 'x-circle',
                label: 'Anulado',
                priority: 6
            },
            'En estructuración': {
                class: 'status-en-estructuracion',
                icon: 'settings',
                label: 'En Estructuración',
                priority: 7
            },
            'En Perfeccionamiento': {
                class: 'status-en-perfeccionamiento',
                icon: 'edit',
                label: 'En Perfeccionamiento',
                priority: 8
            }
        };
        
        return statusMap[status] || {
            class: 'status-unknown',
            icon: 'help-circle',
            label: status || 'Sin Estado',
            priority: 9
        };
    },
    
    /**
     * Obtiene los estados válidos para transición
     */
    getValidTransitions(currentStatus) {
        const transitions = {
            'En estructuración': ['En Perfeccionamiento', 'Anulado'],
            'En Perfeccionamiento': ['En Ejecución', 'Anulado'],
            'En Ejecución': ['Suspendido', 'Terminado', 'Anulado'],
            'Suspendido': ['En Ejecución', 'Anulado'],
            'Terminado': ['Por liquidar'],
            'Por liquidar': ['Liquidado'],
            'Liquidado': [],
            'Anulado': []
        };
        
        return transitions[currentStatus] || [];
    },
    
    /**
     * Verifica si un estado es final
     */
    isFinalStatus(status) {
        return ['Liquidado', 'Anulado'].includes(status);
    }
};

/**
 * Utilidades de Filtros y Búsqueda (actualizadas)
 */
const Filter = {
    /**
     * Filtra contratos por texto de búsqueda
     */
    searchContracts(contracts, searchTerm) {
        if (!searchTerm || searchTerm.trim() === '') return contracts;
        
        const term = searchTerm.toLowerCase().trim();
        
        return contracts.filter(contract => {
            const searchFields = [
                contract.contrato,
                contract.objeto,
                contract.contratista,
                contract.supervisor,
                // Buscar en todas las ubicaciones
                Format.formatAllUbicaciones(contract)
            ];
            
            return searchFields.some(field => 
                field && field.toString().toLowerCase().includes(term)
            );
        });
    },
    
    /**
     * Filtra contratos por múltiples criterios (actualizado para ubicaciones)
     */
    filterContracts(contracts, filters) {
        return contracts.filter(contract => {
            if (filters.vigencia && contract.vigencia !== filters.vigencia) {
                return false;
            }
            
            if (filters.estado && contract.estado_cto !== filters.estado) {
                return false;
            }
            
            if (filters.dependencia && contract.dependencia !== filters.dependencia) {
                return false;
            }
            
            // Filtro por subregión - busca en todas las ubicaciones
            if (filters.subregion) {
                const hasSubregion = this.contractHasSubregion(contract, filters.subregion);
                if (!hasSubregion) return false;
            }
            
            // Filtro por municipio - busca en todas las ubicaciones
            if (filters.municipio) {
                const hasMunicipio = this.contractHasMunicipio(contract, filters.municipio);
                if (!hasMunicipio) return false;
            }
            
            return true;
        });
    },
    
    /**
     * Verifica si un contrato tiene una subregión específica
     */
    contractHasSubregion(contract, subregion) {
        // Nuevo formato con múltiples ubicaciones
        if (contract.ubicaciones && Array.isArray(contract.ubicaciones)) {
            return contract.ubicaciones.some(ub => ub.subregion === subregion);
        }
        
        // Compatibilidad con formato anterior
        return contract.subregion === subregion;
    },
    
    /**
     * Verifica si un contrato tiene un municipio específico
     */
    contractHasMunicipio(contract, municipio) {
        // Nuevo formato con múltiples ubicaciones
        if (contract.ubicaciones && Array.isArray(contract.ubicaciones)) {
            return contract.ubicaciones.some(ub => ub.municipio === municipio);
        }
        
        // Compatibilidad con formato anterior
        return contract.municipio === municipio;
    },
    
    /**
     * Ordena contratos por campo específico
     */
    sortContracts(contracts, sortBy, sortOrder = 'asc') {
        return [...contracts].sort((a, b) => {
            let valueA = a[sortBy];
            let valueB = b[sortBy];
            
            // Manejo especial para ubicaciones
            if (sortBy === 'ubicacion') {
                valueA = Format.formatUbicaciones(a);
                valueB = Format.formatUbicaciones(b);
            }
            
            if (!valueA && !valueB) return 0;
            if (!valueA) return sortOrder === 'asc' ? 1 : -1;
            if (!valueB) return sortOrder === 'asc' ? -1 : 1;
            
            if (typeof valueA === 'string') {
                valueA = valueA.toLowerCase();
                valueB = valueB.toLowerCase();
            }
            
            if (valueA < valueB) return sortOrder === 'asc' ? -1 : 1;
            if (valueA > valueB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }
};

/**
 * Utilidades de Datos y Análisis (actualizadas)
 */
const DataUtils = {
    /**
     * Calcula estadísticas básicas de contratos
     */
    calculateStats(contracts) {
        const stats = {
            total: contracts.length,
            byStatus: {},
            byDependency: {},
            byVigencia: {},
            bySubregion: {},
            totalAmount: 0,
            averageProgress: 0
        };
        
        let totalProgress = 0;
        let contractsWithProgress = 0;
        
        contracts.forEach(contract => {
            const status = contract.estado_cto || 'Sin Estado';
            stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;
            
            const dependency = contract.dependencia || 'Sin Dependencia';
            stats.byDependency[dependency] = (stats.byDependency[dependency] || 0) + 1;
            
            const vigencia = contract.vigencia || 'Sin Vigencia';
            stats.byVigencia[vigencia] = (stats.byVigencia[vigencia] || 0) + 1;
            
            // Estadísticas por subregión (todas las ubicaciones)
            const subregiones = this.getContractSubregiones(contract);
            subregiones.forEach(subregion => {
                stats.bySubregion[subregion] = (stats.bySubregion[subregion] || 0) + 1;
            });
            
            if (contract.aporte_total && contract.aporte_total > 0) {
                stats.totalAmount += contract.aporte_total;
            }
            
            const progress = parseFloat(contract.avance_fisico);
            if (!isNaN(progress)) {
                totalProgress += progress;
                contractsWithProgress++;
            }
        });
        
        if (contractsWithProgress > 0) {
            stats.averageProgress = totalProgress / contractsWithProgress;
        }
        
        return stats;
    },
    
    /**
     * Obtiene todas las subregiones de un contrato
     */
    getContractSubregiones(contract) {
        if (contract.ubicaciones && Array.isArray(contract.ubicaciones)) {
            return [...new Set(contract.ubicaciones.map(ub => ub.subregion))];
        }
        
        // Compatibilidad con formato anterior
        if (contract.subregion) {
            return [contract.subregion];
        }
        
        return [];
    },
    
    /**
     * Obtiene todos los municipios de un contrato
     */
    getContractMunicipios(contract) {
        if (contract.ubicaciones && Array.isArray(contract.ubicaciones)) {
            return [...new Set(contract.ubicaciones.map(ub => ub.municipio))];
        }
        
        // Compatibilidad con formato anterior
        if (contract.municipio) {
            return [contract.municipio];
        }
        
        return [];
    },
    
    /**
     * Obtiene valores únicos de un campo específico (actualizado)
     */
    getUniqueValues(contracts, field) {
        let values = [];
        
        if (field === 'subregion') {
            contracts.forEach(contract => {
                values.push(...this.getContractSubregiones(contract));
            });
        } else if (field === 'municipio') {
            contracts.forEach(contract => {
                values.push(...this.getContractMunicipios(contract));
            });
        } else {
            values = contracts
                .map(contract => contract[field])
                .filter(value => value && value.toString().trim() !== '')
                .map(value => value.toString().trim());
        }
        
        return [...new Set(values)].sort();
    },
    
    /**
     * Limpia datos de contrato (actualizado para ubicaciones)
     */
    cleanContractData(contract) {
        let cleaned = { ...contract };
        
        // Limpiar campos de texto
        Object.keys(cleaned).forEach(key => {
            if (typeof cleaned[key] === 'string') {
                if (cleaned[key] === 'NaN' || cleaned[key] === 'null' || cleaned[key] === 'undefined') {
                    cleaned[key] = '';
                }
                cleaned[key] = cleaned[key].trim();
                
                if (key === 'supervisor' && cleaned[key]) {
                    // Verificar si es texto separado por comas incorrectamente
                    if (cleaned[key].includes(', ') && cleaned[key].length > 20) {
                        // Juntar letras separadas incorrectamente
                        cleaned[key] = cleaned[key].replace(/, /g, '').trim();
                    }
                    
                    // Si contiene múltiples supervisores separados por ; o |
                    if (cleaned[key].includes(';') || cleaned[key].includes('|')) {
                        const supervisors = cleaned[key].split(/[;|]/).map(s => s.trim()).filter(s => s);
                        cleaned[key] = [...new Set(supervisors)].join(', ');
                    }
                }
            }
            
            if (['aporte_dto', 'aporte_mpio', 'aporte_total', 'desembolso'].includes(key)) {
                const num = parseFloat(cleaned[key]);
                cleaned[key] = isNaN(num) ? 0 : num;
            }
        });
        
        // Migrar datos de ubicación antigua a nueva estructura si es necesario
        cleaned = this.migrateLocationData(cleaned);

        // Migrar y limpiar campos nuevos
        cleaned = this.migrateNewFields(cleaned);

        return cleaned;
    },
    
    /**
     * Migra datos de ubicación del formato anterior al nuevo
     */
    migrateLocationData(contract) {
        // Si ya tiene el nuevo formato, no hacer nada
        if (contract.ubicaciones && Array.isArray(contract.ubicaciones) && contract.ubicaciones.length > 0) {
            return contract;
        }
        
        // Si tiene el formato anterior, migrar
        if (contract.subregion && contract.municipio) {
            contract.ubicaciones = [{
                subregion: contract.subregion,
                municipio: contract.municipio
            }];
        } else if (!contract.ubicaciones) {
            contract.ubicaciones = [];
        }
        
        return contract;
    },


    /**
     * Migra y limpia campos nuevos que pueden no existir en registros antiguos
     */
    migrateNewFields(contract) {
        // Coordenadas: inicializar como array vacío si no existe
        if (!contract.coordenadas || !Array.isArray(contract.coordenadas)) {
            contract.coordenadas = [];
        }
        
        // Migrar impactos antiguos (select) a nuevo formato (texto)
        const impactFields = ['imp_amb', 'imp_social', 'imp_predial'];
        impactFields.forEach(field => {
            if (contract[field]) {
                // Si es un valor de select antiguo (Alto, Medio, Bajo), convertir a texto descriptivo
                if (['Alto', 'Medio', 'Bajo'].includes(contract[field])) {
                    contract[field] = `Impacto ${contract[field].toLowerCase()} identificado en el proyecto.`;
                }
            }
        });
        
        // Limpiar campos que pueden tener "NaN" o valores inválidos
        const fieldsToClean = [
            'supervisor', 'interventoria', 'meta', 'contratista', 
            'imp_amb', 'imp_predial', 'imp_social', 'observacion',
            'percen_dtop', 'percen_mpio', 'avance_meta'
        ];
        
        fieldsToClean.forEach(field => {
            if (contract[field] === 'NaN' || contract[field] === 'null' || contract[field] === 'undefined') {
                contract[field] = '';
            }
        });
        
        // Resto de la función sin cambios...
        
        return contract;
    },






    /**
     * Convierte ubicaciones a formato para Firebase
     */
    prepareForFirebase(contract) {
        const prepared = { ...contract };
        
        if (prepared.ubicaciones && Array.isArray(prepared.ubicaciones) && prepared.ubicaciones.length > 0) {
            // Mantener formato de compatibilidad
            prepared.subregion = prepared.ubicaciones[0].subregion;
            prepared.municipio = prepared.ubicaciones[0].municipio;
            
            // Crear arrays planos para consultas eficientes
            prepared.todas_subregiones = [...new Set(prepared.ubicaciones.map(ub => ub.subregion))];
            prepared.todos_municipios = [...new Set(prepared.ubicaciones.map(ub => ub.municipio))];
            
            // Crear texto de búsqueda
            prepared.ubicaciones_texto = prepared.ubicaciones
                .map(ub => `${ub.subregion} - ${ub.municipio}`)
                .join(', ');
        }
        
        // Preparar coordenadas para Firestore
        if (prepared.coordenadas && Array.isArray(prepared.coordenadas) && prepared.coordenadas.length > 0) {
            
            // Validar y limpiar coordenadas
            prepared.coordenadas = prepared.coordenadas.filter(coord => 
                coord.lat !== undefined && coord.lng !== undefined &&
                !isNaN(parseFloat(coord.lat)) && !isNaN(parseFloat(coord.lng))
            ).map(coord => ({
                lat: parseFloat(coord.lat),
                lng: parseFloat(coord.lng)
            }));
            
            
            // Crear texto de búsqueda para coordenadas
            if (prepared.coordenadas.length > 0) {
                prepared.coordenadas_texto = prepared.coordenadas
                    .map(coord => `${coord.lat}, ${coord.lng}`)
                    .join('; ');
            }
        } else {
            prepared.coordenadas = [];
            prepared.coordenadas_texto = '';
        }
        
        // Asegurar que campos requeridos existan
        const requiredFields = {
            supervisor: '',
            interventoria: '',
            coordenadas: [],
            indicadores: '',
            tipo_proyecto: '',
            financiacion: '',
            impacto: ''
        };

        Object.keys(requiredFields).forEach(field => {
            if (prepared[field] === undefined || prepared[field] === null) {
                prepared[field] = requiredFields[field];
            }
        });
        

        return prepared;
    }

};

/**
 * Utilidades de Ubicaciones
 */
const LocationUtils = {
    /**
     * Obtiene lista de subregiones
     */
    getSubregiones() {
        return Object.keys(ANTIOQUIA_DATA).sort();
    },
    
    /**
     * Obtiene municipios de una subregión
     */
    getMunicipiosBySubregion(subregion) {
        return ANTIOQUIA_DATA[subregion] || [];
    },
    
    /**
     * Obtiene todos los municipios
     */
    getAllMunicipios() {
        const allMunicipios = [];
        Object.values(ANTIOQUIA_DATA).forEach(municipios => {
            allMunicipios.push(...municipios);
        });
        return allMunicipios.sort();
    },
    
    /**
     * Busca subregión de un municipio
     */
    getSubregionByMunicipio(municipio) {
        for (const [subregion, municipios] of Object.entries(ANTIOQUIA_DATA)) {
            if (municipios.includes(municipio)) {
                return subregion;
            }
        }
        return null;
    },
    
    /**
     * Valida que un municipio pertenezca a una subregión
     */
    validateMunicipioInSubregion(municipio, subregion) {
        const municipios = ANTIOQUIA_DATA[subregion];
        return municipios && municipios.includes(municipio);
    },
    
    /**
     * Genera opciones para select de subregiones
     */
    generateSubregionOptions(selectedValue = '') {
        return this.getSubregiones().map(subregion => 
            `<option value="${subregion}" ${selectedValue === subregion ? 'selected' : ''}>${subregion}</option>`
        ).join('');
    },
    
    /**
     * Genera opciones para select de municipios
     */
    generateMunicipioOptions(subregion, selectedValue = '') {
        const municipios = this.getMunicipiosBySubregion(subregion);
        return municipios.map(municipio => 
            `<option value="${municipio}" ${selectedValue === municipio ? 'selected' : ''}>${municipio}</option>`
        ).join('');
    }
};

/**
 * Utilidades de Notificaciones y UX (sin cambios)
 */
const UX = {
    /**
     * Muestra notificación toast
     */
    showToast(message, type = 'info', duration = 4000) {
        const existingToast = document.querySelector('.toast-notification');
        if (existingToast) {
            existingToast.remove();
        }
        
        const toast = DOM.create('div', ['toast-notification', `toast-${type}`]);
        
        const iconMap = {
            success: 'check-circle',
            error: 'x-circle',
            warning: 'alert-triangle',
            info: 'info'
        };
        
        toast.innerHTML = `
            <div class="toast-content">
                <i data-lucide="${iconMap[type]}" class="toast-icon"></i>
                <span class="toast-message">${message}</span>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">
                    <i data-lucide="x" class="close-icon"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(toast);
        lucide.createIcons();
        
        if (duration > 0) {
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, duration);
        }
    },
    

    
    /**
     * Muestra modal de confirmación mejorado
     */
    showConfirmDialog(title, message, onConfirm, onCancel = null) {
        return new Promise((resolve) => {
            const modal = DOM.create('div', ['modal-overlay']);
            
            // Detectar si el mensaje es largo para ajustar el estilo
            const isLongMessage = message.length > 150;
            const modalSize = isLongMessage ? 'modal-medium' : 'modal-small';
            
            modal.innerHTML = `
                <div class="modal-container ${modalSize}">
                    <div class="modal-header">
                        <h3>${title}</h3>
                    </div>
                    <div class="modal-body">
                        <div class="confirm-content">
                            <div class="confirm-icon">
                                <i data-lucide="alert-triangle" class="warning-icon"></i>
                            </div>
                            <div class="confirm-message ${isLongMessage ? 'long-message' : ''}">
                                ${message.replace(/\n/g, '<br>')}
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary" id="cancelBtn">
                            <i data-lucide="x" class="btn-icon"></i>
                            Cancelar
                        </button>
                        <button class="btn-danger" id="confirmBtn">
                            <i data-lucide="trash-2" class="btn-icon"></i>
                            Eliminar
                        </button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            lucide.createIcons();
            
            const confirmBtn = modal.querySelector('#confirmBtn');
            const cancelBtn = modal.querySelector('#cancelBtn');
            
            const cleanup = () => {
                modal.remove();
            };
            
            confirmBtn.onclick = () => {
                cleanup();
                if (onConfirm) onConfirm();
                resolve(true);
            };
            
            cancelBtn.onclick = () => {
                cleanup();
                if (onCancel) onCancel();
                resolve(false);
            };
            
            // Escape key para cancelar
            const handleKeydown = (e) => {
                if (e.key === 'Escape') {
                    cleanup();
                    document.removeEventListener('keydown', handleKeydown);
                    if (onCancel) onCancel();
                    resolve(false);
                }
            };
            
            document.addEventListener('keydown', handleKeydown);
            
            // Focus en botón cancelar por defecto
            setTimeout(() => cancelBtn.focus(), 100);
        });
    },



    
    /**
     * Muestra loading spinner
     */
    showLoading(container, message = 'Cargando...') {
        const loading = DOM.create('div', ['loading-overlay']);
        loading.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <p>${message}</p>
            </div>
        `;
        
        container.appendChild(loading);
        return loading;
    },
    
    /**
     * Oculta loading spinner
     */
    hideLoading(loadingElement) {
        if (loadingElement && loadingElement.parentElement) {
            loadingElement.remove();
        }
    }
};

/**
 * Utilidades de Local Storage (sin cambios)
 */
const Storage = {
    /**
     * Guarda configuración del usuario
     */
    saveUserConfig(key, value) {
        try {
            localStorage.setItem(`contratos_${key}`, JSON.stringify(value));
        } catch (error) {
            // Silencioso si no se puede guardar
        }
    },
    
    /**
     * Obtiene configuración del usuario
     */
    getUserConfig(key, defaultValue = null) {
        try {
            const stored = localStorage.getItem(`contratos_${key}`);
            return stored ? JSON.parse(stored) : defaultValue;
        } catch (error) {
            return defaultValue;
        }
    },
    
    /**
     * Limpia todas las configuraciones
     */
    clearUserConfig() {
        try {
            const keys = Object.keys(localStorage).filter(key => key.startsWith('contratos_'));
            keys.forEach(key => localStorage.removeItem(key));
        } catch (error) {
            // Silencioso
        }
    }
};

/**
 * Utilidades de Exportación (sin cambios)
 */
const Export = {
    /**
     * Convierte datos a CSV
     */
    toCSV(data, filename = 'contratos.csv') {
        if (!data || data.length === 0) {
            UX.showToast('No hay datos para exportar', 'warning');
            return;
        }
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => 
                headers.map(header => {
                    let value = row[header] || '';
                    
                    // Formatear ubicaciones para CSV
                    if (header === 'ubicaciones' && Array.isArray(value)) {
                        value = value.map(ub => `${ub.subregion} - ${ub.municipio}`).join('; ');
                    }
                    
                    const escaped = value.toString().replace(/"/g, '""');
                    return escaped.includes(',') ? `"${escaped}"` : escaped;
                }).join(',')
            )
        ].join('\n');
        
        this.downloadFile(csvContent, filename, 'text/csv');
    },

    /**
     * Convierte datos a Excel (XLSX) - NUEVA FUNCIÓN
     */
    toXLSX(data, filename = 'contratos.xlsx', sheetName = 'Contratos') {
        if (!data || data.length === 0) {
            UX.showToast('No hay datos para exportar', 'warning');
            return;
        }

        // Verificar si XLSX está disponible
        if (typeof XLSX === 'undefined') {
          
            UX.showToast('Librería Excel no disponible. Exportando como CSV...', 'warning');
            this.toCSV(data, filename.replace('.xlsx', '.csv'));
            return;
        } 

        try {
            // Preparar datos para Excel
            const excelData = data.map(contract => {
                const row = {};
                
                // Columnas principales
                row['Número de Contrato'] = contract.contrato || '';
                row['Vigencia'] = contract.vigencia || '';
                row['Objeto'] = contract.objeto || '';
                row['Contratista'] = contract.contratista || '';
                row['Estado'] = contract.estado_cto || '';
                row['Dependencia'] = contract.dependencia || '';
                row['Supervisor'] = contract.supervisor || '';
                row['Interventoría'] = contract.interventoria || '';
                
                // Ubicaciones
                if (contract.ubicaciones && Array.isArray(contract.ubicaciones)) {
                    row['Ubicaciones'] = contract.ubicaciones
                        .map(ub => `${ub.subregion} - ${ub.municipio}`)
                        .join('; ');
                } else if (contract.subregion && contract.municipio) {
                    row['Ubicaciones'] = `${contract.subregion} - ${contract.municipio}`;
                } else {
                    row['Ubicaciones'] = '';
                }
                
                // Coordenadas
                if (contract.coordenadas && Array.isArray(contract.coordenadas)) {
                    row['Coordenadas'] = contract.coordenadas
                        .map(coord => `${coord.lat}, ${coord.lng}`)
                        .join('; ');
                } else {
                    row['Coordenadas'] = '';
                }
                
                // Fechas
                row['Fecha Inicio'] = contract.fecha_inicio || '';
                row['Fecha Terminación'] = contract.fecha_termina || '';
                row['Fecha Actualización'] = contract.fecha_actualizacion || '';
                
                // Seguimiento
                row['Avance Físico (%)'] = contract.avance_fisico || '0';
                row['Avance Financiero (%)'] = contract.avance_financiero || '0';
                row['Meta'] = contract.meta || '';
                row['Unidad'] = contract.unidad || '';
                row['Indicadores'] = contract.indicadores || '';
                
                // Financiero
                row['Aporte Departamento'] = contract.aporte_dto || '0';
                row['Aporte Municipio'] = contract.aporte_mpio || '0';
                row['Aporte Total'] = contract.aporte_total || '0';
                row['% Departamento'] = contract.percen_dtop || '0';
                row['% Municipio'] = contract.percen_mpio || '0';
                row['Desembolso'] = contract.desembolso || '0';
                row['Financiación'] = contract.financiacion || '';
                
                // Observaciones e impactos
                row['Observaciones'] = contract.observacion || '';
                row['Impacto Ambiental'] = contract.imp_amb || '';
                row['Impacto Social'] = contract.imp_social || '';
                row['Impacto Predial'] = contract.imp_predial || '';
                row['Impacto General'] = contract.impacto || '';
                row['Tipo de Proyecto'] = contract.tipo_proyecto || '';
                
                return row;
            });

            // Crear workbook
            const ws = XLSX.utils.json_to_sheet(excelData);
            const wb = XLSX.utils.book_new();
            
            // Configurar anchos de columna
            const colWidths = [
                { wch: 15 }, // Número de Contrato
                { wch: 8 },  // Vigencia
                { wch: 50 }, // Objeto
                { wch: 25 }, // Contratista
                { wch: 15 }, // Estado
                { wch: 25 }, // Dependencia
                { wch: 20 }, // Supervisor
                { wch: 20 }, // Interventoría
                { wch: 30 }, // Ubicaciones
                { wch: 25 }, // Coordenadas
                { wch: 12 }, // Fecha Inicio
                { wch: 12 }, // Fecha Terminación
                { wch: 12 }, // Fecha Actualización
                { wch: 10 }, // Avance Físico
                { wch: 10 }, // Avance Financiero
                { wch: 20 }, // Meta
                { wch: 10 }, // Unidad
                { wch: 30 }, // Indicadores
                { wch: 15 }, // Aporte Departamento
                { wch: 15 }, // Aporte Municipio
                { wch: 15 }, // Aporte Total
                { wch: 10 }, // % Departamento
                { wch: 10 }, // % Municipio
                { wch: 15 }, // Desembolso
                { wch: 15 }, // Financiación
                { wch: 40 }, // Observaciones
                { wch: 12 }, // Impacto Ambiental
                { wch: 12 }, // Impacto Social
                { wch: 12 }, // Impacto Predial
                { wch: 12 }, // Impacto General
                { wch: 30 }  // Tipo de Proyecto
            ];
            
            ws['!cols'] = colWidths;
            
            // Agregar hoja al workbook
            XLSX.utils.book_append_sheet(wb, ws, sheetName);
            
            // Descargar archivo
            XLSX.writeFile(wb, filename);
            
            UX.showToast(`Archivo ${filename} descargado exitosamente`, 'success');
            
        } catch (error) {
            console.error('Error exportando a Excel:', error);
            UX.showToast('Error al exportar datos a Excel. Exportando como CSV...', 'error');
            this.toCSV(data, filename.replace('.xlsx', '.csv'));
        }
    },
    
    /**
     * Descarga archivo
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        
        UX.showToast(`Archivo ${filename} descargado exitosamente`, 'success');
    }
};
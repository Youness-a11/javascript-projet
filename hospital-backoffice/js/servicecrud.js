class ServiceCRUD {
    constructor() {
        this.services = [];
        this.currentView = 'crud';
        this.init();
    }
    
    async init() {
        // Charger les données services
        await this.loadServices();
        
        // Écouter le bouton d'ajout
        document.getElementById('addServiceBtn')?.addEventListener('click', () => {
            this.showAddForm();
        });
    }
    
    async loadServices() {
        // Pour commencer, utiliser les données locales
        this.services = hospitalData.services || [];
        
        // Générer des données de test si nécessaire
        if (this.services.length < 5) {
            this.generateSampleServices();
        }
    }
    
    generateSampleServices() {
        const sampleServices = [
            {
                id: 6,
                nom: "Radiologie",
                description: "Service d'imagerie médicale et radiologie",
                responsableId: 5,
                etage: "RDC",
                nombreLits: 0,
                litsDisponibles: 0,
                telephone: "01 78 90 12 34",
                email: "radiologie@hopital.fr",
                heuresOuverture: "8h-19h",
                equipements: ["Scanner", "IRM", "Échographe", "Mammographe"],
                specialites: ["Radiologie", "Imagerie médicale"],
                budgetAnnuel: 450000,
                personnelCount: 28,
                statut: "actif"
            },
            {
                id: 7,
                nom: "Laboratoire d'Analyses",
                description: "Laboratoire de biologie médicale et analyses",
                responsableId: null,
                etage: "Sous-sol",
                nombreLits: 0,
                litsDisponibles: 0,
                telephone: "01 78 90 12 35",
                email: "laboratoire@hopital.fr",
                heuresOuverture: "7h-20h",
                equipements: ["Automates d'analyses", "Microscopes", "Centrifugeuses"],
                specialites: ["Biologie", "Hématologie", "Biochimie"],
                budgetAnnuel: 320000,
                personnelCount: 22,
                statut: "actif"
            },
            {
                id: 8,
                nom: "Réanimation",
                description: "Service de réanimation et soins intensifs",
                responsableId: 2,
                etage: "2ème",
                nombreLits: 15,
                litsDisponibles: 2,
                telephone: "01 78 90 12 36",
                email: "reanimation@hopital.fr",
                heuresOuverture: "24h/24",
                equipements: ["Ventilateurs", "Moniteurs", "Défibrillateurs", "Pompes à perfusion"],
                specialites: ["Réanimation", "Soins intensifs"],
                budgetAnnuel: 850000,
                personnelCount: 45,
                statut: "actif"
            }
        ];
        
        this.services.push(...sampleServices);
    }
    
    async loadCRUDView() {
        this.currentView = 'crud';
        const contentElement = document.getElementById('servicesContent');
        
        contentElement.innerHTML = `
            <div class="search-container">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="serviceSearch" placeholder="Rechercher un service...">
                </div>
                <div class="filters">
                    <select id="filterStatut" class="filter-select">
                        <option value="">Tous les statuts</option>
                        <option value="actif">Actif</option>
                        <option value="fermé">Fermé</option>
                        <option value="maintenance">En maintenance</option>
                    </select>
                    <select id="filterEtage" class="filter-select">
                        <option value="">Tous les étages</option>
                        <option value="RDC">RDC</option>
                        <option value="1er">1er étage</option>
                        <option value="2ème">2ème étage</option>
                        <option value="3ème">3ème étage</option>
                        <option value="Sous-sol">Sous-sol</option>
                    </select>
                </div>
            </div>
            
            <div class="services-grid" id="servicesGrid">
                <!-- Services sous forme de cartes -->
            </div>
            
            <div class="table-info">
                <span id="serviceCount">0 services</span>
                <span class="service-stats">
                    <span class="stat-total-lits">0 lits totaux</span> | 
                    <span class="stat-available-lits">0 lits disponibles</span> | 
                    <span class="stat-personnel">0 personnel</span>
                </span>
            </div>
        `;
        
        // Remplir la grille
        this.renderGrid();
        
        // Configurer la recherche
        this.setupSearch();
    }
    
    renderGrid() {
        const servicesGrid = document.getElementById('servicesGrid');
        if (!servicesGrid) return;
        
        servicesGrid.innerHTML = '';
        
        this.services.forEach(service => {
            const responsable = hospitalData.medecins.find(m => m.id === service.responsableId);
            const patientsCount = hospitalData.patients.filter(p => p.serviceId === service.id).length;
            const medecinsCount = hospitalData.medecins.filter(m => m.serviceId === service.id).length;
            
            const card = document.createElement('div');
            card.className = 'service-card';
            card.innerHTML = `
                <div class="service-card-header">
                    <h3>${service.nom}</h3>
                    <span class="badge badge-${this.getStatusColor(service.statut)}">
                        ${Utils.capitalize(service.statut)}
                    </span>
                </div>
                
                <div class="service-card-body">
                    <div class="service-info">
                        <div class="info-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>Étage ${service.etage}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-phone"></i>
                            <span>${service.telephone}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-user-md"></i>
                            <span>${responsable ? `Dr. ${responsable.nom}` : 'Non assigné'}</span>
                        </div>
                    </div>
                    
                    ${service.description ? `
                        <div class="service-description">
                            <p>${service.description}</p>
                        </div>
                    ` : ''}
                    
                    <div class="service-stats-grid">
                        ${service.nombreLits > 0 ? `
                            <div class="stat-item">
                                <div class="stat-value">${service.litsDisponibles}/${service.nombreLits}</div>
                                <div class="stat-label">Lits disponibles</div>
                            </div>
                        ` : ''}
                        <div class="stat-item">
                            <div class="stat-value">${patientsCount}</div>
                            <div class="stat-label">Patients</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${medecinsCount}</div>
                            <div class="stat-label">Médecins</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${service.personnelCount || 0}</div>
                            <div class="stat-label">Personnel</div>
                        </div>
                    </div>
                    
                    ${service.equipements && service.equipements.length > 0 ? `
                        <div class="service-equipements">
                            <h4>Équipements</h4>
                            <div class="equipements-tags">
                                ${service.equipements.slice(0, 3).map(eq => `
                                    <span class="tag">${eq}</span>
                                `).join('')}
                                ${service.equipements.length > 3 ? `<span class="tag">+${service.equipements.length - 3}</span>` : ''}
                            </div>
                        </div>
                    ` : ''}
                </div>
                
                <div class="service-card-footer">
                    <button class="btn-icon btn-edit" data-id="${service.id}" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${service.id}" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${service.id}" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-patients" data-id="${service.id}" title="Voir patients">
                        <i class="fas fa-user-injured"></i>
                    </button>
                    <button class="btn-icon btn-staff" data-id="${service.id}" title="Voir personnel">
                        <i class="fas fa-users"></i>
                    </button>
                </div>
            `;
            
            servicesGrid.appendChild(card);
        });
        
        // Mettre à jour les statistiques
        this.updateServiceStats();
        
        // Ajouter les événements
        this.setupCardEvents();
    }
    
    getStatusColor(status) {
        switch(status) {
            case 'actif': return 'success';
            case 'fermé': return 'danger';
            case 'maintenance': return 'warning';
            default: return 'secondary';
        }
    }
    
    updateServiceStats() {
        const totalServices = this.services.length;
        const totalLits = this.services.reduce((sum, s) => sum + s.nombreLits, 0);
        const availableLits = this.services.reduce((sum, s) => sum + s.litsDisponibles, 0);
        const totalPersonnel = this.services.reduce((sum, s) => sum + (s.personnelCount || 0), 0);
        
        document.getElementById('serviceCount').textContent = `${totalServices} services`;
        
        const statsElement = document.querySelector('.service-stats');
        if (statsElement) {
            statsElement.innerHTML = `
                <span class="stat-total-lits">${totalLits} lits totaux</span> | 
                <span class="stat-available-lits">${availableLits} lits disponibles</span> | 
                <span class="stat-personnel">${totalPersonnel} personnel</span>
            `;
        }
    }
    
    setupCardEvents() {
        // Boutons d'édition
        document.querySelectorAll('.btn-edit').forEach(button => {
            button.addEventListener('click', (e) => {
                const serviceId = parseInt(e.currentTarget.dataset.id);
                this.showEditForm(serviceId);
            });
        });
        
        // Boutons de suppression
        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const serviceId = parseInt(e.currentTarget.dataset.id);
                this.confirmDelete(serviceId);
            });
        });
        
        // Boutons de vue
        document.querySelectorAll('.btn-view').forEach(button => {
            button.addEventListener('click', (e) => {
                const serviceId = parseInt(e.currentTarget.dataset.id);
                this.showServiceDetails(serviceId);
            });
        });
        
        // Boutons patients
        document.querySelectorAll('.btn-patients').forEach(button => {
            button.addEventListener('click', (e) => {
                const serviceId = parseInt(e.currentTarget.dataset.id);
                this.showServicePatients(serviceId);
            });
        });
        
        // Boutons personnel
        document.querySelectorAll('.btn-staff').forEach(button => {
            button.addEventListener('click', (e) => {
                const serviceId = parseInt(e.currentTarget.dataset.id);
                this.showServiceStaff(serviceId);
            });
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('serviceSearch');
        const filterStatut = document.getElementById('filterStatut');
        const filterEtage = document.getElementById('filterEtage');
        
        const filterServices = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const statutFilter = filterStatut.value;
            const etageFilter = filterEtage.value;
            
            const filtered = this.services.filter(service => {
                const matchesSearch = !searchTerm || 
                    service.nom.toLowerCase().includes(searchTerm) ||
                    service.description?.toLowerCase().includes(searchTerm) ||
                    service.specialites?.some(s => s.toLowerCase().includes(searchTerm));
                
                const matchesStatut = !statutFilter || 
                    service.statut === statutFilter;
                
                const matchesEtage = !etageFilter || 
                    service.etage === etageFilter;
                
                return matchesSearch && matchesStatut && matchesEtage;
            });
            
            this.renderFilteredGrid(filtered);
        };
        
        searchInput?.addEventListener('input', filterServices);
        filterStatut?.addEventListener('change', filterServices);
        filterEtage?.addEventListener('change', filterServices);
    }
    
    renderFilteredGrid(filteredServices) {
        const servicesGrid = document.getElementById('servicesGrid');
        if (!servicesGrid) return;
        
        servicesGrid.innerHTML = '';
        
        filteredServices.forEach(service => {
            const responsable = hospitalData.medecins.find(m => m.id === service.responsableId);
            const patientsCount = hospitalData.patients.filter(p => p.serviceId === service.id).length;
            const medecinsCount = hospitalData.medecins.filter(m => m.serviceId === service.id).length;
            
            const card = document.createElement('div');
            card.className = 'service-card';
            card.innerHTML = `
                <div class="service-card-header">
                    <h3>${service.nom}</h3>
                    <span class="badge badge-${this.getStatusColor(service.statut)}">
                        ${Utils.capitalize(service.statut)}
                    </span>
                </div>
                
                <div class="service-card-body">
                    <div class="service-info">
                        <div class="info-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>Étage ${service.etage}</span>
                        </div>
                        <div class="info-item">
                            <i class="fas fa-phone"></i>
                            <span>${service.telephone}</span>
                        </div>
                    </div>
                    
                    <div class="service-stats-grid">
                        ${service.nombreLits > 0 ? `
                            <div class="stat-item">
                                <div class="stat-value">${service.litsDisponibles}/${service.nombreLits}</div>
                                <div class="stat-label">Lits</div>
                            </div>
                        ` : ''}
                        <div class="stat-item">
                            <div class="stat-value">${patientsCount}</div>
                            <div class="stat-label">Patients</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${medecinsCount}</div>
                            <div class="stat-label">Médecins</div>
                        </div>
                    </div>
                </div>
                
                <div class="service-card-footer">
                    <button class="btn-icon btn-edit" data-id="${service.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${service.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${service.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            `;
            
            servicesGrid.appendChild(card);
        });
        
        // Réattacher les événements
        this.setupCardEvents();
        
        // Mettre à jour le compteur
        document.querySelector('.table-info span:first-child').textContent = 
            `${filteredServices.length} service${filteredServices.length > 1 ? 's' : ''} trouvé${filteredServices.length > 1 ? 's' : ''}`;
    }
    
    showAddForm() {
        const formContent = this.getServiceForm();
        
        Utils.openModal('Nouveau service', formContent, () => {
            this.saveService();
        });
    }
    
    showEditForm(serviceId) {
        const service = this.services.find(s => s.id === serviceId);
        if (!service) return;
        
        const formContent = this.getServiceForm(service);
        
        Utils.openModal('Modifier le service', formContent, () => {
            this.updateService(serviceId);
        });
    }
    
    getServiceForm(service = null) {
        const isEdit = !!service;
        
        // Médecins disponibles pour responsable
        const medecins = hospitalData.medecins.filter(m => m.statut === 'actif');
        
        // Étages disponibles
        const etages = ['RDC', '1er', '2ème', '3ème', '4ème', '5ème', 'Sous-sol'];
        
        // Équipements courants
        const commonEquipments = [
            "Lit médicalisé", "Monitor cardiaque", "Ventilateur", "Défibrillateur",
            "Pompe à perfusion", "Échographe", "Scanner", "IRM", "Radiologie numérique",
            "Microscope", "Automate d'analyses", "Centrifugeuse", "Stérilisateur",
            "Matériel de chirurgie", "Éclairage opératoire", "Tables d'examen"
        ];
        
        // Spécialités courantes
        const specialites = [
            "Cardiologie", "Chirurgie", "Pédiatrie", "Maternité", "Urgences",
            "Radiologie", "Laboratoire", "Réanimation", "Oncologie", "Neurologie",
            "Orthopédie", "Dermatologie", "Ophtalmologie", "ORL", "Psychiatrie"
        ];
        
        return `
            <form id="serviceForm">
                <div class="form-row">
                    <div class="form-group">
                        <label for="serviceNom">Nom du service *</label>
                        <input type="text" id="serviceNom" class="form-control" 
                               value="${service?.nom || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="serviceStatut">Statut *</label>
                        <select id="serviceStatut" class="form-control" required>
                            <option value="actif" ${service?.statut === 'actif' ? 'selected' : ''}>Actif</option>
                            <option value="fermé" ${service?.statut === 'fermé' ? 'selected' : ''}>Fermé</option>
                            <option value="maintenance" ${service?.statut === 'maintenance' ? 'selected' : ''}>En maintenance</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="serviceDescription">Description</label>
                    <textarea id="serviceDescription" class="form-control" rows="2"
                              placeholder="Description du service...">${service?.description || ''}</textarea>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="serviceResponsable">Responsable</label>
                        <select id="serviceResponsable" class="form-control">
                            <option value="">Non assigné</option>
                            ${medecins.map(medecin => `
                                <option value="${medecin.id}" ${service?.responsableId === medecin.id ? 'selected' : ''}>
                                    Dr. ${medecin.nom} ${medecin.prenom} - ${medecin.specialite}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="serviceEtage">Étage *</label>
                        <select id="serviceEtage" class="form-control" required>
                            <option value="">Sélectionner un étage</option>
                            ${etages.map(etage => `
                                <option value="${etage}" ${service?.etage === etage ? 'selected' : ''}>
                                    ${etage}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="serviceNombreLits">Nombre de lits</label>
                        <input type="number" id="serviceNombreLits" class="form-control" 
                               value="${service?.nombreLits || '0'}" min="0" max="200">
                    </div>
                    <div class="form-group">
                        <label for="serviceLitsDisponibles">Lits disponibles</label>
                        <input type="number" id="serviceLitsDisponibles" class="form-control" 
                               value="${service?.litsDisponibles || '0'}" min="0" 
                               max="${service?.nombreLits || '200'}">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="serviceTelephone">Téléphone *</label>
                        <input type="tel" id="serviceTelephone" class="form-control" 
                               value="${service?.telephone || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="serviceEmail">Email</label>
                        <input type="email" id="serviceEmail" class="form-control" 
                               value="${service?.email || ''}">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="serviceHeuresOuverture">Heures d'ouverture</label>
                        <input type="text" id="serviceHeuresOuverture" class="form-control" 
                               value="${service?.heuresOuverture || '8h-18h'}" 
                               placeholder="ex: 8h-18h, 24h/24">
                    </div>
                    <div class="form-group">
                        <label for="servicePersonnelCount">Nombre de personnel</label>
                        <input type="number" id="servicePersonnelCount" class="form-control" 
                               value="${service?.personnelCount || '0'}" min="0" max="500">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="serviceBudgetAnnuel">Budget annuel (€)</label>
                    <input type="number" id="serviceBudgetAnnuel" class="form-control" 
                           value="${service?.budgetAnnuel || ''}" min="0" step="1000">
                </div>
                
                <div class="form-group">
                    <label>Spécialités</label>
                    <div class="checkbox-group">
                        ${specialites.map(specialite => `
                            <label class="checkbox-label">
                                <input type="checkbox" name="specialites" value="${specialite}" 
                                    ${service?.specialites?.includes(specialite) ? 'checked' : ''}>
                                ${specialite}
                            </label>
                        `).join('')}
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="serviceEquipements">Équipements (séparés par des virgules)</label>
                    <textarea id="serviceEquipements" class="form-control" rows="3"
                              placeholder="Listez les équipements principaux...">${service?.equipements?.join(', ') || ''}</textarea>
                    <small class="form-text text-muted">Équipements courants: ${commonEquipments.slice(0, 5).join(', ')}...</small>
                </div>
                
                <input type="hidden" id="serviceId" value="${service?.id || ''}">
            </form>
            
            <style>
                .checkbox-group {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 8px;
                    margin-top: 5px;
                    max-height: 150px;
                    overflow-y: auto;
                    padding: 10px;
                    background: #f8f9fa;
                    border-radius: 5px;
                }
                .checkbox-label {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    font-size: 0.9rem;
                }
            </style>
        `;
    }
    
    saveService() {
        const serviceData = this.getFormData();
        
        // Validation
        if (!serviceData.nom || !serviceData.etage || !serviceData.telephone) {
            Utils.showNotification('Veuillez remplir les champs obligatoires', 'error');
            return;
        }
        
        // Validation des lits
        if (serviceData.litsDisponibles > serviceData.nombreLits) {
            Utils.showNotification('Le nombre de lits disponibles ne peut pas dépasser le nombre total de lits', 'error');
            return;
        }
        
        // Ajouter un ID
        serviceData.id = generateId();
        
        // Ajouter au tableau
        this.services.unshift(serviceData);
        
        // Mettre à jour l'affichage
        this.renderGrid();
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Service créé avec succès', 'success');
    }
    
    updateService(serviceId) {
        const serviceData = this.getFormData();
        
        // Trouver l'index du service
        const index = this.services.findIndex(s => s.id === serviceId);
        if (index === -1) return;
        
        // Validation des lits
        if (serviceData.litsDisponibles > serviceData.nombreLits) {
            Utils.showNotification('Le nombre de lits disponibles ne peut pas dépasser le nombre total de lits', 'error');
            return;
        }
        
        // Mettre à jour
        this.services[index] = {
            ...this.services[index],
            ...serviceData,
            id: serviceId // Garder le même ID
        };
        
        // Mettre à jour l'affichage
        this.renderGrid();
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Service modifié avec succès', 'success');
    }
    
    getFormData() {
        // Récupérer les spécialités cochées
        const specialites = [];
        document.querySelectorAll('input[name="specialites"]:checked').forEach(checkbox => {
            specialites.push(checkbox.value);
        });
        
        // Récupérer les équipements (séparés par des virgules)
        const equipementsText = document.getElementById('serviceEquipements')?.value || '';
        const equipements = equipementsText.split(',')
            .map(eq => eq.trim())
            .filter(eq => eq.length > 0);
        
        return {
            nom: document.getElementById('serviceNom').value,
            description: document.getElementById('serviceDescription')?.value || null,
            responsableId: document.getElementById('serviceResponsable')?.value ? 
                          parseInt(document.getElementById('serviceResponsable').value) : null,
            etage: document.getElementById('serviceEtage').value,
            nombreLits: parseInt(document.getElementById('serviceNombreLits').value) || 0,
            litsDisponibles: parseInt(document.getElementById('serviceLitsDisponibles').value) || 0,
            telephone: document.getElementById('serviceTelephone').value,
            email: document.getElementById('serviceEmail')?.value || null,
            heuresOuverture: document.getElementById('serviceHeuresOuverture')?.value || null,
            personnelCount: parseInt(document.getElementById('servicePersonnelCount')?.value) || 0,
            budgetAnnuel: parseInt(document.getElementById('serviceBudgetAnnuel')?.value) || null,
            specialites: specialites.length > 0 ? specialites : null,
            equipements: equipements.length > 0 ? equipements : null,
            statut: document.getElementById('serviceStatut').value
        };
    }
    
    confirmDelete(serviceId) {
        const service = this.services.find(s => s.id === serviceId);
        if (!service) return;
        
        // Vérifier si le service a des patients ou médecins
        const patientsCount = hospitalData.patients.filter(p => p.serviceId === serviceId).length;
        const medecinsCount = hospitalData.medecins.filter(m => m.serviceId === serviceId).length;
        
        let message = `Êtes-vous sûr de vouloir supprimer le service "${service.nom}" ?`;
        if (patientsCount > 0 || medecinsCount > 0) {
            message += `\\nAttention : Ce service contient ${patientsCount} patient${patientsCount > 1 ? 's' : ''} et ${medecinsCount} médecin${medecinsCount > 1 ? 's' : ''}.`;
        }
        
        Utils.confirmDialog(message, () => {
            this.deleteService(serviceId);
        });
    }
    
    deleteService(serviceId) {
        // Vérifier si le service a des patients ou médecins
        const patientsCount = hospitalData.patients.filter(p => p.serviceId === serviceId).length;
        const medecinsCount = hospitalData.medecins.filter(m => m.serviceId === serviceId).length;
        
        if (patientsCount > 0 || medecinsCount > 0) {
            Utils.showNotification('Impossible de supprimer un service avec des patients ou médecins assignés', 'error');
            return;
        }
        
        this.services = this.services.filter(s => s.id !== serviceId);
        
        // Mettre à jour l'affichage
        this.renderGrid();
        
        Utils.showNotification('Service supprimé avec succès', 'success');
    }
    
    showServiceDetails(serviceId) {
        const service = this.services.find(s => s.id === serviceId);
        if (!service) return;
        
        const responsable = hospitalData.medecins.find(m => m.id === service.responsableId);
        const patients = hospitalData.patients.filter(p => p.serviceId === serviceId);
        const medecins = hospitalData.medecins.filter(m => m.serviceId === serviceId);
        const rendezvous = hospitalData.rendezvous.filter(r => {
            const patient = hospitalData.patients.find(p => p.id === r.patientId);
            return patient?.serviceId === serviceId;
        });
        
        const detailsContent = `
            <div class="service-details">
                <div class="detail-header">
                    <h3>${service.nom}</h3>
                    <div class="header-badges">
                        <span class="badge badge-${this.getStatusColor(service.statut)}">
                            ${Utils.capitalize(service.statut)}
                        </span>
                        <span class="badge badge-info">
                            <i class="fas fa-map-marker-alt"></i> Étage ${service.etage}
                        </span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Informations générales</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <strong>Description:</strong>
                            <span>${service.description || 'Non renseignée'}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Responsable:</strong>
                            <span>${responsable ? `Dr. ${responsable.nom} ${responsable.prenom}` : 'Non assigné'}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Téléphone:</strong>
                            <span>${service.telephone}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Email:</strong>
                            <span>${service.email || 'Non renseigné'}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Horaires:</strong>
                            <span>${service.heuresOuverture || 'Non renseignés'}</span>
                        </div>
                        ${service.budgetAnnuel ? `
                            <div class="detail-item">
                                <strong>Budget annuel:</strong>
                                <span>${service.budgetAnnuel.toLocaleString()} €</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Capacité et occupation</h4>
                    <div class="capacity-stats">
                        ${service.nombreLits > 0 ? `
                            <div class="capacity-item">
                                <div class="capacity-label">Lits totaux</div>
                                <div class="capacity-value">${service.nombreLits}</div>
                            </div>
                            <div class="capacity-item">
                                <div class="capacity-label">Lits disponibles</div>
                                <div class="capacity-value ${service.litsDisponibles === 0 ? 'text-danger' : 'text-success'}">
                                    ${service.litsDisponibles}
                                </div>
                            </div>
                            <div class="capacity-item">
                                <div class="capacity-label">Taux d'occupation</div>
                                <div class="capacity-value">
                                    ${service.nombreLits > 0 ? Math.round(((service.nombreLits - service.litsDisponibles) / service.nombreLits) * 100) : 0}%
                                </div>
                            </div>
                        ` : ''}
                        <div class="capacity-item">
                            <div class="capacity-label">Personnel</div>
                            <div class="capacity-value">${service.personnelCount || 0}</div>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Statistiques</h4>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-value">${patients.length}</div>
                            <div class="stat-label">Patients</div>
                            <div class="stat-detail">
                                ${patients.filter(p => p.statut === 'hospitalisé').length} hospitalisés
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${medecins.length}</div>
                            <div class="stat-label">Médecins</div>
                            <div class="stat-detail">
                                ${medecins.filter(m => m.statut === 'actif').length} actifs
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${rendezvous.length}</div>
                            <div class="stat-label">RDV (30j)</div>
                            <div class="stat-detail">
                                ${rendezvous.filter(r => new Date(r.dateHeure) > new Date()).length} à venir
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${hospitalData.prescriptions.filter(p => {
                                const patient = hospitalData.patients.find(pat => pat.id === p.patientId);
                                return patient?.serviceId === serviceId;
                            }).length}</div>
                            <div class="stat-label">Prescriptions</div>
                        </div>
                    </div>
                </div>
                
                ${service.specialites && service.specialites.length > 0 ? `
                    <div class="detail-section">
                        <h4>Spécialités</h4>
                        <div class="specialites-tags">
                            ${service.specialites.map(specialite => `
                                <span class="badge badge-info">${specialite}</span>
                            `).join(' ')}
                        </div>
                    </div>
                ` : ''}
                
                ${service.equipements && service.equipements.length > 0 ? `
                    <div class="detail-section">
                        <h4>Équipements principaux</h4>
                        <div class="equipements-list">
                            <ul>
                                ${service.equipements.map(eq => `<li>${eq}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                ` : ''}
                
                <div class="detail-section">
                    <h4>Médecins du service</h4>
                    ${medecins.length > 0 ? `
                        <div class="medecins-list">
                            ${medecins.map(medecin => `
                                <div class="medecin-item">
                                    <div class="medecin-avatar">
                                        <i class="fas fa-user-md"></i>
                                    </div>
                                    <div class="medecin-info">
                                        <strong>Dr. ${medecin.nom} ${medecin.prenom}</strong>
                                        <div>${medecin.specialite}</div>
                                        <small>${medecin.email}</small>
                                    </div>
                                    <div class="medecin-stats">
                                        <span class="badge badge-info">
                                            ${hospitalData.patients.filter(p => p.medecinTraitantId === medecin.id).length} patients
                                        </span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    ` : '<p>Aucun médecin assigné à ce service</p>'}
                </div>
            </div>
            
            <style>
                .capacity-stats {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 15px;
                    margin-top: 10px;
                }
                .capacity-item {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 8px;
                    text-align: center;
                }
                .capacity-label {
                    font-size: 0.9rem;
                    color: #7f8c8d;
                    margin-bottom: 5px;
                }
                .capacity-value {
                    font-size: 1.5rem;
                    font-weight: bold;
                    color: #3498db;
                }
                .text-danger { color: #e74c3c !important; }
                .text-success { color: #27ae60 !important; }
                
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 10px;
                    margin-top: 10px;
                }
                .stat-card {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 8px;
                    text-align: center;
                }
                .stat-value {
                    font-size: 1.8rem;
                    font-weight: bold;
                    color: #2c3e50;
                }
                .stat-label {
                    font-size: 0.9rem;
                    color: #7f8c8d;
                    margin-bottom: 5px;
                }
                .stat-detail {
                    font-size: 0.8rem;
                    color: #3498db;
                }
                
                .specialites-tags {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 5px;
                    margin-top: 10px;
                }
                
                .equipements-list ul {
                    columns: 2;
                    padding-left: 20px;
                }
                .equipements-list li {
                    margin-bottom: 5px;
                }
                
                .medecins-list {
                    max-height: 200px;
                    overflow-y: auto;
                }
                .medecin-item {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 10px;
                    border-bottom: 1px solid #eee;
                }
                .medecin-item:last-child {
                    border-bottom: none;
                }
                .medecin-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: #3498db;
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .medecin-info {
                    flex: 1;
                }
                .medecin-info strong {
                    display: block;
                    margin-bottom: 2px;
                }
                .medecin-info small {
                    color: #7f8c8d;
                }
                .medecin-stats {
                    text-align: right;
                }
            </style>
        `;
        
        Utils.openModal('Détails du service', detailsContent, () => {
            document.querySelector('.modal-close').click();
        });
        
        const submitBtn = document.querySelector('.modal-submit');
        submitBtn.textContent = 'Fermer';
    }
    
    showServicePatients(serviceId) {
        const service = this.services.find(s => s.id === serviceId);
        if (!service) return;
        
        const patients = hospitalData.patients.filter(p => p.serviceId === serviceId);
        
        const patientsContent = `
            <div class="service-patients">
                <div class="detail-header">
                    <h3>Patients du service ${service.nom}</h3>
                    <span class="badge badge-info">${patients.length} patients</span>
                </div>
                
                ${patients.length > 0 ? `
                    <div class="patients-table">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Statut</th>
                                    <th>Date admission</th>
                                    <th>Médecin traitant</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${patients.map(patient => {
                                    const medecin = hospitalData.medecins.find(m => m.id === patient.medecinTraitantId);
                                    return `
                                        <tr>
                                            <td>
                                                <strong>${patient.nom} ${patient.prenom}</strong><br>
                                                <small>${patient.dateNaissance ? Utils.formatDate(patient.dateNaissance) : ''}</small>
                                            </td>
                                            <td>
                                                <span class="badge badge-${patient.statut === 'hospitalisé' ? 'danger' : 
                                                                           patient.statut === 'en observation' ? 'warning' : 'success'}">
                                                    ${Utils.capitalize(patient.statut)}
                                                </span>
                                            </td>
                                            <td>${Utils.formatDate(patient.dateAdmission)}</td>
                                            <td>${medecin ? `Dr. ${medecin.nom}` : 'Non assigné'}</td>
                                            <td>
                                                <button class="btn-icon btn-view-patient" data-id="${patient.id}">
                                                    <i class="fas fa-eye"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                    
                    <div class="patients-stats">
                        <h4>Statistiques</h4>
                        <div class="stats-grid">
                            <div class="stat-item">
                                <div class="stat-value">${patients.filter(p => p.statut === 'hospitalisé').length}</div>
                                <div class="stat-label">Hospitalisés</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${patients.filter(p => p.statut === 'en observation').length}</div>
                                <div class="stat-label">En observation</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${patients.filter(p => p.statut === 'sorti').length}</div>
                                <div class="stat-label">Sortis</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value">${patients.filter(p => p.gravite === 'critique').length}</div>
                                <div class="stat-label">Cas critiques</div>
                            </div>
                        </div>
                    </div>
                ` : `
                    <div class="alert alert-info">
                        <i class="fas fa-info-circle"></i>
                        Aucun patient n'est actuellement assigné à ce service.
                    </div>
                `}
            </div>
            
            <style>
                .patients-table {
                    max-height: 300px;
                    overflow-y: auto;
                    margin: 20px 0;
                }
                .patients-stats {
                    margin-top: 20px;
                }
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 15px;
                    margin-top: 10px;
                }
                .stat-item {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 8px;
                    text-align: center;
                }
                .stat-value {
                    font-size: 1.5rem;
                    font-weight: bold;
                    color: #3498db;
                }
                .stat-label {
                    font-size: 0.9rem;
                    color: #7f8c8d;
                }
                .alert {
                    padding: 15px;
                    background: #d1ecf1;
                    border-radius: 8px;
                    color: #0c5460;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
            </style>
        `;
        
        Utils.openModal(`Patients - ${service.nom}`, patientsContent, () => {
            document.querySelector('.modal-close').click();
        });
        
        // Ajouter les événements pour voir les patients
        setTimeout(() => {
            document.querySelectorAll('.btn-view-patient').forEach(button => {
                button.addEventListener('click', (e) => {
                    const patientId = parseInt(e.currentTarget.dataset.id);
                    document.querySelector('.modal-close').click();
                    
                    // Naviguer vers la section patients et afficher les détails
                    if (window.patientCRUD) {
                        // Simuler la navigation (dans un vrai projet, on aurait une méthode publique)
                        window.location.hash = '#patients';
                        setTimeout(() => {
                            window.patientCRUD.showPatientDetails(patientId);
                        }, 100);
                    }
                });
            });
        }, 100);
        
        const submitBtn = document.querySelector('.modal-submit');
        submitBtn.textContent = 'Fermer';
    }
    
    showServiceStaff(serviceId) {
        const service = this.services.find(s => s.id === serviceId);
        if (!service) return;
        
        const medecins = hospitalData.medecins.filter(m => m.serviceId === serviceId);
        const totalStaff = service.personnelCount || 0;
        const autresPersonnel = totalStaff - medecins.length;
        
        const staffContent = `
            <div class="service-staff">
                <div class="detail-header">
                    <h3>Personnel du service ${service.nom}</h3>
                    <span class="badge badge-info">${totalStaff} personnel</span>
                </div>
                
                <div class="staff-stats">
                    <div class="stats-grid">
                        <div class="stat-item">
                            <div class="stat-value">${medecins.length}</div>
                            <div class="stat-label">Médecins</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${autresPersonnel}</div>
                            <div class="stat-label">Autre personnel</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${medecins.filter(m => m.statut === 'actif').length}</div>
                            <div class="stat-label">Médecins actifs</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-value">${medecins.filter(m => m.disponibilite === 'plein temps').length}</div>
                            <div class="stat-label">Temps plein</div>
                        </div>
                    </div>
                </div>
                
                ${medecins.length > 0 ? `
                    <div class="staff-section">
                        <h4>Médecins</h4>
                        <div class="medecins-list">
                            ${medecins.map(medecin => {
                                const patientsCount = hospitalData.patients.filter(p => p.medecinTraitantId === medecin.id).length;
                                return `
                                    <div class="staff-card">
                                        <div class="staff-avatar">
                                            <i class="fas fa-user-md"></i>
                                        </div>
                                        <div class="staff-info">
                                            <h5>Dr. ${medecin.nom} ${medecin.prenom}</h5>
                                            <div class="staff-details">
                                                <span class="badge badge-info">${medecin.specialite}</span>
                                                <span class="badge ${medecin.statut === 'actif' ? 'badge-success' : 'badge-warning'}">
                                                    ${Utils.capitalize(medecin.statut)}
                                                </span>
                                            </div>
                                            <div class="staff-contact">
                                                <small><i class="fas fa-phone"></i> ${Utils.formatPhone(medecin.telephone)}</small>
                                                <small><i class="fas fa-envelope"></i> ${medecin.email}</small>
                                            </div>
                                        </div>
                                        <div class="staff-stats">
                                            <div class="patient-count">
                                                <strong>${patientsCount}</strong>
                                                <small>patients</small>
                                            </div>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                ` : '<p>Aucun médecin assigné à ce service</p>'}
                
                ${autresPersonnel > 0 ? `
                    <div class="staff-section">
                        <h4>Autre personnel (${autresPersonnel})</h4>
                        <div class="other-staff">
                            <p>Infirmiers, aides-soignants, secrétaires, techniciens, etc.</p>
                            <div class="staff-roles">
                                <span class="badge badge-secondary">Infirmiers: ${Math.floor(autresPersonnel * 0.4)}</span>
                                <span class="badge badge-secondary">Aides-soignants: ${Math.floor(autresPersonnel * 0.3)}</span>
                                <span class="badge badge-secondary">Secrétaires: ${Math.floor(autresPersonnel * 0.15)}</span>
                                <span class="badge badge-secondary">Techniciens: ${Math.floor(autresPersonnel * 0.15)}</span>
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
            
            <style>
                .staff-stats {
                    margin: 20px 0;
                }
                
                .staff-card {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 15px;
                    background: #f8f9fa;
                    border-radius: 8px;
                    margin-bottom: 10px;
                }
                .staff-avatar {
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background: #3498db;
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                }
                .staff-info {
                    flex: 1;
                }
                .staff-info h5 {
                    margin: 0 0 5px 0;
                    color: #2c3e50;
                }
                .staff-details {
                    display: flex;
                    gap: 5px;
                    margin-bottom: 5px;
                }
                .staff-contact {
                    display: flex;
                    gap: 15px;
                }
                .staff-contact small {
                    color: #7f8c8d;
                }
                .staff-stats {
                    text-align: center;
                }
                .patient-count strong {
                    display: block;
                    font-size: 1.5rem;
                    color: #3498db;
                }
                .patient-count small {
                    color: #7f8c8d;
                }
                
                .staff-roles {
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                    margin-top: 10px;
                }
            </style>
        `;
        
        Utils.openModal(`Personnel - ${service.nom}`, staffContent, () => {
            document.querySelector('.modal-close').click();
        });
        
        const submitBtn = document.querySelector('.modal-submit');
        submitBtn.textContent = 'Fermer';
    }
    
    async loadDashboardView() {
        this.currentView = 'dashboard';
        const contentElement = document.getElementById('servicesContent');
        
        contentElement.innerHTML = `
            <div class="dashboard-services">
                <h2 class="dashboard-title">Dashboard Services</h2>
                
                <!-- Cartes KPI -->
                <div class="kpi-container" id="servicesKPIContainer">
                    <!-- Les cartes seront générées par JavaScript -->
                </div>
                
                <!-- Graphiques -->
                <div class="charts-container">
                    <div class="chart-card">
                        <h3>Occupation des lits par service</h3>
                        <div class="chart-wrapper">
                            <canvas id="servicesLineChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Répartition du personnel</h3>
                        <div class="chart-wrapper">
                            <canvas id="servicesPieChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Services par statut</h3>
                        <div class="chart-wrapper">
                            <canvas id="servicesDonutChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Patients par service (Top 5)</h3>
                        <div class="chart-wrapper">
                            <canvas id="servicesBarChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Distribution des budgets</h3>
                        <div class="chart-wrapper">
                            <canvas id="servicesBoxChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Charger les KPI et graphiques
        await this.loadServicesKPIs();
        this.createCharts();
    }
    
    async loadServicesKPIs() {
        const kpiContainer = document.getElementById('servicesKPIContainer');
        if (!kpiContainer) return;
        
        // Calculer les KPI
        const totalServices = this.services.length;
        const totalLits = this.services.reduce((sum, s) => sum + s.nombreLits, 0);
        const availableLits = this.services.reduce((sum, s) => sum + s.litsDisponibles, 0);
        const totalPersonnel = this.services.reduce((sum, s) => sum + (s.personnelCount || 0), 0);
        const totalBudget = this.services.reduce((sum, s) => sum + (s.budgetAnnuel || 0), 0);
        const occupancyRate = totalLits > 0 ? Math.round(((totalLits - availableLits) / totalLits) * 100) : 0;
        
        kpiContainer.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #3498db;">
                    <i class="fas fa-clinic-medical"></i>
                </div>
                <div class="kpi-content">
                    <h3>Services Totaux</h3>
                    <div class="kpi-value">${totalServices}</div>
                    <div class="kpi-change">${this.services.filter(s => s.statut === 'actif').length} actifs</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #27ae60;">
                    <i class="fas fa-bed"></i>
                </div>
                <div class="kpi-content">
                    <h3>Lits Disponibles</h3>
                    <div class="kpi-value">${availableLits}/${totalLits}</div>
                    <div class="kpi-change">Taux d'occupation: ${occupancyRate}%</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #9b59b6;">
                    <i class="fas fa-users"></i>
                </div>
                <div class="kpi-content">
                    <h3>Personnel Total</h3>
                    <div class="kpi-value">${totalPersonnel}</div>
                    <div class="kpi-change">${this.services.filter(s => s.nombreLits > 0).length} services avec lits</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #e74c3c;">
                    <i class="fas fa-euro-sign"></i>
                </div>
                <div class="kpi-content">
                    <h3>Budget Total</h3>
                    <div class="kpi-value">${(totalBudget / 1000).toFixed(0)}K€</div>
                    <div class="kpi-change">annuel</div>
                </div>
            </div>
        `;
    }
    
    createCharts() {
        // Graphique 1: Line Chart - Occupation des lits
        const lineCtx = document.getElementById('servicesLineChart')?.getContext('2d');
        if (lineCtx) {
            const servicesWithBeds = this.services.filter(s => s.nombreLits > 0);
            
            new Chart(lineCtx, {
                type: 'bar',
                data: {
                    labels: servicesWithBeds.map(s => s.nom),
                    datasets: [{
                        label: 'Lits occupés',
                        data: servicesWithBeds.map(s => s.nombreLits - s.litsDisponibles),
                        backgroundColor: 'rgba(231, 76, 60, 0.7)',
                        borderColor: '#e74c3c',
                        borderWidth: 1
                    }, {
                        label: 'Lits disponibles',
                        data: servicesWithBeds.map(s => s.litsDisponibles),
                        backgroundColor: 'rgba(46, 204, 113, 0.7)',
                        borderColor: '#2ecc71',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            stacked: true
                        },
                        y: {
                            stacked: true,
                            beginAtZero: true
                        }
                    }
                }
            });
        }
        
        // Graphique 2: Pie Chart - Répartition du personnel
        const pieCtx = document.getElementById('servicesPieChart')?.getContext('2d');
        if (pieCtx) {
            const servicesWithPersonnel = this.services.filter(s => s.personnelCount > 0);
            
            new Chart(pieCtx, {
                type: 'pie',
                data: {
                    labels: servicesWithPersonnel.map(s => s.nom),
                    datasets: [{
                        data: servicesWithPersonnel.map(s => s.personnelCount),
                        backgroundColor: [
                            '#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6',
                            '#1abc9c', '#34495e', '#d35400', '#c0392b', '#8e44ad'
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }
        
        // Graphique 3: Donut Chart - Services par statut
        const donutCtx = document.getElementById('servicesDonutChart')?.getContext('2d');
        if (donutCtx) {
            const statuts = {
                'actif': this.services.filter(s => s.statut === 'actif').length,
                'fermé': this.services.filter(s => s.statut === 'fermé').length,
                'maintenance': this.services.filter(s => s.statut === 'maintenance').length
            };
            
            new Chart(donutCtx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(statuts).map(s => Utils.capitalize(s)),
                    datasets: [{
                        data: Object.values(statuts),
                        backgroundColor: ['#27ae60', '#e74c3c', '#f39c12'],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '60%'
                }
            });
        }
        
        // Graphique 4: Bar Chart - Patients par service (Top 5)
        const barCtx = document.getElementById('servicesBarChart')?.getContext('2d');
        if (barCtx) {
            const servicesWithPatients = this.services.map(service => {
                const patientsCount = hospitalData.patients.filter(p => p.serviceId === service.id).length;
                return {
                    nom: service.nom,
                    patients: patientsCount
                };
            }).sort((a, b) => b.patients - a.patients).slice(0, 5);
            
            new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: servicesWithPatients.map(s => s.nom),
                    datasets: [{
                        label: 'Nombre de patients',
                        data: servicesWithPatients.map(s => s.patients),
                        backgroundColor: 'rgba(52, 152, 219, 0.7)',
                        borderColor: '#3498db',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }
        
        // Graphique 5: Box Chart - Distribution des budgets
        const boxCtx = document.getElementById('servicesBoxChart')?.getContext('2d');
        if (boxCtx) {
            // Pour un vrai box chart, on aurait besoin de Chart.js avec le plugin boxplot
            // Ici, on fait un bar chart simple pour les budgets
            const servicesWithBudget = this.services.filter(s => s.budgetAnnuel > 0);
            
            new Chart(boxCtx, {
                type: 'bar',
                data: {
                    labels: servicesWithBudget.map(s => s.nom),
                    datasets: [{
                        label: 'Budget annuel (k€)',
                        data: servicesWithBudget.map(s => Math.round(s.budgetAnnuel / 1000)),
                        backgroundColor: 'rgba(155, 89, 182, 0.7)',
                        borderColor: '#9b59b6',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Budget (k€)'
                            }
                        }
                    }
                }
            });
        }
    }
}

// Initialiser quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    window.serviceCRUD = new ServiceCRUD();
});
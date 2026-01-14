class MedecinCRUD {
    constructor() {
        this.medecins = [];
        this.currentView = 'crud';
        this.init();
    }
    
    async init() {
        // Charger les données médecins
        await this.loadMedecins();
        
        // Écouter le bouton d'ajout
        document.getElementById('addMedecinBtn')?.addEventListener('click', () => {
            this.showAddForm();
        });
    }
    
    async loadMedecins() {
        // Pour commencer, utiliser les données locales
        this.medecins = hospitalData.medecins;
        
        // Plus tard, on pourra utiliser une API
        // this.medecins = await api.getMedecins();
    }
    
    async loadCRUDView() {
        this.currentView = 'crud';
        const contentElement = document.getElementById('medecinsContent');
        
        contentElement.innerHTML = `
            <div class="search-container">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="medecinSearch" placeholder="Rechercher un médecin...">
                </div>
                <div class="filters">
                    <select id="filterSpecialite" class="filter-select">
                        <option value="">Toutes les spécialités</option>
                        <option value="Cardiologie">Cardiologie</option>
                        <option value="Urgences">Urgences</option>
                        <option value="Chirurgie">Chirurgie</option>
                        <option value="Pédiatrie">Pédiatrie</option>
                        <option value="Radiologie">Radiologie</option>
                        <option value="Neurologie">Neurologie</option>
                        <option value="Orthopédie">Orthopédie</option>
                    </select>
                    <select id="filterService" class="filter-select">
                        <option value="">Tous les services</option>
                        ${hospitalData.services.map(service => `
                            <option value="${service.id}">${service.nom}</option>
                        `).join('')}
                    </select>
                    <select id="filterStatut" class="filter-select">
                        <option value="">Tous les statuts</option>
                        <option value="actif">Actif</option>
                        <option value="en congé">En congé</option>
                        <option value="retraité">Retraité</option>
                    </select>
                </div>
            </div>
            
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nom</th>
                            <th>Spécialité</th>
                            <th>Service</th>
                            <th>Téléphone</th>
                            <th>Statut</th>
                            <th>Patients actifs</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="medecinsTableBody">
                        <!-- Rempli dynamiquement -->
                    </tbody>
                </table>
            </div>
            
            <div class="table-info">
                <span id="medecinCount">0 médecins</span>
            </div>
        `;
        
        // Remplir le tableau
        this.renderTable();
        
        // Configurer la recherche
        this.setupSearch();
    }
    
    renderTable() {
        const tableBody = document.getElementById('medecinsTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        this.medecins.forEach(medecin => {
            const service = hospitalData.services.find(s => s.id === medecin.serviceId);
            const patientsCount = hospitalData.patients.filter(p => p.medecinTraitantId === medecin.id).length;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${medecin.id}</td>
                <td>
                    <strong>Dr. ${medecin.nom} ${medecin.prenom}</strong><br>
                    <small>${medecin.email}</small>
                </td>
                <td>
                    <span class="badge badge-info">
                        ${medecin.specialite}
                    </span>
                </td>
                <td>${service?.nom || 'Non assigné'}</td>
                <td>${Utils.formatPhone(medecin.telephone)}</td>
                <td>
                    <span class="badge badge-${this.getStatutColor(medecin.statut)}">
                        ${Utils.capitalize(medecin.statut)}
                    </span>
                </td>
                <td>
                    <span class="patient-count">${patientsCount}</span>
                    ${patientsCount > 0 ? 
                        `<small>(${hospitalData.patients.filter(p => p.medecinTraitantId === medecin.id && p.statut === 'hospitalisé').length} hospitalisés)</small>` : 
                        ''}
                </td>
                <td class="actions-cell">
                    <button class="btn-icon btn-edit" data-id="${medecin.id}" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${medecin.id}" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${medecin.id}" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-calendar" data-id="${medecin.id}" title="Voir agenda">
                        <i class="fas fa-calendar-alt"></i>
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Mettre à jour le compteur
        document.getElementById('medecinCount').textContent = 
            `${this.medecins.length} médecin${this.medecins.length > 1 ? 's' : ''}`;
        
        // Ajouter les événements
        this.setupTableEvents();
    }
    
    getStatutColor(statut) {
        switch(statut) {
            case 'actif': return 'success';
            case 'en congé': return 'warning';
            case 'retraité': return 'info';
            default: return 'secondary';
        }
    }
    
    setupTableEvents() {
        // Boutons d'édition
        document.querySelectorAll('.btn-edit').forEach(button => {
            button.addEventListener('click', (e) => {
                const medecinId = parseInt(e.currentTarget.dataset.id);
                this.showEditForm(medecinId);
            });
        });
        
        // Boutons de suppression
        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const medecinId = parseInt(e.currentTarget.dataset.id);
                this.confirmDelete(medecinId);
            });
        });
        
        // Boutons de vue
        document.querySelectorAll('.btn-view').forEach(button => {
            button.addEventListener('click', (e) => {
                const medecinId = parseInt(e.currentTarget.dataset.id);
                this.showMedecinDetails(medecinId);
            });
        });
        
        // Boutons agenda
        document.querySelectorAll('.btn-calendar').forEach(button => {
            button.addEventListener('click', (e) => {
                const medecinId = parseInt(e.currentTarget.dataset.id);
                this.showMedecinAgenda(medecinId);
            });
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('medecinSearch');
        const filterSpecialite = document.getElementById('filterSpecialite');
        const filterService = document.getElementById('filterService');
        const filterStatut = document.getElementById('filterStatut');
        
        const filterMedecins = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const specialiteFilter = filterSpecialite.value;
            const serviceFilter = filterService.value;
            const statutFilter = filterStatut.value;
            
            const filtered = this.medecins.filter(medecin => {
                const matchesSearch = !searchTerm || 
                    medecin.nom.toLowerCase().includes(searchTerm) ||
                    medecin.prenom.toLowerCase().includes(searchTerm) ||
                    medecin.email.toLowerCase().includes(searchTerm) ||
                    medecin.telephone.includes(searchTerm);
                
                const matchesSpecialite = !specialiteFilter || 
                    medecin.specialite === specialiteFilter;
                
                const matchesService = !serviceFilter || 
                    medecin.serviceId === parseInt(serviceFilter);
                
                const matchesStatut = !statutFilter || 
                    medecin.statut === statutFilter;
                
                return matchesSearch && matchesSpecialite && matchesService && matchesStatut;
            });
            
            this.renderFilteredTable(filtered);
        };
        
        searchInput?.addEventListener('input', filterMedecins);
        filterSpecialite?.addEventListener('change', filterMedecins);
        filterService?.addEventListener('change', filterMedecins);
        filterStatut?.addEventListener('change', filterMedecins);
    }
    
    renderFilteredTable(filteredMedecins) {
        const tableBody = document.getElementById('medecinsTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        filteredMedecins.forEach(medecin => {
            const service = hospitalData.services.find(s => s.id === medecin.serviceId);
            const patientsCount = hospitalData.patients.filter(p => p.medecinTraitantId === medecin.id).length;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${medecin.id}</td>
                <td>
                    <strong>Dr. ${medecin.nom} ${medecin.prenom}</strong><br>
                    <small>${medecin.email}</small>
                </td>
                <td>
                    <span class="badge badge-info">
                        ${medecin.specialite}
                    </span>
                </td>
                <td>${service?.nom || 'Non assigné'}</td>
                <td>${Utils.formatPhone(medecin.telephone)}</td>
                <td>
                    <span class="badge badge-${this.getStatutColor(medecin.statut)}">
                        ${Utils.capitalize(medecin.statut)}
                    </span>
                </td>
                <td>
                    <span class="patient-count">${patientsCount}</span>
                </td>
                <td class="actions-cell">
                    <button class="btn-icon btn-edit" data-id="${medecin.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${medecin.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${medecin.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-calendar" data-id="${medecin.id}">
                        <i class="fas fa-calendar-alt"></i>
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Réattacher les événements
        this.setupTableEvents();
        
        // Mettre à jour le compteur
        document.getElementById('medecinCount').textContent = 
            `${filteredMedecins.length} médecin${filteredMedecins.length > 1 ? 's' : ''} trouvé${filteredMedecins.length > 1 ? 's' : ''}`;
    }
    
    showAddForm() {
        const formContent = this.getMedecinForm();
        
        Utils.openModal('Ajouter un nouveau médecin', formContent, () => {
            this.saveMedecin();
        });
    }
    
    showEditForm(medecinId) {
        const medecin = this.medecins.find(m => m.id === medecinId);
        if (!medecin) return;
        
        const formContent = this.getMedecinForm(medecin);
        
        Utils.openModal('Modifier le médecin', formContent, () => {
            this.updateMedecin(medecinId);
        });
    }
    
    getMedecinForm(medecin = null) {
        const isEdit = !!medecin;
        
        // Liste des spécialités courantes
        const specialites = [
            "Cardiologie", "Urgences", "Chirurgie", "Pédiatrie", "Maternité",
            "Radiologie", "Neurologie", "Orthopédie", "Dermatologie", "Ophtalmologie",
            "ORL", "Psychiatrie", "Gastro-entérologie", "Endocrinologie", "Rhumatologie"
        ];
        
        return `
            <form id="medecinForm">
                <div class="form-row">
                    <div class="form-group">
                        <label for="medecinNom">Nom *</label>
                        <input type="text" id="medecinNom" class="form-control" 
                               value="${medecin?.nom || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="medecinPrenom">Prénom *</label>
                        <input type="text" id="medecinPrenom" class="form-control" 
                               value="${medecin?.prenom || ''}" required>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="medecinSpecialite">Spécialité *</label>
                        <select id="medecinSpecialite" class="form-control" required>
                            <option value="">Sélectionner une spécialité</option>
                            ${specialites.map(spec => `
                                <option value="${spec}" ${medecin?.specialite === spec ? 'selected' : ''}>
                                    ${spec}
                                </option>
                            `).join('')}
                            <option value="autre" ${medecin?.specialite && !specialites.includes(medecin.specialite) ? 'selected' : ''}>
                                Autre (préciser)
                            </option>
                        </select>
                    </div>
                    <div class="form-group" id="autreSpecialiteContainer" style="display: ${medecin?.specialite && !specialites.includes(medecin.specialite) ? 'block' : 'none'}">
                        <label for="medecinAutreSpecialite">Précisez la spécialité</label>
                        <input type="text" id="medecinAutreSpecialite" class="form-control" 
                               value="${medecin?.specialite && !specialites.includes(medecin.specialite) ? medecin.specialite : ''}">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="medecinService">Service</label>
                        <select id="medecinService" class="form-control">
                            <option value="">Sélectionner un service</option>
                            ${hospitalData.services.map(service => `
                                <option value="${service.id}" 
                                    ${medecin?.serviceId === service.id ? 'selected' : ''}>
                                    ${service.nom}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="medecinStatut">Statut *</label>
                        <select id="medecinStatut" class="form-control" required>
                            <option value="actif" ${medecin?.statut === 'actif' ? 'selected' : ''}>
                                Actif
                            </option>
                            <option value="en congé" ${medecin?.statut === 'en congé' ? 'selected' : ''}>
                                En congé
                            </option>
                            <option value="retraité" ${medecin?.statut === 'retraité' ? 'selected' : ''}>
                                Retraité
                            </option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="medecinTelephone">Téléphone *</label>
                        <input type="tel" id="medecinTelephone" class="form-control" 
                               value="${medecin?.telephone || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="medecinEmail">Email *</label>
                        <input type="email" id="medecinEmail" class="form-control" 
                               value="${medecin?.email || ''}" required>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="medecinNumeroRPPS">N° RPPS</label>
                        <input type="text" id="medecinNumeroRPPS" class="form-control" 
                               value="${medecin?.numeroRPPS || ''}" 
                               placeholder="11 chiffres">
                    </div>
                    <div class="form-group">
                        <label for="medecinDisponibilite">Disponibilité</label>
                        <select id="medecinDisponibilite" class="form-control">
                            <option value="">Sélectionner</option>
                            <option value="plein temps" ${medecin?.disponibilite === 'plein temps' ? 'selected' : ''}>
                                Temps plein
                            </option>
                            <option value="mi-temps" ${medecin?.disponibilite === 'mi-temps' ? 'selected' : ''}>
                                Mi-temps
                            </option>
                            <option value="consultant" ${medecin?.disponibilite === 'consultant' ? 'selected' : ''}>
                                Consultant
                            </option>
                        </select>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="medecinJoursTravail">Jours de travail</label>
                    <div class="checkbox-group">
                        ${['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map(jour => `
                            <label class="checkbox-label">
                                <input type="checkbox" name="joursTravail" value="${jour.toLowerCase()}" 
                                    ${medecin?.joursTravail?.includes(jour.toLowerCase()) ? 'checked' : ''}>
                                ${jour}
                            </label>
                        `).join('')}
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="medecinNotes">Notes / Informations complémentaires</label>
                    <textarea id="medecinNotes" class="form-control" rows="3">${medecin?.notes || ''}</textarea>
                </div>
                
                <input type="hidden" id="medecinId" value="${medecin?.id || ''}">
            </form>
            
            <style>
                .checkbox-group {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                    margin-top: 5px;
                }
                .checkbox-label {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    font-weight: normal;
                }
                .checkbox-label input[type="checkbox"] {
                    margin: 0;
                }
            </style>
            
            <script>
                // Gérer l'affichage du champ "autre spécialité"
                document.getElementById('medecinSpecialite').addEventListener('change', function() {
                    const autreContainer = document.getElementById('autreSpecialiteContainer');
                    autreContainer.style.display = this.value === 'autre' ? 'block' : 'none';
                });
            </script>
        `;
    }
    
    saveMedecin() {
        const medecinData = this.getFormData();
        
        // Validation
        if (!medecinData.nom || !medecinData.prenom || !medecinData.specialite || 
            !medecinData.telephone || !medecinData.email || !medecinData.statut) {
            Utils.showNotification('Veuillez remplir les champs obligatoires', 'error');
            return;
        }
        
        // Validation email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(medecinData.email)) {
            Utils.showNotification('Veuillez entrer un email valide', 'error');
            return;
        }
        
        // Ajouter un ID
        medecinData.id = generateId();
        
        // Ajouter au tableau
        this.medecins.unshift(medecinData);
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Médecin ajouté avec succès', 'success');
    }
    
    updateMedecin(medecinId) {
        const medecinData = this.getFormData();
        
        // Trouver l'index du médecin
        const index = this.medecins.findIndex(m => m.id === medecinId);
        if (index === -1) return;
        
        // Mettre à jour
        this.medecins[index] = {
            ...this.medecins[index],
            ...medecinData,
            id: medecinId // Garder le même ID
        };
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Médecin modifié avec succès', 'success');
    }
    
    getFormData() {
        // Gérer la spécialité (choix standard ou "autre")
        let specialite = document.getElementById('medecinSpecialite').value;
        if (specialite === 'autre') {
            specialite = document.getElementById('medecinAutreSpecialite').value || '';
        }
        
        // Récupérer les jours de travail cochés
        const joursTravail = [];
        document.querySelectorAll('input[name="joursTravail"]:checked').forEach(checkbox => {
            joursTravail.push(checkbox.value);
        });
        
        return {
            nom: document.getElementById('medecinNom').value,
            prenom: document.getElementById('medecinPrenom').value,
            specialite: specialite,
            serviceId: document.getElementById('medecinService').value ? 
                       parseInt(document.getElementById('medecinService').value) : null,
            statut: document.getElementById('medecinStatut').value,
            telephone: document.getElementById('medecinTelephone').value,
            email: document.getElementById('medecinEmail').value,
            numeroRPPS: document.getElementById('medecinNumeroRPPS').value,
            disponibilite: document.getElementById('medecinDisponibilite').value,
            joursTravail: joursTravail,
            notes: document.getElementById('medecinNotes').value
        };
    }
    
    confirmDelete(medecinId) {
        const medecin = this.medecins.find(m => m.id === medecinId);
        if (!medecin) return;
        
        // Vérifier si le médecin a des patients
        const patientsCount = hospitalData.patients.filter(p => p.medecinTraitantId === medecinId).length;
        
        let message = `Êtes-vous sûr de vouloir supprimer le Dr. ${medecin.nom} ${medecin.prenom} ?`;
        if (patientsCount > 0) {
            message += `\\nAttention : Ce médecin suit ${patientsCount} patient${patientsCount > 1 ? 's' : ''}.`;
        }
        
        Utils.confirmDialog(message, () => {
            this.deleteMedecin(medecinId);
        });
    }
    
    deleteMedecin(medecinId) {
        // Vérifier si le médecin a des patients
        const patientsCount = hospitalData.patients.filter(p => p.medecinTraitantId === medecinId).length;
        
        if (patientsCount > 0) {
            // Demander confirmation supplémentaire
            Utils.confirmDialog(
                `Ce médecin suit ${patientsCount} patient${patientsCount > 1 ? 's' : ''}. ` +
                `Voulez-vous vraiment le supprimer ? Les patients seront sans médecin traitant.`,
                () => {
                    this.performDelete(medecinId);
                }
            );
        } else {
            this.performDelete(medecinId);
        }
    }
    
    performDelete(medecinId) {
        // Filtrer pour supprimer
        this.medecins = this.medecins.filter(m => m.id !== medecinId);
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        Utils.showNotification('Médecin supprimé avec succès', 'success');
    }
    
    showMedecinDetails(medecinId) {
        const medecin = this.medecins.find(m => m.id === medecinId);
        if (!medecin) return;
        
        const service = hospitalData.services.find(s => s.id === medecin.serviceId);
        const patients = hospitalData.patients.filter(p => p.medecinTraitantId === medecinId);
        const rendezvous = hospitalData.rendezvous.filter(r => r.medecinId === medecinId);
        
        const detailsContent = `
            <div class="medecin-details">
                <div class="detail-header">
                    <h3>Dr. ${medecin.nom} ${medecin.prenom}</h3>
                    <span class="badge badge-${this.getStatutColor(medecin.statut)}">
                        ${Utils.capitalize(medecin.statut)}
                    </span>
                </div>
                
                <div class="detail-grid">
                    <div class="detail-item">
                        <strong>Spécialité:</strong>
                        <span>${medecin.specialite}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Service:</strong>
                        <span>${service?.nom || 'Non assigné'}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Téléphone:</strong>
                        <span>${Utils.formatPhone(medecin.telephone)}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Email:</strong>
                        <span>${medecin.email}</span>
                    </div>
                    <div class="detail-item">
                        <strong>N° RPPS:</strong>
                        <span>${medecin.numeroRPPS || 'Non renseigné'}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Disponibilité:</strong>
                        <span>${medecin.disponibilite ? Utils.capitalize(medecin.disponibilite) : 'Non spécifiée'}</span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Jours de travail</h4>
                    <div class="jours-travail">
                        ${medecin.joursTravail && medecin.joursTravail.length > 0 ? 
                            medecin.joursTravail.map(jour => `
                                <span class="badge badge-info">${Utils.capitalize(jour)}</span>
                            `).join(' ') : 
                            '<p>Aucun jour spécifié</p>'}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Statistiques</h4>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-value">${patients.length}</div>
                            <div class="stat-label">Patients</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${patients.filter(p => p.statut === 'hospitalisé').length}</div>
                            <div class="stat-label">Hospitalisés</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${rendezvous.filter(r => new Date(r.dateHeure) > new Date()).length}</div>
                            <div class="stat-label">RDV à venir</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${hospitalData.prescriptions.filter(p => p.medecinId === medecinId).length}</div>
                            <div class="stat-label">Prescriptions</div>
                        </div>
                    </div>
                </div>
                
                ${medecin.notes ? `
                    <div class="detail-section">
                        <h4>Notes</h4>
                        <p>${medecin.notes}</p>
                    </div>
                ` : ''}
                
                <div class="detail-section">
                    <h4>Patients suivis</h4>
                    ${patients.length > 0 ? `
                        <ul class="patient-list">
                            ${patients.map(patient => `
                                <li>
                                    <strong>${patient.nom} ${patient.prenom}</strong> 
                                    <span class="badge badge-${patient.statut === 'hospitalisé' ? 'danger' : 
                                                               patient.statut === 'en observation' ? 'warning' : 'success'}">
                                        ${Utils.capitalize(patient.statut)}
                                    </span>
                                </li>
                            `).join('')}
                        </ul>
                    ` : '<p>Aucun patient assigné</p>'}
                </div>
            </div>
            
            <style>
                .jours-travail {
                    display: flex;
                    gap: 5px;
                    flex-wrap: wrap;
                }
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 10px;
                    margin-top: 10px;
                }
                .stat-card {
                    background: #f8f9fa;
                    padding: 10px;
                    border-radius: 5px;
                    text-align: center;
                }
                .stat-value {
                    font-size: 1.5rem;
                    font-weight: bold;
                    color: #3498db;
                }
                .stat-label {
                    font-size: 0.8rem;
                    color: #7f8c8d;
                }
                .patient-list {
                    list-style: none;
                    padding: 0;
                }
                .patient-list li {
                    padding: 8px 0;
                    border-bottom: 1px solid #eee;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .patient-list li:last-child {
                    border-bottom: none;
                }
            </style>
        `;
        
        Utils.openModal('Détails du médecin', detailsContent, () => {
            document.querySelector('.modal-close').click();
        });
        
        const submitBtn = document.querySelector('.modal-submit');
        submitBtn.textContent = 'Fermer';
    }
    
    showMedecinAgenda(medecinId) {
        const medecin = this.medecins.find(m => m.id === medecinId);
        if (!medecin) return;
        
        const rendezvous = hospitalData.rendezvous
            .filter(r => r.medecinId === medecinId)
            .sort((a, b) => new Date(a.dateHeure) - new Date(b.dateHeure));
        
        const today = new Date().toISOString().split('T')[0];
        const todayRDV = rendezvous.filter(r => r.dateHeure.split('T')[0] === today);
        
        const agendaContent = `
            <div class="medecin-agenda">
                <div class="agenda-header">
                    <h3>Agenda du Dr. ${medecin.nom} ${medecin.prenom}</h3>
                    <span class="badge badge-info">
                        ${todayRDV.length} RDV aujourd'hui
                    </span>
                </div>
                
                <div class="agenda-controls">
                    <button class="btn-secondary" id="prevDay">
                        <i class="fas fa-chevron-left"></i> Hier
                    </button>
                    <span id="currentDate">${Utils.formatDate(today)}</span>
                    <button class="btn-secondary" id="nextDay">
                        Demain <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
                
                <div class="agenda-day" id="agendaList">
                    <!-- RDV chargés dynamiquement -->
                </div>
                
                <div class="agenda-summary">
                    <h4>Statistiques de la semaine</h4>
                    <div class="week-stats">
                        <div class="week-stat">
                            <strong>Total RDV:</strong> ${rendezvous.length}
                        </div>
                        <div class="week-stat">
                            <strong>Confirmés:</strong> ${rendezvous.filter(r => r.statut === 'confirmé').length}
                        </div>
                        <div class="week-stat">
                            <strong>Annulés:</strong> ${rendezvous.filter(r => r.statut === 'annulé').length}
                        </div>
                        <div class="week-stat">
                            <strong>À venir:</strong> ${rendezvous.filter(r => new Date(r.dateHeure) > new Date()).length}
                        </div>
                    </div>
                </div>
            </div>
            
            <style>
                .agenda-controls {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin: 20px 0;
                    padding: 10px;
                    background: #f8f9fa;
                    border-radius: 5px;
                }
                #currentDate {
                    font-weight: bold;
                    font-size: 1.1rem;
                }
                .agenda-day {
                    max-height: 300px;
                    overflow-y: auto;
                }
                .rdv-item {
                    padding: 12px;
                    margin-bottom: 8px;
                    background: white;
                    border-left: 4px solid #3498db;
                    border-radius: 5px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .rdv-item.past {
                    opacity: 0.7;
                    border-left-color: #95a5a6;
                }
                .rdv-item.cancelled {
                    border-left-color: #e74c3c;
                    background: #ffeaea;
                }
                .rdv-info {
                    flex: 1;
                }
                .rdv-time {
                    font-weight: bold;
                    color: #2c3e50;
                }
                .rdv-patient {
                    font-size: 0.9rem;
                    color: #7f8c8d;
                }
                .rdv-status {
                    margin-left: 10px;
                }
                .week-stats {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 10px;
                    margin-top: 10px;
                }
                .week-stat {
                    background: #f8f9fa;
                    padding: 10px;
                    border-radius: 5px;
                    text-align: center;
                }
            </style>
        `;
        
        Utils.openModal(`Agenda - Dr. ${medecin.nom}`, agendaContent, () => {
            document.querySelector('.modal-close').click();
        });
        
        // Remplir les RDV du jour
        this.fillAgendaList(today, rendezvous);
        
        // Gérer la navigation entre les jours
        this.setupAgendaNavigation(medecinId, rendezvous);
        
        const submitBtn = document.querySelector('.modal-submit');
        submitBtn.textContent = 'Fermer';
    }
    
    fillAgendaList(date, rendezvous) {
        const agendaList = document.getElementById('agendaList');
        if (!agendaList) return;
        
        const dayRDV = rendezvous.filter(r => r.dateHeure.split('T')[0] === date);
        
        if (dayRDV.length === 0) {
            agendaList.innerHTML = '<p class="no-rdv">Aucun rendez-vous ce jour</p>';
            return;
        }
        
        agendaList.innerHTML = dayRDV.map(rdv => {
            const patient = hospitalData.patients.find(p => p.id === rdv.patientId);
            const rdvDate = new Date(rdv.dateHeure);
            const now = new Date();
            const isPast = rdvDate < now;
            const isCancelled = rdv.statut === 'annulé';
            
            return `
                <div class="rdv-item ${isPast ? 'past' : ''} ${isCancelled ? 'cancelled' : ''}">
                    <div class="rdv-info">
                        <div class="rdv-time">
                            ${rdvDate.toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}
                            - ${rdv.duree} min
                        </div>
                        <div class="rdv-patient">
                            ${patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu'}
                            <small>(${rdv.type})</small>
                        </div>
                        <div class="rdv-motif">${rdv.motif}</div>
                    </div>
                    <div class="rdv-status">
                        <span class="badge ${rdv.statut === 'confirmé' ? 'badge-success' : 
                                            rdv.statut === 'annulé' ? 'badge-danger' : 'badge-warning'}">
                            ${Utils.capitalize(rdv.statut)}
                        </span>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    setupAgendaNavigation(medecinId, rendezvous) {
        let currentDate = new Date();
        
        const updateAgenda = () => {
            document.getElementById('currentDate').textContent = Utils.formatDate(currentDate.toISOString().split('T')[0]);
            this.fillAgendaList(currentDate.toISOString().split('T')[0], rendezvous);
        };
        
        document.getElementById('prevDay')?.addEventListener('click', () => {
            currentDate.setDate(currentDate.getDate() - 1);
            updateAgenda();
        });
        
        document.getElementById('nextDay')?.addEventListener('click', () => {
            currentDate.setDate(currentDate.getDate() + 1);
            updateAgenda();
        });
        
        updateAgenda();
    }
    
    async loadDashboardView() {
        this.currentView = 'dashboard';
        const contentElement = document.getElementById('medecinsContent');
        
        contentElement.innerHTML = `
            <div class="dashboard-medecins">
                <h2 class="dashboard-title">Dashboard Médecins</h2>
                
                <!-- Cartes KPI -->
                <div class="kpi-container" id="medecinsKPIContainer">
                    <!-- Les cartes seront générées par JavaScript -->
                </div>
                
                <!-- Graphiques -->
                <div class="charts-container">
                    <div class="chart-card">
                        <h3>Charge de travail hebdomadaire</h3>
                        <div class="chart-wrapper">
                            <canvas id="medecinsLineChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Répartition par spécialité</h3>
                        <div class="chart-wrapper">
                            <canvas id="medecinsPieChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Médecins par statut</h3>
                        <div class="chart-wrapper">
                            <canvas id="medecinsDonutChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Patients par médecin (Top 10)</h3>
                        <div class="chart-wrapper">
                            <canvas id="medecinsBarChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Distribution des RDV</h3>
                        <div class="chart-wrapper">
                            <canvas id="medecinsBoxChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Charger les KPI et graphiques
        await this.loadMedecinsKPIs();
        this.createCharts();
    }
    
    async loadMedecinsKPIs() {
        const kpiContainer = document.getElementById('medecinsKPIContainer');
        if (!kpiContainer) return;
        
        // Calculer les KPI
        const totalMedecins = this.medecins.length;
        const activeMedecins = this.medecins.filter(m => m.statut === 'actif').length;
        const onLeaveMedecins = this.medecins.filter(m => m.statut === 'en congé').length;
        
        // Calculer la charge moyenne
        let totalPatients = 0;
        this.medecins.forEach(medecin => {
            totalPatients += hospitalData.patients.filter(p => p.medecinTraitantId === medecin.id).length;
        });
        const avgPatientsPerMedecin = totalMedecins > 0 ? (totalPatients / totalMedecins).toFixed(1) : 0;
        
        kpiContainer.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #3498db;">
                    <i class="fas fa-user-md"></i>
                </div>
                <div class="kpi-content">
                    <h3>Médecins Totaux</h3>
                    <div class="kpi-value">${totalMedecins}</div>
                    <div class="kpi-change">${activeMedecins} actifs</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #27ae60;">
                    <i class="fas fa-stethoscope"></i>
                </div>
                <div class="kpi-content">
                    <h3>Médecins Actifs</h3>
                    <div class="kpi-value">${activeMedecins}</div>
                    <div class="kpi-change">${onLeaveMedecins} en congé</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #9b59b6;">
                    <i class="fas fa-user-friends"></i>
                </div>
                <div class="kpi-content">
                    <h3>Patients/Médecin</h3>
                    <div class="kpi-value">${avgPatientsPerMedecin}</div>
                    <div class="kpi-change">moyenne</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #e74c3c;">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="kpi-content">
                    <h3>Disponibilité</h3>
                    <div class="kpi-value">78%</div>
                    <div class="kpi-change">taux de couverture</div>
                </div>
            </div>
        `;
    }
    
    createCharts() {
        // Graphique 1: Line Chart - Charge de travail
        const lineCtx = document.getElementById('medecinsLineChart')?.getContext('2d');
        if (lineCtx) {
            // Calculer les RDV par jour de la semaine
            const rdvParJour = [0, 0, 0, 0, 0, 0, 0]; // 7 jours
            hospitalData.rendezvous.forEach(rdv => {
                const date = new Date(rdv.dateHeure);
                const jour = date.getDay(); // 0=dimanche, 1=lundi...
                if (jour >= 1 && jour <= 5) { // Lundi à vendredi
                    rdvParJour[jour - 1]++;
                }
            });
            
            new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
                    datasets: [{
                        label: 'Nombre de RDV',
                        data: rdvParJour,
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        fill: true,
                        tension: 0.4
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
                                text: 'Nombre de RDV'
                            }
                        }
                    }
                }
            });
        }
        
        // Graphique 2: Pie Chart - Répartition par spécialité
        const pieCtx = document.getElementById('medecinsPieChart')?.getContext('2d');
        if (pieCtx) {
            // Compter les médecins par spécialité
            const specialites = {};
            this.medecins.forEach(medecin => {
                specialites[medecin.specialite] = (specialites[medecin.specialite] || 0) + 1;
            });
            
            const colors = ['#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c', '#34495e'];
            
            new Chart(pieCtx, {
                type: 'pie',
                data: {
                    labels: Object.keys(specialites),
                    datasets: [{
                        data: Object.values(specialites),
                        backgroundColor: colors.slice(0, Object.keys(specialites).length),
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right'
                        }
                    }
                }
            });
        }
        
        // Graphique 3: Donut Chart - Médecins par statut
        const donutCtx = document.getElementById('medecinsDonutChart')?.getContext('2d');
        if (donutCtx) {
            const statuts = {
                'actif': this.medecins.filter(m => m.statut === 'actif').length,
                'en congé': this.medecins.filter(m => m.statut === 'en congé').length,
                'retraité': this.medecins.filter(m => m.statut === 'retraité').length
            };
            
            new Chart(donutCtx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(statuts).map(s => Utils.capitalize(s)),
                    datasets: [{
                        data: Object.values(statuts),
                        backgroundColor: ['#27ae60', '#f39c12', '#3498db'],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '60%',
                    plugins: {
                        legend: {
                            position: 'right'
                        }
                    }
                }
            });
        }
        
        // Graphique 4: Bar Chart - Top 10 médecins par nombre de patients
        const barCtx = document.getElementById('medecinsBarChart')?.getContext('2d');
        if (barCtx) {
            // Calculer le nombre de patients par médecin
            const medecinsAvecPatients = this.medecins.map(medecin => {
                const patientsCount = hospitalData.patients.filter(p => p.medecinTraitantId === medecin.id).length;
                return {
                    nom: `Dr. ${medecin.nom.charAt(0)}. ${medecin.prenom}`,
                    patients: patientsCount
                };
            }).sort((a, b) => b.patients - a.patients).slice(0, 10); // Top 10
            
            new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: medecinsAvecPatients.map(m => m.nom),
                    datasets: [{
                        label: 'Nombre de patients',
                        data: medecinsAvecPatients.map(m => m.patients),
                        backgroundColor: 'rgba(52, 152, 219, 0.7)',
                        borderColor: '#3498db',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: 'y', // Barres horizontales
                    scales: {
                        x: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Nombre de patients'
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
    window.medecinCRUD = new MedecinCRUD();
});
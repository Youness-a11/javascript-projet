class PatientCRUD {
    constructor() {
        this.patients = [];
        this.currentView = 'crud'; // 'crud' ou 'dashboard'
        this.init();
    }
    
    async init() {
        // Charger les données patients
        await this.loadPatients();
        
        // Écouter le bouton d'ajout
        document.getElementById('addPatientBtn')?.addEventListener('click', () => {
            this.showAddForm();
        });
    }
    
    async loadPatients() {
        // Pour commencer, utiliser les données locales
        this.patients = hospitalData.patients;
        
        // Plus tard, on remplacera par :
        // this.patients = await api.getPatients();
    }
    
    async loadCRUDView() {
        this.currentView = 'crud';
        const contentElement = document.getElementById('patientsContent');
        
        contentElement.innerHTML = `
            <div class="search-container">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="patientSearch" placeholder="Rechercher un patient...">
                </div>
                <div class="filters">
                    <select id="filterService" class="filter-select">
                        <option value="">Tous les services</option>
                        <option value="1">Cardiologie</option>
                        <option value="2">Urgences</option>
                        <option value="3">Chirurgie</option>
                        <option value="4">Pédiatrie</option>
                        <option value="5">Maternité</option>
                    </select>
                    <select id="filterStatus" class="filter-select">
                        <option value="">Tous les statuts</option>
                        <option value="hospitalisé">Hospitalisé</option>
                        <option value="en observation">En observation</option>
                        <option value="sorti">Sorti</option>
                    </select>
                </div>
            </div>
            
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nom complet</th>
                            <th>Téléphone</th>
                            <th>Service</th>
                            <th>Statut</th>
                            <th>Date admission</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="patientsTableBody">
                        <!-- Rempli dynamiquement -->
                    </tbody>
                </table>
            </div>
            
            <div class="table-info">
                <span id="patientCount">0 patients</span>
            </div>
        `;
        
        // Remplir le tableau
        this.renderTable();
        
        // Configurer la recherche
        this.setupSearch();
    }
    
    renderTable() {
        const tableBody = document.getElementById('patientsTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        this.patients.forEach(patient => {
            const service = hospitalData.services.find(s => s.id === patient.serviceId);
            const medecin = hospitalData.medecins.find(m => m.id === patient.medecinTraitantId);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${patient.id}</td>
                <td>
                    <strong>${patient.nom} ${patient.prenom}</strong><br>
                    <small>${patient.dateNaissance ? Utils.formatDate(patient.dateNaissance) : ''}</small>
                </td>
                <td>${Utils.formatPhone(patient.telephone)}</td>
                <td>${service?.nom || 'Non assigné'}</td>
                <td>
                    <span class="badge badge-${this.getStatusColor(patient.statut)}">
                        ${Utils.capitalize(patient.statut)}
                    </span>
                </td>
                <td>${Utils.formatDate(patient.dateAdmission)}</td>
                <td class="actions-cell">
                    <button class="btn-icon btn-edit" data-id="${patient.id}" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${patient.id}" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${patient.id}" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Mettre à jour le compteur
        document.getElementById('patientCount').textContent = 
            `${this.patients.length} patient${this.patients.length > 1 ? 's' : ''}`;
        
        // Ajouter les événements
        this.setupTableEvents();
    }
    
    getStatusColor(status) {
        switch(status) {
            case 'hospitalisé': return 'danger';
            case 'en observation': return 'warning';
            case 'sorti': return 'success';
            default: return 'info';
        }
    }
    
    setupTableEvents() {
        // Boutons d'édition
        document.querySelectorAll('.btn-edit').forEach(button => {
            button.addEventListener('click', (e) => {
                const patientId = parseInt(e.currentTarget.dataset.id);
                this.showEditForm(patientId);
            });
        });
        
        // Boutons de suppression
        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const patientId = parseInt(e.currentTarget.dataset.id);
                this.confirmDelete(patientId);
            });
        });
        
        // Boutons de vue
        document.querySelectorAll('.btn-view').forEach(button => {
            button.addEventListener('click', (e) => {
                const patientId = parseInt(e.currentTarget.dataset.id);
                this.showPatientDetails(patientId);
            });
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('patientSearch');
        const filterService = document.getElementById('filterService');
        const filterStatus = document.getElementById('filterStatus');
        
        const filterPatients = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const serviceFilter = filterService.value;
            const statusFilter = filterStatus.value;
            
            const filtered = this.patients.filter(patient => {
                const matchesSearch = !searchTerm || 
                    patient.nom.toLowerCase().includes(searchTerm) ||
                    patient.prenom.toLowerCase().includes(searchTerm) ||
                    patient.telephone.includes(searchTerm);
                
                const matchesService = !serviceFilter || 
                    patient.serviceId === parseInt(serviceFilter);
                
                const matchesStatus = !statusFilter || 
                    patient.statut === statusFilter;
                
                return matchesSearch && matchesService && matchesStatus;
            });
            
            this.renderFilteredTable(filtered);
        };
        
        searchInput?.addEventListener('input', filterPatients);
        filterService?.addEventListener('change', filterPatients);
        filterStatus?.addEventListener('change', filterPatients);
    }
    
    renderFilteredTable(filteredPatients) {
        const tableBody = document.getElementById('patientsTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        filteredPatients.forEach(patient => {
            const service = hospitalData.services.find(s => s.id === patient.serviceId);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${patient.id}</td>
                <td>
                    <strong>${patient.nom} ${patient.prenom}</strong><br>
                    <small>${patient.dateNaissance ? Utils.formatDate(patient.dateNaissance) : ''}</small>
                </td>
                <td>${Utils.formatPhone(patient.telephone)}</td>
                <td>${service?.nom || 'Non assigné'}</td>
                <td>
                    <span class="badge badge-${this.getStatusColor(patient.statut)}">
                        ${Utils.capitalize(patient.statut)}
                    </span>
                </td>
                <td>${Utils.formatDate(patient.dateAdmission)}</td>
                <td class="actions-cell">
                    <button class="btn-icon btn-edit" data-id="${patient.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${patient.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${patient.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Réattacher les événements
        this.setupTableEvents();
        
        // Mettre à jour le compteur
        document.getElementById('patientCount').textContent = 
            `${filteredPatients.length} patient${filteredPatients.length > 1 ? 's' : ''} trouvé${filteredPatients.length > 1 ? 's' : ''}`;
    }
    
    showAddForm() {
        const formContent = this.getPatientForm();
        
        Utils.openModal('Ajouter un nouveau patient', formContent, () => {
            this.savePatient();
        });
    }
    
    showEditForm(patientId) {
        const patient = this.patients.find(p => p.id === patientId);
        if (!patient) return;
        
        const formContent = this.getPatientForm(patient);
        
        Utils.openModal('Modifier le patient', formContent, () => {
            this.updatePatient(patientId);
        });
    }
    
    getPatientForm(patient = null) {
        const isEdit = !!patient;
        
        return `
            <form id="patientForm">
                <div class="form-row">
                    <div class="form-group">
                        <label for="patientNom">Nom *</label>
                        <input type="text" id="patientNom" class="form-control" 
                               value="${patient?.nom || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="patientPrenom">Prénom *</label>
                        <input type="text" id="patientPrenom" class="form-control" 
                               value="${patient?.prenom || ''}" required>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="patientDateNaissance">Date de naissance</label>
                        <input type="date" id="patientDateNaissance" class="form-control" 
                               value="${patient?.dateNaissance || ''}">
                    </div>
                    <div class="form-group">
                        <label for="patientSexe">Sexe</label>
                        <select id="patientSexe" class="form-control">
                            <option value="">Sélectionner</option>
                            <option value="M" ${patient?.sexe === 'M' ? 'selected' : ''}>Masculin</option>
                            <option value="F" ${patient?.sexe === 'F' ? 'selected' : ''}>Féminin</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="patientTelephone">Téléphone *</label>
                        <input type="tel" id="patientTelephone" class="form-control" 
                               value="${patient?.telephone || ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="patientEmail">Email</label>
                        <input type="email" id="patientEmail" class="form-control" 
                               value="${patient?.email || ''}">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="patientAdresse">Adresse</label>
                    <textarea id="patientAdresse" class="form-control" rows="2">${patient?.adresse || ''}</textarea>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="patientService">Service</label>
                        <select id="patientService" class="form-control">
                            <option value="">Sélectionner un service</option>
                            ${hospitalData.services.map(service => `
                                <option value="${service.id}" 
                                    ${patient?.serviceId === service.id ? 'selected' : ''}>
                                    ${service.nom}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="patientStatut">Statut</label>
                        <select id="patientStatut" class="form-control">
                            <option value="hospitalisé" ${patient?.statut === 'hospitalisé' ? 'selected' : ''}>
                                Hospitalisé
                            </option>
                            <option value="en observation" ${patient?.statut === 'en observation' ? 'selected' : ''}>
                                En observation
                            </option>
                            <option value="sorti" ${patient?.statut === 'sorti' ? 'selected' : ''}>
                                Sorti
                            </option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="patientNumSecu">N° Sécurité Sociale</label>
                        <input type="text" id="patientNumSecu" class="form-control" 
                               value="${patient?.numSecuriteSociale || ''}">
                    </div>
                    <div class="form-group">
                        <label for="patientGroupeSanguin">Groupe sanguin</label>
                        <select id="patientGroupeSanguin" class="form-control">
                            <option value="">Inconnu</option>
                            <option value="A+" ${patient?.groupeSanguin === 'A+' ? 'selected' : ''}>A+</option>
                            <option value="A-" ${patient?.groupeSanguin === 'A-' ? 'selected' : ''}>A-</option>
                            <option value="B+" ${patient?.groupeSanguin === 'B+' ? 'selected' : ''}>B+</option>
                            <option value="B-" ${patient?.groupeSanguin === 'B-' ? 'selected' : ''}>B-</option>
                            <option value="AB+" ${patient?.groupeSanguin === 'AB+' ? 'selected' : ''}>AB+</option>
                            <option value="AB-" ${patient?.groupeSanguin === 'AB-' ? 'selected' : ''}>AB-</option>
                            <option value="O+" ${patient?.groupeSanguin === 'O+' ? 'selected' : ''}>O+</option>
                            <option value="O-" ${patient?.groupeSanguin === 'O-' ? 'selected' : ''}>O-</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="patientAllergies">Allergies</label>
                    <input type="text" id="patientAllergies" class="form-control" 
                           value="${patient?.allergies?.join(', ') || ''}" 
                           placeholder="Séparées par des virgules">
                </div>
                
                <div class="form-group">
                    <label for="patientAntecedents">Antécédents médicaux</label>
                    <textarea id="patientAntecedents" class="form-control" rows="3"
                              placeholder="Listez les antécédents...">${patient?.antecedents?.join(', ') || ''}</textarea>
                </div>
                
                <input type="hidden" id="patientId" value="${patient?.id || ''}">
            </form>
        `;
    }
    
    savePatient() {
        const patientData = this.getFormData();
        
        // Validation simple
        if (!patientData.nom || !patientData.prenom || !patientData.telephone) {
            Utils.showNotification('Veuillez remplir les champs obligatoires', 'error');
            return;
        }
        
        // Ajouter un ID
        patientData.id = generateId();
        patientData.dateAdmission = new Date().toISOString().split('T')[0];
        
        // Ajouter au tableau
        this.patients.unshift(patientData);
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Patient ajouté avec succès', 'success');
    }
    
    updatePatient(patientId) {
        const patientData = this.getFormData();
        
        // Trouver l'index du patient
        const index = this.patients.findIndex(p => p.id === patientId);
        if (index === -1) return;
        
        // Mettre à jour
        this.patients[index] = {
            ...this.patients[index],
            ...patientData,
            id: patientId // Garder le même ID
        };
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Patient modifié avec succès', 'success');
    }
    
    getFormData() {
        return {
            nom: document.getElementById('patientNom').value,
            prenom: document.getElementById('patientPrenom').value,
            dateNaissance: document.getElementById('patientDateNaissance').value,
            sexe: document.getElementById('patientSexe').value,
            telephone: document.getElementById('patientTelephone').value,
            email: document.getElementById('patientEmail').value,
            adresse: document.getElementById('patientAdresse').value,
            serviceId: document.getElementById('patientService').value ? 
                       parseInt(document.getElementById('patientService').value) : null,
            statut: document.getElementById('patientStatut').value,
            numSecuriteSociale: document.getElementById('patientNumSecu').value,
            groupeSanguin: document.getElementById('patientGroupeSanguin').value,
            allergies: document.getElementById('patientAllergies').value
                .split(',')
                .map(a => a.trim())
                .filter(a => a.length > 0),
            antecedents: document.getElementById('patientAntecedents').value
                .split(',')
                .map(a => a.trim())
                .filter(a => a.length > 0)
        };
    }
    
    confirmDelete(patientId) {
        const patient = this.patients.find(p => p.id === patientId);
        if (!patient) return;
        
        Utils.confirmDialog(
            `Êtes-vous sûr de vouloir supprimer le patient ${patient.nom} ${patient.prenom} ?`,
            () => {
                this.deletePatient(patientId);
            }
        );
    }
    
    deletePatient(patientId) {
        // Filtrer pour supprimer
        this.patients = this.patients.filter(p => p.id !== patientId);
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        Utils.showNotification('Patient supprimé avec succès', 'success');
    }
    
    showPatientDetails(patientId) {
        const patient = this.patients.find(p => p.id === patientId);
        if (!patient) return;
        
        const service = hospitalData.services.find(s => s.id === patient.serviceId);
        const medecin = hospitalData.medecins.find(m => m.id === patient.medecinTraitantId);
        
        const detailsContent = `
            <div class="patient-details">
                <div class="detail-header">
                    <h3>${patient.nom} ${patient.prenom}</h3>
                    <span class="badge badge-${this.getStatusColor(patient.statut)}">
                        ${Utils.capitalize(patient.statut)}
                    </span>
                </div>
                
                <div class="detail-grid">
                    <div class="detail-item">
                        <strong>Date de naissance:</strong>
                        <span>${Utils.formatDate(patient.dateNaissance)}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Sexe:</strong>
                        <span>${patient.sexe === 'M' ? 'Masculin' : 'Féminin'}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Téléphone:</strong>
                        <span>${Utils.formatPhone(patient.telephone)}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Email:</strong>
                        <span>${patient.email || 'Non renseigné'}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Service:</strong>
                        <span>${service?.nom || 'Non assigné'}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Date d'admission:</strong>
                        <span>${Utils.formatDate(patient.dateAdmission)}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Groupe sanguin:</strong>
                        <span>${patient.groupeSanguin || 'Inconnu'}</span>
                    </div>
                    <div class="detail-item">
                        <strong>N° Sécurité Sociale:</strong>
                        <span>${patient.numSecuriteSociale || 'Non renseigné'}</span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Allergies</h4>
                    <p>${patient.allergies?.length ? patient.allergies.join(', ') : 'Aucune allergie connue'}</p>
                </div>
                
                <div class="detail-section">
                    <h4>Antécédents médicaux</h4>
                    <p>${patient.antecedents?.length ? patient.antecedents.join(', ') : 'Aucun antécédent'}</p>
                </div>
                
                <div class="detail-section">
                    <h4>Adresse</h4>
                    <p>${patient.adresse || 'Non renseignée'}</p>
                </div>
            </div>
        `;
        
        Utils.openModal('Détails du patient', detailsContent, () => {
            // Bouton OK pour fermer
            document.querySelector('.modal-close').click();
        });
        
        // Changer le texte du bouton submit
        const submitBtn = document.querySelector('.modal-submit');
        submitBtn.textContent = 'Fermer';
    }
    
    async loadDashboardView() {
        this.currentView = 'dashboard';
        const contentElement = document.getElementById('patientsContent');
        
        contentElement.innerHTML = `
            <div class="dashboard-patients">
                <h2 class="dashboard-title">Dashboard Patients</h2>
                
                <!-- Cartes KPI -->
                <div class="kpi-container" id="patientsKPIContainer">
                    <!-- Les cartes seront générées par JavaScript -->
                </div>
                
                <!-- Graphiques -->
                <div class="charts-container">
                    <div class="chart-card">
                        <h3>Évolution des admissions</h3>
                        <div class="chart-wrapper">
                            <canvas id="patientsLineChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Répartition par service</h3>
                        <div class="chart-wrapper">
                            <canvas id="patientsPieChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Statut des patients</h3>
                        <div class="chart-wrapper">
                            <canvas id="patientsDonutChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Patients par médecin</h3>
                        <div class="chart-wrapper">
                            <canvas id="patientsBarChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Distribution des âges</h3>
                        <div class="chart-wrapper">
                            <canvas id="patientsBoxChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Charger les KPI et graphiques
        await this.loadPatientsKPIs();
        this.createCharts();
    }
    
    async loadPatientsKPIs() {
        const kpiContainer = document.getElementById('patientsKPIContainer');
        if (!kpiContainer) return;
        
        // Calculer les KPI
        const totalPatients = this.patients.length;
        const hospitalized = this.patients.filter(p => p.statut === 'hospitalisé').length;
        const todayAdmissions = this.patients.filter(p => 
            p.dateAdmission === new Date().toISOString().split('T')[0]
        ).length;
        const discharged = this.patients.filter(p => p.statut === 'sorti').length;
        
        kpiContainer.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #3498db;">
                    <i class="fas fa-user-injured"></i>
                </div>
                <div class="kpi-content">
                    <h3>Patients Totaux</h3>
                    <div class="kpi-value">${totalPatients}</div>
                    <div class="kpi-change">+2 cette semaine</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #e74c3c;">
                    <i class="fas fa-bed"></i>
                </div>
                <div class="kpi-content">
                    <h3>Hospitalisés</h3>
                    <div class="kpi-value">${hospitalized}</div>
                    <div class="kpi-change">12 en soins intensifs</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #27ae60;">
                    <i class="fas fa-ambulance"></i>
                </div>
                <div class="kpi-content">
                    <h3>Admissions Aujourd'hui</h3>
                    <div class="kpi-value">${todayAdmissions}</div>
                    <div class="kpi-change">3 en attente</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #9b59b6;">
                    <i class="fas fa-sign-out-alt"></i>
                </div>
                <div class="kpi-content">
                    <h3>Sorties</h3>
                    <div class="kpi-value">${discharged}</div>
                    <div class="kpi-change">Taux: 85%</div>
                </div>
            </div>
        `;
    }
    
    createCharts() {
        // Ces graphiques seront implémentés plus tard
        // Pour l'instant, on met des placeholders
        
        console.log('Graphiques patients à implémenter');
        
        // Exemple simple pour le Line Chart
        const lineCtx = document.getElementById('patientsLineChart')?.getContext('2d');
        if (lineCtx) {
            new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
                    datasets: [{
                        label: 'Admissions',
                        data: [12, 15, 10, 18, 14, 8, 6],
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }
    }
}

// Initialiser quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    window.patientCRUD = new PatientCRUD();
});
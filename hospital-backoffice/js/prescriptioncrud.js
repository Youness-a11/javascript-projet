class PrescriptionCRUD {
    constructor() {
        this.prescriptions = [];
        this.currentView = 'crud';
        this.init();
    }
    
    async init() {
        // Charger les données prescriptions
        await this.loadPrescriptions();
        
        // Écouter le bouton d'ajout
        document.getElementById('addPrescriptionBtn')?.addEventListener('click', () => {
            this.showAddForm();
        });
    }
    
    async loadPrescriptions() {
        // Pour commencer, utiliser les données locales
        this.prescriptions = hospitalData.prescriptions || [];
        
        // Générer des données de test si nécessaire
        if (this.prescriptions.length < 5) {
            this.generateSamplePrescriptions();
        }
    }
    
    generateSamplePrescriptions() {
        const samplePrescriptions = [
            {
                id: 2,
                patientId: 2,
                medecinId: 2,
                date: "2024-02-10",
                medicaments: [
                    {
                        nom: "Paracétamol",
                        dosage: "1g",
                        frequence: "3 fois par jour",
                        duree: "5 jours",
                        quantite: 15
                    }
                ],
                instructions: "Prendre après les repas",
                renouvelable: true,
                statut: "actif",
                notes: "Surveiller les effets secondaires"
            },
            {
                id: 3,
                patientId: 1,
                medecinId: 1,
                date: "2024-02-12",
                medicaments: [
                    {
                        nom: "Amiodarone",
                        dosage: "200mg",
                        frequence: "1 fois par jour",
                        duree: "30 jours",
                        quantite: 30
                    },
                    {
                        nom: "Atorvastatine",
                        dosage: "20mg",
                        frequence: "1 fois par jour",
                        duree: "30 jours",
                        quantite: 30
                    }
                ],
                instructions: "Prendre le soir",
                renouvelable: false,
                statut: "terminé",
                notes: "Contrôle sanguin dans 1 mois"
            },
            {
                id: 4,
                patientId: 1,
                medecinId: 3,
                date: "2024-02-14",
                medicaments: [
                    {
                        nom: "Amoxicilline",
                        dosage: "500mg",
                        frequence: "2 fois par jour",
                        duree: "7 jours",
                        quantite: 14
                    }
                ],
                instructions: "Compléter le traitement même si amélioration",
                renouvelable: false,
                statut: "actif",
                notes: "Allergie connue à la pénicilline ?"
            }
        ];
        
        this.prescriptions.push(...samplePrescriptions);
    }
    
    async loadCRUDView() {
        this.currentView = 'crud';
        const contentElement = document.getElementById('prescriptionsContent');
        
        contentElement.innerHTML = `
            <div class="search-container">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" id="prescriptionSearch" placeholder="Rechercher une prescription...">
                </div>
                <div class="filters">
                    <select id="filterStatut" class="filter-select">
                        <option value="">Tous les statuts</option>
                        <option value="actif">Actif</option>
                        <option value="terminé">Terminé</option>
                        <option value="annulé">Annulé</option>
                        <option value="suspendu">Suspendu</option>
                    </select>
                    <select id="filterRenouvelable" class="filter-select">
                        <option value="">Toutes</option>
                        <option value="true">Renouvelable</option>
                        <option value="false">Non renouvelable</option>
                    </select>
                    <input type="date" id="filterDate" class="filter-select" placeholder="Date de prescription">
                </div>
            </div>
            
            <div class="data-table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Patient</th>
                            <th>Médecin</th>
                            <th>Médicaments</th>
                            <th>Instructions</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="prescriptionsTableBody">
                        <!-- Rempli dynamiquement -->
                    </tbody>
                </table>
            </div>
            
            <div class="table-info">
                <span id="prescriptionCount">0 prescriptions</span>
                <span class="prescription-stats">
                    <span class="stat-active">0 actives</span> | 
                    <span class="stat-expired">0 terminées</span> | 
                    <span class="stat-renewable">0 renouvelables</span>
                </span>
            </div>
        `;
        
        // Remplir le tableau
        this.renderTable();
        
        // Configurer la recherche
        this.setupSearch();
    }
    
    renderTable() {
        const tableBody = document.getElementById('prescriptionsTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        // Trier par date (plus récent en premier)
        const sortedPrescriptions = [...this.prescriptions].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );
        
        sortedPrescriptions.forEach(prescription => {
            const patient = hospitalData.patients.find(p => p.id === prescription.patientId);
            const medecin = hospitalData.medecins.find(m => m.id === prescription.medecinId);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <strong>${Utils.formatDate(prescription.date)}</strong>
                    ${prescription.renouvelable ? '<br><small class="text-info">Renouvelable</small>' : ''}
                </td>
                <td>
                    ${patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu'}
                    ${patient ? `<br><small>${patient.numSecuriteSociale || 'N/A'}</small>` : ''}
                </td>
                <td>
                    ${medecin ? `Dr. ${medecin.nom} ${medecin.prenom}` : 'Médecin inconnu'}
                    ${medecin ? `<br><small>${medecin.specialite}</small>` : ''}
                </td>
                <td>
                    <div class="medicaments-list">
                        ${prescription.medicaments.map(med => `
                            <div class="medicament-item">
                                <strong>${med.nom}</strong>
                                <small>${med.dosage} - ${med.frequence}</small>
                            </div>
                        `).join('')}
                    </div>
                </td>
                <td>
                    <div class="instructions">
                        ${prescription.instructions.substring(0, 50)}${prescription.instructions.length > 50 ? '...' : ''}
                    </div>
                </td>
                <td>
                    <span class="badge badge-${this.getStatusColor(prescription.statut)}">
                        ${Utils.capitalize(prescription.statut)}
                    </span>
                </td>
                <td class="actions-cell">
                    <button class="btn-icon btn-edit" data-id="${prescription.id}" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${prescription.id}" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${prescription.id}" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${prescription.statut === 'actif' && prescription.renouvelable ? `
                        <button class="btn-icon btn-renew" data-id="${prescription.id}" title="Renouveler">
                            <i class="fas fa-redo"></i>
                        </button>
                    ` : ''}
                    ${prescription.statut === 'actif' ? `
                        <button class="btn-icon btn-complete" data-id="${prescription.id}" title="Marquer comme terminé">
                            <i class="fas fa-check-circle"></i>
                        </button>
                    ` : ''}
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Mettre à jour le compteur
        this.updatePrescriptionStats();
        
        // Ajouter les événements
        this.setupTableEvents();
    }
    
    getStatusColor(status) {
        switch(status) {
            case 'actif': return 'success';
            case 'terminé': return 'info';
            case 'annulé': return 'danger';
            case 'suspendu': return 'warning';
            default: return 'secondary';
        }
    }
    
    updatePrescriptionStats() {
        const total = this.prescriptions.length;
        const active = this.prescriptions.filter(p => p.statut === 'actif').length;
        const expired = this.prescriptions.filter(p => p.statut === 'terminé').length;
        const renewable = this.prescriptions.filter(p => p.renouvelable).length;
        
        document.getElementById('prescriptionCount').textContent = `${total} prescriptions`;
        
        const statsElement = document.querySelector('.prescription-stats');
        if (statsElement) {
            statsElement.innerHTML = `
                <span class="stat-active">${active} actives</span> | 
                <span class="stat-expired">${expired} terminées</span> | 
                <span class="stat-renewable">${renewable} renouvelables</span>
            `;
        }
    }
    
    setupTableEvents() {
        // Boutons d'édition
        document.querySelectorAll('.btn-edit').forEach(button => {
            button.addEventListener('click', (e) => {
                const prescriptionId = parseInt(e.currentTarget.dataset.id);
                this.showEditForm(prescriptionId);
            });
        });
        
        // Boutons de suppression
        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const prescriptionId = parseInt(e.currentTarget.dataset.id);
                this.confirmDelete(prescriptionId);
            });
        });
        
        // Boutons de vue
        document.querySelectorAll('.btn-view').forEach(button => {
            button.addEventListener('click', (e) => {
                const prescriptionId = parseInt(e.currentTarget.dataset.id);
                this.showPrescriptionDetails(prescriptionId);
            });
        });
        
        // Boutons de renouvellement
        document.querySelectorAll('.btn-renew').forEach(button => {
            button.addEventListener('click', (e) => {
                const prescriptionId = parseInt(e.currentTarget.dataset.id);
                this.renewPrescription(prescriptionId);
            });
        });
        
        // Boutons de complétion
        document.querySelectorAll('.btn-complete').forEach(button => {
            button.addEventListener('click', (e) => {
                const prescriptionId = parseInt(e.currentTarget.dataset.id);
                this.completePrescription(prescriptionId);
            });
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('prescriptionSearch');
        const filterStatut = document.getElementById('filterStatut');
        const filterRenouvelable = document.getElementById('filterRenouvelable');
        const filterDate = document.getElementById('filterDate');
        
        const filterPrescriptions = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const statutFilter = filterStatut.value;
            const renouvelableFilter = filterRenouvelable.value;
            const dateFilter = filterDate.value;
            
            const filtered = this.prescriptions.filter(prescription => {
                // Recherche par patient/médecin/médicament
                const patient = hospitalData.patients.find(p => p.id === prescription.patientId);
                const medecin = hospitalData.medecins.find(m => m.id === prescription.medecinId);
                
                const matchesSearch = !searchTerm || 
                    (patient && (patient.nom.toLowerCase().includes(searchTerm) || 
                                patient.prenom.toLowerCase().includes(searchTerm))) ||
                    (medecin && (medecin.nom.toLowerCase().includes(searchTerm) || 
                                medecin.prenom.toLowerCase().includes(searchTerm))) ||
                    prescription.medicaments.some(med => med.nom.toLowerCase().includes(searchTerm)) ||
                    prescription.instructions.toLowerCase().includes(searchTerm);
                
                const matchesStatut = !statutFilter || 
                    prescription.statut === statutFilter;
                
                const matchesRenouvelable = renouvelableFilter === '' || 
                    prescription.renouvelable.toString() === renouvelableFilter;
                
                const matchesDate = !dateFilter || 
                    prescription.date === dateFilter;
                
                return matchesSearch && matchesStatut && matchesRenouvelable && matchesDate;
            });
            
            this.renderFilteredTable(filtered);
        };
        
        searchInput?.addEventListener('input', filterPrescriptions);
        filterStatut?.addEventListener('change', filterPrescriptions);
        filterRenouvelable?.addEventListener('change', filterPrescriptions);
        filterDate?.addEventListener('change', filterPrescriptions);
    }
    
    renderFilteredTable(filteredPrescriptions) {
        const tableBody = document.getElementById('prescriptionsTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        filteredPrescriptions.forEach(prescription => {
            const patient = hospitalData.patients.find(p => p.id === prescription.patientId);
            const medecin = hospitalData.medecins.find(m => m.id === prescription.medecinId);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <strong>${Utils.formatDate(prescription.date)}</strong>
                    ${prescription.renouvelable ? '<br><small class="text-info">Renouvelable</small>' : ''}
                </td>
                <td>${patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu'}</td>
                <td>${medecin ? `Dr. ${medecin.nom} ${medecin.prenom}` : 'Médecin inconnu'}</td>
                <td>
                    <div class="medicaments-list">
                        ${prescription.medicaments.map(med => `
                            <div class="medicament-item">
                                <strong>${med.nom}</strong><br>
                                <small>${med.dosage} - ${med.frequence}</small>
                            </div>
                        `).join('')}
                    </div>
                </td>
                <td>
                    <div class="instructions">
                        ${prescription.instructions.substring(0, 50)}${prescription.instructions.length > 50 ? '...' : ''}
                    </div>
                </td>
                <td>
                    <span class="badge badge-${this.getStatusColor(prescription.statut)}">
                        ${Utils.capitalize(prescription.statut)}
                    </span>
                </td>
                <td class="actions-cell">
                    <button class="btn-icon btn-edit" data-id="${prescription.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${prescription.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${prescription.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Réattacher les événements
        this.setupTableEvents();
        
        // Mettre à jour le compteur
        document.querySelector('.table-info span:first-child').textContent = 
            `${filteredPrescriptions.length} prescription${filteredPrescriptions.length > 1 ? 's' : ''} trouvée${filteredPrescriptions.length > 1 ? 's' : ''}`;
    }
    
    showAddForm() {
        const formContent = this.getPrescriptionForm();
        
        Utils.openModal('Nouvelle prescription', formContent, () => {
            this.savePrescription();
        });
    }
    
    showEditForm(prescriptionId) {
        const prescription = this.prescriptions.find(p => p.id === prescriptionId);
        if (!prescription) return;
        
        const formContent = this.getPrescriptionForm(prescription);
        
        Utils.openModal('Modifier la prescription', formContent, () => {
            this.updatePrescription(prescriptionId);
        });
    }
    
    getPrescriptionForm(prescription = null) {
        const isEdit = !!prescription;
        
        // Patients et médecins disponibles
        const patients = hospitalData.patients;
        const medecins = hospitalData.medecins.filter(m => m.statut === 'actif');
        
        // Médicaments courants
        const commonMedications = [
            "Paracétamol", "Ibuprofène", "Amoxicilline", "Atorvastatine",
            "Metformine", "Lisinopril", "Levothyroxine", "Amlodipine",
            "Oméprazole", "Sertraline", "Simvastatine", "Losartan",
            "Montélukast", "Prednisone", "Albutérol", "Insuline"
        ];
        
        return `
            <form id="prescriptionForm">
                <div class="form-row">
                    <div class="form-group">
                        <label for="prescriptionPatient">Patient *</label>
                        <select id="prescriptionPatient" class="form-control" required>
                            <option value="">Sélectionner un patient</option>
                            ${patients.map(patient => `
                                <option value="${patient.id}" ${prescription?.patientId === patient.id ? 'selected' : ''}>
                                    ${patient.nom} ${patient.prenom} - ${patient.numSecuriteSociale || 'N/A'}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="prescriptionMedecin">Médecin prescripteur *</label>
                        <select id="prescriptionMedecin" class="form-control" required>
                            <option value="">Sélectionner un médecin</option>
                            ${medecins.map(medecin => `
                                <option value="${medecin.id}" ${prescription?.medecinId === medecin.id ? 'selected' : ''}>
                                    Dr. ${medecin.nom} ${medecin.prenom} - ${medecin.specialite}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="prescriptionDate">Date de prescription *</label>
                        <input type="date" id="prescriptionDate" class="form-control" 
                               value="${prescription?.date || new Date().toISOString().split('T')[0]}" required>
                    </div>
                    <div class="form-group">
                        <label for="prescriptionStatut">Statut *</label>
                        <select id="prescriptionStatut" class="form-control" required>
                            <option value="actif" ${prescription?.statut === 'actif' ? 'selected' : ''}>Actif</option>
                            <option value="terminé" ${prescription?.statut === 'terminé' ? 'selected' : ''}>Terminé</option>
                            <option value="annulé" ${prescription?.statut === 'annulé' ? 'selected' : ''}>Annulé</option>
                            <option value="suspendu" ${prescription?.statut === 'suspendu' ? 'selected' : ''}>Suspendu</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="prescriptionRenouvelable">Renouvelable</label>
                        <select id="prescriptionRenouvelable" class="form-control">
                            <option value="true" ${prescription?.renouvelable === true ? 'selected' : ''}>Oui</option>
                            <option value="false" ${prescription?.renouvelable === false ? 'selected' : ''}>Non</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="prescriptionDureeRenouvellement">Durée de renouvellement (jours)</label>
                        <input type="number" id="prescriptionDureeRenouvellement" class="form-control" 
                               value="${prescription?.dureeRenouvellement || '30'}" min="1" max="365">
                    </div>
                </div>
                
                <div class="form-section">
                    <h4>Médicaments prescrits</h4>
                    <div id="medicamentsContainer">
                        ${prescription ? this.renderMedicamentsFields(prescription.medicaments) : this.renderMedicamentsFields()}
                    </div>
                    <button type="button" class="btn-secondary" id="addMedicamentBtn">
                        <i class="fas fa-plus"></i> Ajouter un médicament
                    </button>
                </div>
                
                <div class="form-group">
                    <label for="prescriptionInstructions">Instructions *</label>
                    <textarea id="prescriptionInstructions" class="form-control" rows="3" required 
                              placeholder="Instructions de prise (ex: Prendre le matin à jeun, après les repas...)">${prescription?.instructions || ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label for="prescriptionNotes">Notes complémentaires</label>
                    <textarea id="prescriptionNotes" class="form-control" rows="2" 
                              placeholder="Observations, précautions, contre-indications...">${prescription?.notes || ''}</textarea>
                </div>
                
                <input type="hidden" id="prescriptionId" value="${prescription?.id || ''}">
            </form>
            
            <style>
                .form-section {
                    margin: 20px 0;
                    padding: 15px;
                    background: #f8f9fa;
                    border-radius: 5px;
                }
                .medicament-row {
                    display: grid;
                    grid-template-columns: 2fr 1fr 1fr 1fr 1fr auto;
                    gap: 10px;
                    margin-bottom: 10px;
                    align-items: end;
                }
                .remove-medicament {
                    background: #e74c3c;
                    color: white;
                    border: none;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .remove-medicament:hover {
                    background: #c0392b;
                }
            </style>
            
            <script>
                // Gérer l'ajout/suppression de médicaments
                document.getElementById('addMedicamentBtn').addEventListener('click', function() {
                    addMedicamentField();
                });
                
                function addMedicamentField(medicament = {}) {
                    const container = document.getElementById('medicamentsContainer');
                    const index = container.children.length;
                    
                    const medicamentRow = document.createElement('div');
                    medicamentRow.className = 'medicament-row';
                    medicamentRow.innerHTML = \`
                        <div class="form-group">
                            <label>Médicament *</label>
                            <input type="text" class="form-control medicament-nom" 
                                   value="\${medicament.nom || ''}" 
                                   placeholder="Nom du médicament" required
                                   list="medicamentsList">
                        </div>
                        <div class="form-group">
                            <label>Dosage *</label>
                            <input type="text" class="form-control medicament-dosage" 
                                   value="\${medicament.dosage || ''}" 
                                   placeholder="ex: 500mg, 1g" required>
                        </div>
                        <div class="form-group">
                            <label>Fréquence *</label>
                            <input type="text" class="form-control medicament-frequence" 
                                   value="\${medicament.frequence || ''}" 
                                   placeholder="ex: 3 fois/jour" required>
                        </div>
                        <div class="form-group">
                            <label>Durée *</label>
                            <input type="text" class="form-control medicament-duree" 
                                   value="\${medicament.duree || ''}" 
                                   placeholder="ex: 7 jours" required>
                        </div>
                        <div class="form-group">
                            <label>Quantité</label>
                            <input type="number" class="form-control medicament-quantite" 
                                   value="\${medicament.quantite || ''}" 
                                   placeholder="Nombre d'unités" min="1">
                        </div>
                        <div class="form-group">
                            <button type="button" class="remove-medicament" onclick="this.parentElement.parentElement.remove()">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    \`;
                    
                    container.appendChild(medicamentRow);
                }
                
                // Liste de médicaments courants
                const medicamentsList = document.createElement('datalist');
                medicamentsList.id = 'medicamentsList';
                ${JSON.stringify(commonMedications)}.forEach(med => {
                    const option = document.createElement('option');
                    option.value = med;
                    medicamentsList.appendChild(option);
                });
                document.body.appendChild(medicamentsList);
                
                // Initialiser avec au moins un médicament
                if (${!prescription}) {
                    addMedicamentField();
                }
            </script>
        `;
    }
    
    renderMedicamentsFields(medicaments = []) {
        if (medicaments.length === 0) {
            return '<div class="alert alert-info">Ajoutez au moins un médicament</div>';
        }
        
        // Le contenu sera généré par le JavaScript dans le formulaire
        return '';
    }
    
    savePrescription() {
        const prescriptionData = this.getFormData();
        
        // Validation
        if (!prescriptionData.patientId || !prescriptionData.medecinId || !prescriptionData.date || 
            !prescriptionData.medicaments || prescriptionData.medicaments.length === 0) {
            Utils.showNotification('Veuillez remplir tous les champs obligatoires', 'error');
            return;
        }
        
        // Ajouter un ID
        prescriptionData.id = generateId();
        
        // Ajouter au tableau
        this.prescriptions.unshift(prescriptionData);
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Prescription créée avec succès', 'success');
    }
    
    updatePrescription(prescriptionId) {
        const prescriptionData = this.getFormData();
        
        // Trouver l'index de la prescription
        const index = this.prescriptions.findIndex(p => p.id === prescriptionId);
        if (index === -1) return;
        
        // Mettre à jour
        this.prescriptions[index] = {
            ...this.prescriptions[index],
            ...prescriptionData,
            id: prescriptionId // Garder le même ID
        };
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Prescription modifiée avec succès', 'success');
    }
    
    getFormData() {
        // Récupérer les médicaments
        const medicaments = [];
        document.querySelectorAll('.medicament-row').forEach(row => {
            const nom = row.querySelector('.medicament-nom')?.value;
            const dosage = row.querySelector('.medicament-dosage')?.value;
            const frequence = row.querySelector('.medicament-frequence')?.value;
            const duree = row.querySelector('.medicament-duree')?.value;
            const quantite = row.querySelector('.medicament-quantite')?.value;
            
            if (nom && dosage && frequence && duree) {
                medicaments.push({
                    nom,
                    dosage,
                    frequence,
                    duree,
                    quantite: quantite ? parseInt(quantite) : null
                });
            }
        });
        
        return {
            patientId: parseInt(document.getElementById('prescriptionPatient').value),
            medecinId: parseInt(document.getElementById('prescriptionMedecin').value),
            date: document.getElementById('prescriptionDate').value,
            statut: document.getElementById('prescriptionStatut').value,
            renouvelable: document.getElementById('prescriptionRenouvelable').value === 'true',
            dureeRenouvellement: document.getElementById('prescriptionDureeRenouvellement')?.value ? 
                                 parseInt(document.getElementById('prescriptionDureeRenouvellement').value) : null,
            medicaments: medicaments,
            instructions: document.getElementById('prescriptionInstructions').value,
            notes: document.getElementById('prescriptionNotes')?.value || null
        };
    }
    
    confirmDelete(prescriptionId) {
        const prescription = this.prescriptions.find(p => p.id === prescriptionId);
        if (!prescription) return;
        
        const patient = hospitalData.patients.find(p => p.id === prescription.patientId);
        
        Utils.confirmDialog(
            `Êtes-vous sûr de vouloir supprimer la prescription du ${Utils.formatDate(prescription.date)} ?\\n` +
            `Patient : ${patient ? patient.nom + ' ' + patient.prenom : 'Inconnu'}`,
            () => {
                this.deletePrescription(prescriptionId);
            }
        );
    }
    
    deletePrescription(prescriptionId) {
        this.prescriptions = this.prescriptions.filter(p => p.id !== prescriptionId);
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        Utils.showNotification('Prescription supprimée avec succès', 'success');
    }
    
    showPrescriptionDetails(prescriptionId) {
        const prescription = this.prescriptions.find(p => p.id === prescriptionId);
        if (!prescription) return;
        
        const patient = hospitalData.patients.find(p => p.id === prescription.patientId);
        const medecin = hospitalData.medecins.find(m => m.id === prescription.medecinId);
        
        const detailsContent = `
            <div class="prescription-details">
                <div class="detail-header">
                    <h3>Ordonnance médicale</h3>
                    <div class="header-badges">
                        <span class="badge badge-${this.getStatusColor(prescription.statut)}">
                            ${Utils.capitalize(prescription.statut)}
                        </span>
                        ${prescription.renouvelable ? `
                            <span class="badge badge-info">
                                <i class="fas fa-redo"></i> Renouvelable
                            </span>
                        ` : ''}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Informations générales</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <strong>Date de prescription:</strong>
                            <span>${Utils.formatDate(prescription.date)}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Prescripteur:</strong>
                            <span>${medecin ? `Dr. ${medecin.nom} ${medecin.prenom}` : 'Inconnu'}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Patient:</strong>
                            <span>${patient ? `${patient.nom} ${patient.prenom}` : 'Inconnu'}</span>
                        </div>
                        ${prescription.dureeRenouvellement ? `
                            <div class="detail-item">
                                <strong>Durée renouvellement:</strong>
                                <span>${prescription.dureeRenouvellement} jours</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Médicaments prescrits</h4>
                    <div class="medicaments-detail">
                        ${prescription.medicaments.map((med, index) => `
                            <div class="medicament-card">
                                <div class="medicament-header">
                                    <h5>${index + 1}. ${med.nom}</h5>
                                    ${med.quantite ? `<span class="badge badge-info">${med.quantite} unités</span>` : ''}
                                </div>
                                <div class="medicament-details">
                                    <div><strong>Dosage:</strong> ${med.dosage}</div>
                                    <div><strong>Fréquence:</strong> ${med.frequence}</div>
                                    <div><strong>Durée:</strong> ${med.duree}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Instructions</h4>
                    <div class="instructions-card">
                        <p>${prescription.instructions}</p>
                    </div>
                </div>
                
                ${prescription.notes ? `
                    <div class="detail-section">
                        <h4>Notes médicales</h4>
                        <div class="notes-card">
                            <p>${prescription.notes}</p>
                        </div>
                    </div>
                ` : ''}
                
                <div class="detail-section">
                    <h4>Informations patient</h4>
                    ${patient ? `
                        <div class="patient-info">
                            <div><strong>Allergies:</strong> ${patient.allergies?.join(', ') || 'Aucune connue'}</div>
                            <div><strong>Antécédents:</strong> ${patient.antecedents?.join(', ') || 'Aucun'}</div>
                            <div><strong>Groupe sanguin:</strong> ${patient.groupeSanguin || 'Inconnu'}</div>
                        </div>
                    ` : '<p>Informations patient non disponibles</p>'}
                </div>
            </div>
            
            <style>
                .header-badges {
                    display: flex;
                    gap: 10px;
                }
                .medicament-card {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 8px;
                    margin-bottom: 10px;
                    border-left: 4px solid #3498db;
                }
                .medicament-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 10px;
                }
                .medicament-header h5 {
                    margin: 0;
                    color: #2c3e50;
                }
                .medicament-details {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 10px;
                }
                .instructions-card, .notes-card {
                    background: #fff3cd;
                    padding: 15px;
                    border-radius: 8px;
                    border-left: 4px solid #f39c12;
                }
                .patient-info {
                    background: #d1ecf1;
                    padding: 15px;
                    border-radius: 8px;
                    border-left: 4px solid #1abc9c;
                }
            </style>
        `;
        
        Utils.openModal('Détails de la prescription', detailsContent, () => {
            document.querySelector('.modal-close').click();
        });
        
        const submitBtn = document.querySelector('.modal-submit');
        submitBtn.textContent = 'Fermer';
    }
    
    renewPrescription(prescriptionId) {
        const prescription = this.prescriptions.find(p => p.id === prescriptionId);
        if (!prescription || !prescription.renouvelable) return;
        
        // Créer une nouvelle prescription avec date d'aujourd'hui
        const newPrescription = {
            ...prescription,
            id: generateId(),
            date: new Date().toISOString().split('T')[0],
            notes: `Renouvellement de la prescription du ${Utils.formatDate(prescription.date)}\\n${prescription.notes || ''}`
        };
        
        // Ajouter la nouvelle prescription
        this.prescriptions.unshift(newPrescription);
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        Utils.showNotification('Prescription renouvelée avec succès', 'success');
    }
    
    completePrescription(prescriptionId) {
        const prescription = this.prescriptions.find(p => p.id === prescriptionId);
        if (!prescription) return;
        
        prescription.statut = 'terminé';
        
        // Mettre à jour l'affichage
        this.renderTable();
        
        Utils.showNotification('Prescription marquée comme terminée', 'success');
    }
    
    async loadDashboardView() {
        this.currentView = 'dashboard';
        const contentElement = document.getElementById('prescriptionsContent');
        
        contentElement.innerHTML = `
            <div class="dashboard-prescriptions">
                <h2 class="dashboard-title">Dashboard Prescriptions</h2>
                
                <!-- Cartes KPI -->
                <div class="kpi-container" id="prescriptionsKPIContainer">
                    <!-- Les cartes seront générées par JavaScript -->
                </div>
                
                <!-- Graphiques -->
                <div class="charts-container">
                    <div class="chart-card">
                        <h3>Évolution des prescriptions (30 jours)</h3>
                        <div class="chart-wrapper">
                            <canvas id="prescriptionsLineChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Médicaments les plus prescrits</h3>
                        <div class="chart-wrapper">
                            <canvas id="prescriptionsPieChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Prescriptions par statut</h3>
                        <div class="chart-wrapper">
                            <canvas id="prescriptionsDonutChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Prescriptions par médecin (Top 5)</h3>
                        <div class="chart-wrapper">
                            <canvas id="prescriptionsBarChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Distribution des durées de traitement</h3>
                        <div class="chart-wrapper">
                            <canvas id="prescriptionsBoxChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Charger les KPI et graphiques
        await this.loadPrescriptionsKPIs();
        this.createCharts();
    }
    
    async loadPrescriptionsKPIs() {
        const kpiContainer = document.getElementById('prescriptionsKPIContainer');
        if (!kpiContainer) return;
        
        // Calculer les KPI
        const totalPrescriptions = this.prescriptions.length;
        const activePrescriptions = this.prescriptions.filter(p => p.statut === 'actif').length;
        const renewablePrescriptions = this.prescriptions.filter(p => p.renouvelable).length;
        
        // Calculer le nombre moyen de médicaments par prescription
        const totalMedicaments = this.prescriptions.reduce((sum, p) => sum + p.medicaments.length, 0);
        const avgMedicamentsPerPrescription = totalPrescriptions > 0 ? (totalMedicaments / totalPrescriptions).toFixed(1) : 0;
        
        kpiContainer.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #3498db;">
                    <i class="fas fa-prescription-bottle"></i>
                </div>
                <div class="kpi-content">
                    <h3>Prescriptions Totales</h3>
                    <div class="kpi-value">${totalPrescriptions}</div>
                    <div class="kpi-change">${activePrescriptions} actives</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #27ae60;">
                    <i class="fas fa-pills"></i>
                </div>
                <div class="kpi-content">
                    <h3>Prescriptions Actives</h3>
                    <div class="kpi-value">${activePrescriptions}</div>
                    <div class="kpi-change">${renewablePrescriptions} renouvelables</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #9b59b6;">
                    <i class="fas fa-capsules"></i>
                </div>
                <div class="kpi-content">
                    <h3>Médicaments/Prescription</h3>
                    <div class="kpi-value">${avgMedicamentsPerPrescription}</div>
                    <div class="kpi-change">moyenne</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #e74c3c;">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="kpi-content">
                    <h3>À renouveler</h3>
                    <div class="kpi-value">${this.getExpiringPrescriptionsCount()}</div>
                    <div class="kpi-change">dans 7 jours</div>
                </div>
            </div>
        `;
    }
    
    getExpiringPrescriptionsCount() {
        // Simuler le nombre de prescriptions à renouveler
        return Math.floor(Math.random() * 5) + 1;
    }
    
    createCharts() {
        // Graphique 1: Line Chart - Évolution sur 30 jours
        const lineCtx = document.getElementById('prescriptionsLineChart')?.getContext('2d');
        if (lineCtx) {
            const labels = [];
            const data = [];
            
            for (let i = 29; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];
                
                labels.push(`${date.getDate()}/${date.getMonth() + 1}`);
                
                const prescriptionsForDay = this.prescriptions.filter(p => p.date === dateStr);
                data.push(prescriptionsForDay.length);
            }
            
            new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Prescriptions par jour',
                        data: data,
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
                            beginAtZero: true
                        }
                    }
                }
            });
        }
        
        // Graphique 2: Pie Chart - Médicaments les plus prescrits
        const pieCtx = document.getElementById('prescriptionsPieChart')?.getContext('2d');
        if (pieCtx) {
            // Compter les médicaments
            const medicamentCount = {};
            this.prescriptions.forEach(p => {
                p.medicaments.forEach(med => {
                    medicamentCount[med.nom] = (medicamentCount[med.nom] || 0) + 1;
                });
            });
            
            // Prendre les 5 plus prescrits
            const topMedicaments = Object.entries(medicamentCount)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);
            
            new Chart(pieCtx, {
                type: 'pie',
                data: {
                    labels: topMedicaments.map(m => m[0]),
                    datasets: [{
                        data: topMedicaments.map(m => m[1]),
                        backgroundColor: ['#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6'],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }
        
        // Graphique 3: Donut Chart - Prescriptions par statut
        const donutCtx = document.getElementById('prescriptionsDonutChart')?.getContext('2d');
        if (donutCtx) {
            const statuts = {
                'actif': this.prescriptions.filter(p => p.statut === 'actif').length,
                'terminé': this.prescriptions.filter(p => p.statut === 'terminé').length,
                'annulé': this.prescriptions.filter(p => p.statut === 'annulé').length,
                'suspendu': this.prescriptions.filter(p => p.statut === 'suspendu').length
            };
            
            new Chart(donutCtx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(statuts).map(s => Utils.capitalize(s)),
                    datasets: [{
                        data: Object.values(statuts),
                        backgroundColor: ['#27ae60', '#3498db', '#e74c3c', '#f39c12'],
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
        
        // Graphique 4: Bar Chart - Top 5 médecins prescripteurs
        const barCtx = document.getElementById('prescriptionsBarChart')?.getContext('2d');
        if (barCtx) {
            const medecinPrescriptionCount = {};
            this.prescriptions.forEach(p => {
                medecinPrescriptionCount[p.medecinId] = (medecinPrescriptionCount[p.medecinId] || 0) + 1;
            });
            
            const topMedecins = Object.entries(medecinPrescriptionCount)
                .map(([medecinId, count]) => {
                    const medecin = hospitalData.medecins.find(m => m.id === parseInt(medecinId));
                    return {
                        name: medecin ? `Dr. ${medecin.nom}` : `Médecin ${medecinId}`,
                        count: count
                    };
                })
                .sort((a, b) => b.count - a.count)
                .slice(0, 5);
            
            new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: topMedecins.map(m => m.name),
                    datasets: [{
                        label: 'Nombre de prescriptions',
                        data: topMedecins.map(m => m.count),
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
    }
}

// Initialiser quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    window.prescriptionCRUD = new PrescriptionCRUD();
});
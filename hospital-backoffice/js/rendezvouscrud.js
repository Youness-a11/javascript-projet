class RendezvousCRUD {
    constructor() {
        this.rendezvous = [];
        this.currentView = 'crud';
        this.currentViewMode = 'list'; // 'list' ou 'calendar'
        this.selectedDate = new Date();
        this.init();
    }
    
    async init() {
        // Charger les données rendez-vous
        await this.loadRendezvous();
        
        // Écouter le bouton d'ajout
        document.getElementById('addRendezvousBtn')?.addEventListener('click', () => {
            this.showAddForm();
        });
    }
    
    async loadRendezvous() {
        // Pour commencer, utiliser les données locales
        this.rendezvous = hospitalData.rendezvous;
        
        // Ajouter plus de données de test si nécessaire
        if (this.rendezvous.length < 5) {
            this.generateSampleRendezvous();
        }
    }
    
    generateSampleRendezvous() {
        // Générer des RDV de test
        const sampleRDV = [
            {
                id: 2,
                patientId: 2,
                medecinId: 2,
                dateHeure: "2024-02-15T09:00:00",
                duree: 30,
                type: "Consultation",
                motif: "Douleurs abdominales",
                statut: "confirmé",
                salle: "Salle 101"
            },
            {
                id: 3,
                patientId: 1,
                medecinId: 1,
                dateHeure: "2024-02-16T11:00:00",
                duree: 45,
                type: "Suivi",
                motif: "Contrôle post-opératoire",
                statut: "confirmé",
                salle: "Bureau 301"
            },
            {
                id: 4,
                patientId: 2,
                medecinId: 1,
                dateHeure: "2024-02-16T14:30:00",
                duree: 30,
                type: "Consultation",
                motif: "Électrocardiogramme",
                statut: "en attente",
                salle: "Salle ECG 2"
            },
            {
                id: 5,
                patientId: 1,
                medecinId: 2,
                dateHeure: "2024-02-17T10:15:00",
                duree: 60,
                type: "Examen",
                motif: "Échographie cardiaque",
                statut: "annulé",
                salle: "Salle Écho 1",
                raisonAnnulation: "Patient indisponible"
            }
        ];
        
        this.rendezvous.push(...sampleRDV);
    }
    
    async loadCRUDView() {
        this.currentView = 'crud';
        const contentElement = document.getElementById('rendezvousContent');
        
        contentElement.innerHTML = `
            <div class="rdv-controls">
                <div class="view-toggle">
                    <button class="btn-secondary ${this.currentViewMode === 'list' ? 'active' : ''}" id="listViewBtn">
                        <i class="fas fa-list"></i> Liste
                    </button>
                    <button class="btn-secondary ${this.currentViewMode === 'calendar' ? 'active' : ''}" id="calendarViewBtn">
                        <i class="fas fa-calendar-alt"></i> Calendrier
                    </button>
                </div>
                
                <div class="search-container">
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input type="text" id="rdvSearch" placeholder="Rechercher un RDV...">
                    </div>
                    <div class="filters">
                        <select id="filterStatut" class="filter-select">
                            <option value="">Tous les statuts</option>
                            <option value="confirmé">Confirmé</option>
                            <option value="en attente">En attente</option>
                            <option value="annulé">Annulé</option>
                            <option value="reporté">Reporté</option>
                        </select>
                        <select id="filterType" class="filter-select">
                            <option value="">Tous les types</option>
                            <option value="Consultation">Consultation</option>
                            <option value="Suivi">Suivi</option>
                            <option value="Examen">Examen</option>
                            <option value="Urgence">Urgence</option>
                            <option value="Téléconsultation">Téléconsultation</option>
                        </select>
                        <input type="date" id="filterDate" class="filter-select" value="${new Date().toISOString().split('T')[0]}">
                    </div>
                </div>
            </div>
            
            <div id="rdvListView" style="display: ${this.currentViewMode === 'list' ? 'block' : 'none'}">
                <div class="data-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Date/Heure</th>
                                <th>Patient</th>
                                <th>Médecin</th>
                                <th>Type</th>
                                <th>Durée</th>
                                <th>Salle</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="rdvTableBody">
                            <!-- Rempli dynamiquement -->
                        </tbody>
                    </table>
                </div>
                
                <div class="table-info">
                    <span id="rdvCount">0 rendez-vous</span>
                    <span class="rdv-stats">
                        <span class="stat-confirmed">0 confirmés</span> | 
                        <span class="stat-pending">0 en attente</span> | 
                        <span class="stat-cancelled">0 annulés</span>
                    </span>
                </div>
            </div>
            
            <div id="rdvCalendarView" style="display: ${this.currentViewMode === 'calendar' ? 'block' : 'none'}">
                <div class="calendar-controls">
                    <button class="btn-icon" id="prevWeek">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <h3 id="calendarTitle">Semaine du ...</h3>
                    <button class="btn-icon" id="nextWeek">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    <button class="btn-secondary" id="todayBtn">
                        <i class="fas fa-calendar-day"></i> Aujourd'hui
                    </button>
                </div>
                
                <div class="calendar-week">
                    <div class="calendar-header">
                        <div class="calendar-hour-header">Heure</div>
                        ${this.getDaysOfWeek().map(day => `
                            <div class="calendar-day-header">
                                <div class="day-name">${day.name}</div>
                                <div class="day-date">${day.date}</div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="calendar-body" id="calendarBody">
                        <!-- Calendrier rempli dynamiquement -->
                    </div>
                </div>
                
                <div class="calendar-legend">
                    <div class="legend-item">
                        <span class="legend-color confirmed"></span>
                        <span>Confirmé</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color pending"></span>
                        <span>En attente</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color cancelled"></span>
                        <span>Annulé</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color emergency"></span>
                        <span>Urgence</span>
                    </div>
                </div>
            </div>
        `;
        
        // Initialiser la vue par défaut
        if (this.currentViewMode === 'list') {
            this.renderListView();
        } else {
            this.renderCalendarView();
        }
        
        // Configurer les événements
        this.setupViewToggle();
        this.setupSearch();
        this.setupCalendarControls();
    }
    
    setupViewToggle() {
        const listViewBtn = document.getElementById('listViewBtn');
        const calendarViewBtn = document.getElementById('calendarViewBtn');
        const listView = document.getElementById('rdvListView');
        const calendarView = document.getElementById('rdvCalendarView');
        
        listViewBtn?.addEventListener('click', () => {
            this.currentViewMode = 'list';
            listViewBtn.classList.add('active');
            calendarViewBtn.classList.remove('active');
            listView.style.display = 'block';
            calendarView.style.display = 'none';
            this.renderListView();
        });
        
        calendarViewBtn?.addEventListener('click', () => {
            this.currentViewMode = 'calendar';
            calendarViewBtn.classList.add('active');
            listViewBtn.classList.remove('active');
            calendarView.style.display = 'block';
            listView.style.display = 'none';
            this.renderCalendarView();
        });
    }
    
    renderListView() {
        const tableBody = document.getElementById('rdvTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        // Trier par date (plus récent en premier)
        const sortedRDV = [...this.rendezvous].sort((a, b) => 
            new Date(b.dateHeure) - new Date(a.dateHeure)
        );
        
        sortedRDV.forEach(rdv => {
            const patient = hospitalData.patients.find(p => p.id === rdv.patientId);
            const medecin = hospitalData.medecins.find(m => m.id === rdv.medecinId);
            const rdvDate = new Date(rdv.dateHeure);
            const now = new Date();
            const isPast = rdvDate < now;
            
            const row = document.createElement('tr');
            row.className = isPast ? 'past-rdv' : 'future-rdv';
            row.innerHTML = `
                <td>
                    <strong>${Utils.formatDate(rdv.dateHeure, true)}</strong>
                    ${isPast ? '<br><small class="text-muted">(Passé)</small>' : ''}
                </td>
                <td>
                    ${patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu'}
                    ${patient ? `<br><small>${patient.telephone}</small>` : ''}
                </td>
                <td>
                    ${medecin ? `Dr. ${medecin.nom} ${medecin.prenom}` : 'Médecin inconnu'}
                    ${medecin ? `<br><small>${medecin.specialite}</small>` : ''}
                </td>
                <td>
                    <span class="badge ${rdv.type === 'Urgence' ? 'badge-danger' : 'badge-info'}">
                        ${rdv.type}
                    </span>
                </td>
                <td>${rdv.duree} min</td>
                <td>${rdv.salle || 'Non spécifiée'}</td>
                <td>
                    <span class="badge badge-${this.getStatusColor(rdv.statut)}">
                        ${Utils.capitalize(rdv.statut)}
                    </span>
                </td>
                <td class="actions-cell">
                    <button class="btn-icon btn-edit" data-id="${rdv.id}" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${rdv.id}" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${rdv.id}" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${rdv.statut === 'en attente' ? `
                        <button class="btn-icon btn-confirm" data-id="${rdv.id}" title="Confirmer">
                            <i class="fas fa-check"></i>
                        </button>
                    ` : ''}
                    ${rdv.statut === 'confirmé' && !isPast ? `
                        <button class="btn-icon btn-cancel" data-id="${rdv.id}" title="Annuler">
                            <i class="fas fa-times"></i>
                        </button>
                    ` : ''}
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Mettre à jour les statistiques
        this.updateRdvStats();
        
        // Ajouter les événements
        this.setupTableEvents();
    }
    
    updateRdvStats() {
        const total = this.rendezvous.length;
        const confirmed = this.rendezvous.filter(r => r.statut === 'confirmé').length;
        const pending = this.rendezvous.filter(r => r.statut === 'en attente').length;
        const cancelled = this.rendezvous.filter(r => r.statut === 'annulé').length;
        
        document.getElementById('rdvCount').textContent = `${total} rendez-vous`;
        
        const statsElement = document.querySelector('.rdv-stats');
        if (statsElement) {
            statsElement.innerHTML = `
                <span class="stat-confirmed">${confirmed} confirmés</span> | 
                <span class="stat-pending">${pending} en attente</span> | 
                <span class="stat-cancelled">${cancelled} annulés</span>
            `;
        }
    }
    
    getStatusColor(status) {
        switch(status) {
            case 'confirmé': return 'success';
            case 'en attente': return 'warning';
            case 'annulé': return 'danger';
            case 'reporté': return 'info';
            default: return 'secondary';
        }
    }
    
    setupTableEvents() {
        // Boutons d'édition
        document.querySelectorAll('.btn-edit').forEach(button => {
            button.addEventListener('click', (e) => {
                const rdvId = parseInt(e.currentTarget.dataset.id);
                this.showEditForm(rdvId);
            });
        });
        
        // Boutons de suppression
        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                const rdvId = parseInt(e.currentTarget.dataset.id);
                this.confirmDelete(rdvId);
            });
        });
        
        // Boutons de vue
        document.querySelectorAll('.btn-view').forEach(button => {
            button.addEventListener('click', (e) => {
                const rdvId = parseInt(e.currentTarget.dataset.id);
                this.showRdvDetails(rdvId);
            });
        });
        
        // Boutons de confirmation
        document.querySelectorAll('.btn-confirm').forEach(button => {
            button.addEventListener('click', (e) => {
                const rdvId = parseInt(e.currentTarget.dataset.id);
                this.confirmRdv(rdvId);
            });
        });
        
        // Boutons d'annulation
        document.querySelectorAll('.btn-cancel').forEach(button => {
            button.addEventListener('click', (e) => {
                const rdvId = parseInt(e.currentTarget.dataset.id);
                this.cancelRdv(rdvId);
            });
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('rdvSearch');
        const filterStatut = document.getElementById('filterStatut');
        const filterType = document.getElementById('filterType');
        const filterDate = document.getElementById('filterDate');
        
        const filterRendezvous = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const statutFilter = filterStatut.value;
            const typeFilter = filterType.value;
            const dateFilter = filterDate.value;
            
            const filtered = this.rendezvous.filter(rdv => {
                // Recherche par patient/médecin/motif
                const patient = hospitalData.patients.find(p => p.id === rdv.patientId);
                const medecin = hospitalData.medecins.find(m => m.id === rdv.medecinId);
                
                const matchesSearch = !searchTerm || 
                    (patient && (patient.nom.toLowerCase().includes(searchTerm) || 
                                patient.prenom.toLowerCase().includes(searchTerm))) ||
                    (medecin && (medecin.nom.toLowerCase().includes(searchTerm) || 
                                medecin.prenom.toLowerCase().includes(searchTerm))) ||
                    rdv.motif.toLowerCase().includes(searchTerm);
                
                const matchesStatut = !statutFilter || 
                    rdv.statut === statutFilter;
                
                const matchesType = !typeFilter || 
                    rdv.type === typeFilter;
                
                const matchesDate = !dateFilter || 
                    rdv.dateHeure.split('T')[0] === dateFilter;
                
                return matchesSearch && matchesStatut && matchesType && matchesDate;
            });
            
            this.renderFilteredTable(filtered);
        };
        
        searchInput?.addEventListener('input', filterRendezvous);
        filterStatut?.addEventListener('change', filterRendezvous);
        filterType?.addEventListener('change', filterRendezvous);
        filterDate?.addEventListener('change', filterRendezvous);
    }
    
    renderFilteredTable(filteredRDV) {
        const tableBody = document.getElementById('rdvTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        filteredRDV.forEach(rdv => {
            const patient = hospitalData.patients.find(p => p.id === rdv.patientId);
            const medecin = hospitalData.medecins.find(m => m.id === rdv.medecinId);
            const rdvDate = new Date(rdv.dateHeure);
            const now = new Date();
            const isPast = rdvDate < now;
            
            const row = document.createElement('tr');
            row.className = isPast ? 'past-rdv' : 'future-rdv';
            row.innerHTML = `
                <td>
                    <strong>${Utils.formatDate(rdv.dateHeure, true)}</strong>
                </td>
                <td>${patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu'}</td>
                <td>${medecin ? `Dr. ${medecin.nom} ${medecin.prenom}` : 'Médecin inconnu'}</td>
                <td>
                    <span class="badge ${rdv.type === 'Urgence' ? 'badge-danger' : 'badge-info'}">
                        ${rdv.type}
                    </span>
                </td>
                <td>${rdv.duree} min</td>
                <td>${rdv.salle || 'Non spécifiée'}</td>
                <td>
                    <span class="badge badge-${this.getStatusColor(rdv.statut)}">
                        ${Utils.capitalize(rdv.statut)}
                    </span>
                </td>
                <td class="actions-cell">
                    <button class="btn-icon btn-edit" data-id="${rdv.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" data-id="${rdv.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn-icon btn-view" data-id="${rdv.id}">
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
            `${filteredRDV.length} rendez-vous trouvé${filteredRDV.length > 1 ? 's' : ''}`;
    }
    
    // CALENDAR VIEW
    getDaysOfWeek(date = new Date()) {
        const currentDate = new Date(date);
        const dayOfWeek = currentDate.getDay();
        const diff = currentDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Lundi
        
        const days = [];
        for (let i = 0; i < 7; i++) {
            const day = new Date(currentDate);
            day.setDate(diff + i);
            days.push({
                date: day.getDate(),
                month: day.getMonth() + 1,
                year: day.getFullYear(),
                name: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][i],
                fullDate: day.toISOString().split('T')[0]
            });
        }
        
        return days;
    }
    
    renderCalendarView() {
        const days = this.getDaysOfWeek(this.selectedDate);
        const calendarTitle = document.getElementById('calendarTitle');
        const calendarBody = document.getElementById('calendarBody');
        
        if (!calendarTitle || !calendarBody) return;
        
        // Mettre à jour le titre
        const firstDay = days[0];
        const lastDay = days[6];
        calendarTitle.textContent = `Semaine du ${firstDay.date}/${firstDay.month} au ${lastDay.date}/${lastDay.month}`;
        
        // Générer les heures (8h à 18h)
        calendarBody.innerHTML = '';
        
        for (let hour = 8; hour <= 18; hour++) {
            const timeRow = document.createElement('div');
            timeRow.className = 'calendar-time-row';
            
            // Heure
            const hourCell = document.createElement('div');
            hourCell.className = 'calendar-hour';
            hourCell.textContent = `${hour}:00`;
            timeRow.appendChild(hourCell);
            
            // Cases pour chaque jour
            days.forEach(day => {
                const dayCell = document.createElement('div');
                dayCell.className = 'calendar-day-cell';
                dayCell.dataset.date = day.fullDate;
                dayCell.dataset.hour = hour;
                
                // Trouver les RDV pour cette heure et ce jour
                const rdvForSlot = this.getRdvForTimeSlot(day.fullDate, hour);
                
                if (rdvForSlot.length > 0) {
                    rdvForSlot.forEach(rdv => {
                        const rdvElement = this.createRdvCalendarElement(rdv, hour);
                        dayCell.appendChild(rdvElement);
                    });
                } else {
                    // Case vide - cliquable pour créer un RDV
                    dayCell.addEventListener('click', () => {
                        this.createRdvFromTimeSlot(day.fullDate, hour);
                    });
                }
                
                timeRow.appendChild(dayCell);
            });
            
            calendarBody.appendChild(timeRow);
        }
    }
    
    getRdvForTimeSlot(date, hour) {
        return this.rendezvous.filter(rdv => {
            const rdvDate = new Date(rdv.dateHeure);
            const rdvHour = rdvDate.getHours();
            const rdvDateStr = rdvDate.toISOString().split('T')[0];
            
            // Vérifier si le RDV commence dans cette heure
            return rdvDateStr === date && rdvHour === hour;
        });
    }
    
    createRdvCalendarElement(rdv, startHour) {
        const rdvDate = new Date(rdv.dateHeure);
        const startMinutes = rdvDate.getMinutes();
        const durationHours = Math.floor(rdv.duree / 60);
        const durationMinutes = rdv.duree % 60;
        
        const patient = hospitalData.patients.find(p => p.id === rdv.patientId);
        const medecin = hospitalData.medecins.find(m => m.id === rdv.medecinId);
        
        const element = document.createElement('div');
        element.className = `calendar-rdv ${rdv.statut} ${rdv.type === 'Urgence' ? 'emergency' : ''}`;
        element.title = `${patient ? patient.nom : 'Patient'} - ${medecin ? 'Dr. ' + medecin.nom : 'Médecin'} - ${rdv.motif}`;
        element.style.height = `${(rdv.duree / 60) * 60}px`; // 60px par heure
        element.style.top = `${(startMinutes / 60) * 60}px`;
        
        element.innerHTML = `
            <div class="rdv-time">${rdvDate.getHours().toString().padStart(2, '0')}:${rdvDate.getMinutes().toString().padStart(2, '0')}</div>
            <div class="rdv-patient">${patient ? patient.prenom.charAt(0) + '. ' + patient.nom : 'Patient'}</div>
            <div class="rdv-type">${rdv.type}</div>
        `;
        
        element.addEventListener('click', (e) => {
            e.stopPropagation();
            this.showRdvDetails(rdv.id);
        });
        
        return element;
    }
    
    setupCalendarControls() {
        const prevWeekBtn = document.getElementById('prevWeek');
        const nextWeekBtn = document.getElementById('nextWeek');
        const todayBtn = document.getElementById('todayBtn');
        
        prevWeekBtn?.addEventListener('click', () => {
            this.selectedDate.setDate(this.selectedDate.getDate() - 7);
            this.renderCalendarView();
        });
        
        nextWeekBtn?.addEventListener('click', () => {
            this.selectedDate.setDate(this.selectedDate.getDate() + 7);
            this.renderCalendarView();
        });
        
        todayBtn?.addEventListener('click', () => {
            this.selectedDate = new Date();
            this.renderCalendarView();
        });
    }
    
    createRdvFromTimeSlot(date, hour) {
        // Pré-remplir le formulaire avec la date/heure sélectionnée
        const defaultDateTime = `${date}T${hour.toString().padStart(2, '0')}:00`;
        
        const formContent = this.getRdvForm(null, defaultDateTime);
        
        Utils.openModal('Nouveau rendez-vous', formContent, () => {
            this.saveRdv();
        });
    }
    
    // FORMULAIRES ET CRUD
    showAddForm() {
        const formContent = this.getRdvForm();
        
        Utils.openModal('Nouveau rendez-vous', formContent, () => {
            this.saveRdv();
        });
    }
    
    showEditForm(rdvId) {
        const rdv = this.rendezvous.find(r => r.id === rdvId);
        if (!rdv) return;
        
        const formContent = this.getRdvForm(rdv);
        
        Utils.openModal('Modifier le rendez-vous', formContent, () => {
            this.updateRdv(rdvId);
        });
    }
    
    getRdvForm(rdv = null, defaultDateTime = null) {
        const isEdit = !!rdv;
        const dateTime = defaultDateTime || rdv?.dateHeure || new Date().toISOString().slice(0, 16);
        
        // Filtrer les patients et médecins disponibles
        const patients = hospitalData.patients;
        const medecins = hospitalData.medecins.filter(m => m.statut === 'actif');
        
        // Salles disponibles
        const salles = [
            "Bureau 301", "Bureau 302", "Bureau 303",
            "Salle 101", "Salle 102", "Salle 103",
            "Salle ECG 1", "Salle ECG 2",
            "Salle Écho 1", "Salle Écho 2",
            "Salle Radio 1", "Salle Radio 2"
        ];
        
        return `
            <form id="rdvForm">
                <div class="form-row">
                    <div class="form-group">
                        <label for="rdvPatient">Patient *</label>
                        <select id="rdvPatient" class="form-control" required>
                            <option value="">Sélectionner un patient</option>
                            ${patients.map(patient => `
                                <option value="${patient.id}" ${rdv?.patientId === patient.id ? 'selected' : ''}>
                                    ${patient.nom} ${patient.prenom} - ${patient.numSecuriteSociale || 'N/A'}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="rdvMedecin">Médecin *</label>
                        <select id="rdvMedecin" class="form-control" required>
                            <option value="">Sélectionner un médecin</option>
                            ${medecins.map(medecin => `
                                <option value="${medecin.id}" ${rdv?.medecinId === medecin.id ? 'selected' : ''}>
                                    Dr. ${medecin.nom} ${medecin.prenom} - ${medecin.specialite}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="rdvDateTime">Date et heure *</label>
                        <input type="datetime-local" id="rdvDateTime" class="form-control" 
                               value="${dateTime}" required>
                    </div>
                    <div class="form-group">
                        <label for="rdvDuree">Durée (minutes) *</label>
                        <select id="rdvDuree" class="form-control" required>
                            <option value="15" ${rdv?.duree === 15 ? 'selected' : ''}>15 min</option>
                            <option value="30" ${rdv?.duree === 30 ? 'selected' : ''}>30 min</option>
                            <option value="45" ${rdv?.duree === 45 ? 'selected' : ''}>45 min</option>
                            <option value="60" ${rdv?.duree === 60 ? 'selected' : ''}>1 heure</option>
                            <option value="90" ${rdv?.duree === 90 ? 'selected' : ''}>1h30</option>
                            <option value="120" ${rdv?.duree === 120 ? 'selected' : ''}>2 heures</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="rdvType">Type de rendez-vous *</label>
                        <select id="rdvType" class="form-control" required>
                            <option value="Consultation" ${rdv?.type === 'Consultation' ? 'selected' : ''}>Consultation</option>
                            <option value="Suivi" ${rdv?.type === 'Suivi' ? 'selected' : ''}>Suivi</option>
                            <option value="Examen" ${rdv?.type === 'Examen' ? 'selected' : ''}>Examen</option>
                            <option value="Urgence" ${rdv?.type === 'Urgence' ? 'selected' : ''}>Urgence</option>
                            <option value="Téléconsultation" ${rdv?.type === 'Téléconsultation' ? 'selected' : ''}>Téléconsultation</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="rdvSalle">Salle/Lieu</label>
                        <select id="rdvSalle" class="form-control">
                            <option value="">Non spécifiée</option>
                            ${salles.map(salle => `
                                <option value="${salle}" ${rdv?.salle === salle ? 'selected' : ''}>${salle}</option>
                            `).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="rdvMotif">Motif *</label>
                    <textarea id="rdvMotif" class="form-control" rows="3" required 
                              placeholder="Décrivez la raison du rendez-vous...">${rdv?.motif || ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label for="rdvStatut">Statut *</label>
                    <select id="rdvStatut" class="form-control" required>
                        <option value="en attente" ${rdv?.statut === 'en attente' ? 'selected' : ''}>En attente</option>
                        <option value="confirmé" ${rdv?.statut === 'confirmé' ? 'selected' : ''}>Confirmé</option>
                        <option value="annulé" ${rdv?.statut === 'annulé' ? 'selected' : ''}>Annulé</option>
                        <option value="reporté" ${rdv?.statut === 'reporté' ? 'selected' : ''}>Reporté</option>
                    </select>
                </div>
                
                <div class="form-group" id="annulationReasonContainer" style="display: ${rdv?.statut === 'annulé' ? 'block' : 'none'}">
                    <label for="rdvRaisonAnnulation">Raison de l'annulation</label>
                    <textarea id="rdvRaisonAnnulation" class="form-control" rows="2">${rdv?.raisonAnnulation || ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label for="rdvNotes">Notes complémentaires</label>
                    <textarea id="rdvNotes" class="form-control" rows="2">${rdv?.notes || ''}</textarea>
                </div>
                
                <div id="conflictsWarning" class="alert alert-warning" style="display: none; margin-top: 15px;">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span id="conflictsMessage"></span>
                </div>
                
                <input type="hidden" id="rdvId" value="${rdv?.id || ''}">
            </form>
            
            <style>
                .alert-warning {
                    background-color: #fff3cd;
                    border: 1px solid #ffeaa7;
                    border-radius: 5px;
                    padding: 10px 15px;
                    color: #856404;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .alert-warning i {
                    color: #f39c12;
                }
            </style>
            
            <script>
                // Afficher/masquer le champ raison d'annulation
                document.getElementById('rdvStatut').addEventListener('change', function() {
                    const annulationContainer = document.getElementById('annulationReasonContainer');
                    annulationContainer.style.display = this.value === 'annulé' ? 'block' : 'none';
                });
                
                // Vérifier les conflits de planning
                document.getElementById('rdvDateTime').addEventListener('change', checkConflicts);
                document.getElementById('rdvMedecin').addEventListener('change', checkConflicts);
                document.getElementById('rdvDuree').addEventListener('change', checkConflicts);
                
                function checkConflicts() {
                    // Cette fonction vérifierait les conflits de planning
                    // Pour l'instant, on simule
                    setTimeout(() => {
                        const conflictsWarning = document.getElementById('conflictsWarning');
                        const conflictsMessage = document.getElementById('conflictsMessage');
                        
                        // Simulation : 20% de chance de conflit
                        if (Math.random() < 0.2) {
                            conflictsWarning.style.display = 'flex';
                            conflictsMessage.textContent = 'Attention : Conflit de planning détecté avec un autre rendez-vous.';
                        } else {
                            conflictsWarning.style.display = 'none';
                        }
                    }, 500);
                }
                
                // Initialiser la vérification
                checkConflicts();
            </script>
        `;
    }
    
    saveRdv() {
        const rdvData = this.getRdvFormData();
        
        // Validation
        if (!rdvData.patientId || !rdvData.medecinId || !rdvData.dateHeure || 
            !rdvData.duree || !rdvData.type || !rdvData.motif || !rdvData.statut) {
            Utils.showNotification('Veuillez remplir tous les champs obligatoires', 'error');
            return;
        }
        
        // Vérifier les conflits de planning
        if (this.checkPlanningConflicts(rdvData)) {
            if (!confirm("Conflit de planning détecté. Voulez-vous quand même créer le rendez-vous ?")) {
                return;
            }
        }
        
        // Ajouter un ID
        rdvData.id = generateId();
        
        // Ajouter au tableau
        this.rendezvous.unshift(rdvData);
        
        // Mettre à jour l'affichage
        if (this.currentViewMode === 'list') {
            this.renderListView();
        } else {
            this.renderCalendarView();
        }
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Rendez-vous créé avec succès', 'success');
    }
    
    updateRdv(rdvId) {
        const rdvData = this.getRdvFormData();
        
        // Trouver l'index du RDV
        const index = this.rendezvous.findIndex(r => r.id === rdvId);
        if (index === -1) return;
        
        // Vérifier les conflits (sauf avec lui-même)
        const originalRdv = this.rendezvous[index];
        if (this.checkPlanningConflicts(rdvData, rdvId)) {
            if (!confirm("Conflit de planning détecté. Voulez-vous quand même modifier le rendez-vous ?")) {
                return;
            }
        }
        
        // Mettre à jour
        this.rendezvous[index] = {
            ...this.rendezvous[index],
            ...rdvData,
            id: rdvId // Garder le même ID
        };
        
        // Mettre à jour l'affichage
        if (this.currentViewMode === 'list') {
            this.renderListView();
        } else {
            this.renderCalendarView();
        }
        
        // Fermer le modal
        document.querySelector('.modal-close').click();
        
        Utils.showNotification('Rendez-vous modifié avec succès', 'success');
    }
    
    getRdvFormData() {
        return {
            patientId: parseInt(document.getElementById('rdvPatient').value),
            medecinId: parseInt(document.getElementById('rdvMedecin').value),
            dateHeure: document.getElementById('rdvDateTime').value,
            duree: parseInt(document.getElementById('rdvDuree').value),
            type: document.getElementById('rdvType').value,
            salle: document.getElementById('rdvSalle').value || null,
            motif: document.getElementById('rdvMotif').value,
            statut: document.getElementById('rdvStatut').value,
            raisonAnnulation: document.getElementById('rdvRaisonAnnulation')?.value || null,
            notes: document.getElementById('rdvNotes')?.value || null
        };
    }
    
    checkPlanningConflicts(newRdv, excludeRdvId = null) {
        const newStart = new Date(newRdv.dateHeure);
        const newEnd = new Date(newStart.getTime() + newRdv.duree * 60000);
        
        for (const rdv of this.rendezvous) {
            // Exclure le RDV en cours de modification
            if (excludeRdvId && rdv.id === excludeRdvId) continue;
            
            // Vérifier même médecin
            if (rdv.medecinId === newRdv.medecinId && rdv.statut !== 'annulé') {
                const rdvStart = new Date(rdv.dateHeure);
                const rdvEnd = new Date(rdvStart.getTime() + rdv.duree * 60000);
                
                // Vérifier chevauchement
                if (newStart < rdvEnd && newEnd > rdvStart) {
                    return true; // Conflit détecté
                }
            }
            
            // Vérifier même patient (optionnel)
            if (rdv.patientId === newRdv.patientId && rdv.statut !== 'annulé') {
                const rdvStart = new Date(rdv.dateHeure);
                const rdvEnd = new Date(rdvStart.getTime() + rdv.duree * 60000);
                
                if (newStart < rdvEnd && newEnd > rdvStart) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    confirmRdv(rdvId) {
        const rdv = this.rendezvous.find(r => r.id === rdvId);
        if (!rdv) return;
        
        rdv.statut = 'confirmé';
        
        if (this.currentViewMode === 'list') {
            this.renderListView();
        }
        
        Utils.showNotification('Rendez-vous confirmé', 'success');
    }
    
    cancelRdv(rdvId) {
        const rdv = this.rendezvous.find(r => r.id === rdvId);
        if (!rdv) return;
        
        const reason = prompt("Veuillez saisir la raison de l'annulation :");
        if (reason === null) return; // Annulé par l'utilisateur
        
        rdv.statut = 'annulé';
        rdv.raisonAnnulation = reason;
        
        if (this.currentViewMode === 'list') {
            this.renderListView();
        }
        
        Utils.showNotification('Rendez-vous annulé', 'warning');
    }
    
    confirmDelete(rdvId) {
        const rdv = this.rendezvous.find(r => r.id === rdvId);
        if (!rdv) return;
        
        const patient = hospitalData.patients.find(p => p.id === rdv.patientId);
        const medecin = hospitalData.medecins.find(m => m.id === rdv.medecinId);
        
        Utils.confirmDialog(
            `Êtes-vous sûr de vouloir supprimer le rendez-vous du ${Utils.formatDate(rdv.dateHeure, true)} ?\\n` +
            `Patient : ${patient ? patient.nom + ' ' + patient.prenom : 'Inconnu'}\\n` +
            `Médecin : ${medecin ? 'Dr. ' + medecin.nom + ' ' + medecin.prenom : 'Inconnu'}`,
            () => {
                this.deleteRdv(rdvId);
            }
        );
    }
    
    deleteRdv(rdvId) {
        this.rendezvous = this.rendezvous.filter(r => r.id !== rdvId);
        
        if (this.currentViewMode === 'list') {
            this.renderListView();
        } else {
            this.renderCalendarView();
        }
        
        Utils.showNotification('Rendez-vous supprimé avec succès', 'success');
    }
    
    showRdvDetails(rdvId) {
        const rdv = this.rendezvous.find(r => r.id === rdvId);
        if (!rdv) return;
        
        const patient = hospitalData.patients.find(p => p.id === rdv.patientId);
        const medecin = hospitalData.medecins.find(m => m.id === rdv.medecinId);
        const service = patient ? hospitalData.services.find(s => s.id === patient.serviceId) : null;
        
        const rdvDate = new Date(rdv.dateHeure);
        const endDate = new Date(rdvDate.getTime() + rdv.duree * 60000);
        const isPast = rdvDate < new Date();
        
        const detailsContent = `
            <div class="rdv-details">
                <div class="detail-header">
                    <h3>Rendez-vous ${rdv.type}</h3>
                    <span class="badge badge-${this.getStatusColor(rdv.statut)}">
                        ${Utils.capitalize(rdv.statut)}
                    </span>
                </div>
                
                <div class="detail-section">
                    <h4>Informations générales</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <strong>Date et heure:</strong>
                            <span>${Utils.formatDate(rdv.dateHeure, true)}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Durée:</strong>
                            <span>${rdv.duree} minutes (jusqu'à ${endDate.toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})})</span>
                        </div>
                        <div class="detail-item">
                            <strong>Salle:</strong>
                            <span>${rdv.salle || 'Non spécifiée'}</span>
                        </div>
                        <div class="detail-item">
                            <strong>Type:</strong>
                            <span class="badge ${rdv.type === 'Urgence' ? 'badge-danger' : 'badge-info'}">
                                ${rdv.type}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Patient</h4>
                    ${patient ? `
                        <div class="person-card">
                            <div class="person-avatar">
                                <i class="fas fa-user-injured"></i>
                            </div>
                            <div class="person-info">
                                <h5>${patient.nom} ${patient.prenom}</h5>
                                <p>
                                    ${patient.telephone ? Utils.formatPhone(patient.telephone) + ' • ' : ''}
                                    ${patient.email || ''}
                                </p>
                                <p>
                                    ${service ? service.nom + ' • ' : ''}
                                    ${patient.groupeSanguin ? 'Groupe ' + patient.groupeSanguin : ''}
                                </p>
                            </div>
                        </div>
                    ` : '<p>Patient inconnu</p>'}
                </div>
                
                <div class="detail-section">
                    <h4>Médecin</h4>
                    ${medecin ? `
                        <div class="person-card">
                            <div class="person-avatar">
                                <i class="fas fa-user-md"></i>
                            </div>
                            <div class="person-info">
                                <h5>Dr. ${medecin.nom} ${medecin.prenom}</h5>
                                <p>${medecin.specialite}</p>
                                <p>
                                    ${medecin.telephone ? Utils.formatPhone(medecin.telephone) + ' • ' : ''}
                                    ${medecin.email || ''}
                                </p>
                            </div>
                        </div>
                    ` : '<p>Médecin inconnu</p>'}
                </div>
                
                <div class="detail-section">
                    <h4>Motif</h4>
                    <p>${rdv.motif}</p>
                </div>
                
                ${rdv.notes ? `
                    <div class="detail-section">
                        <h4>Notes</h4>
                        <p>${rdv.notes}</p>
                    </div>
                ` : ''}
                
                ${rdv.raisonAnnulation ? `
                    <div class="detail-section">
                        <h4>Raison de l'annulation</h4>
                        <p class="text-danger">${rdv.raisonAnnulation}</p>
                    </div>
                ` : ''}
                
                ${!isPast && rdv.statut === 'confirmé' ? `
                    <div class="detail-section">
                        <h4>Actions</h4>
                        <div class="action-buttons">
                            <button class="btn-warning" id="cancelRdvBtn">
                                <i class="fas fa-times"></i> Annuler le RDV
                            </button>
                            <button class="btn-secondary" id="rescheduleRdvBtn">
                                <i class="fas fa-calendar-alt"></i> Reporter
                            </button>
                        </div>
                    </div>
                ` : ''}
            </div>
            
            <style>
                .person-card {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 15px;
                    background: #f8f9fa;
                    border-radius: 8px;
                    margin-bottom: 10px;
                }
                .person-avatar {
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
                .person-info h5 {
                    margin: 0 0 5px 0;
                    color: #2c3e50;
                }
                .person-info p {
                    margin: 0;
                    color: #7f8c8d;
                    font-size: 0.9rem;
                }
                .text-danger {
                    color: #e74c3c !important;
                }
                .action-buttons {
                    display: flex;
                    gap: 10px;
                    margin-top: 10px;
                }
            </style>
        `;
        
        Utils.openModal('Détails du rendez-vous', detailsContent, () => {
            document.querySelector('.modal-close').click();
        });
        
        // Ajouter les événements aux boutons d'action
        setTimeout(() => {
            document.getElementById('cancelRdvBtn')?.addEventListener('click', () => {
                document.querySelector('.modal-close').click();
                this.cancelRdv(rdvId);
            });
            
            document.getElementById('rescheduleRdvBtn')?.addEventListener('click', () => {
                document.querySelector('.modal-close').click();
                this.showRescheduleForm(rdvId);
            });
        }, 100);
        
        const submitBtn = document.querySelector('.modal-submit');
        submitBtn.textContent = 'Fermer';
    }
    
    showRescheduleForm(rdvId) {
        const rdv = this.rendezvous.find(r => r.id === rdvId);
        if (!rdv) return;
        
        // Formulaire simple pour reporter
        const formContent = `
            <form id="rescheduleForm">
                <div class="form-group">
                    <label for="newDateTime">Nouvelle date et heure *</label>
                    <input type="datetime-local" id="newDateTime" class="form-control" 
                           value="${rdv.dateHeure.slice(0, 16)}" required>
                </div>
                <div class="form-group">
                    <label for="rescheduleReason">Raison du report</label>
                    <textarea id="rescheduleReason" class="form-control" rows="2" 
                              placeholder="Pourquoi reporter ce rendez-vous ?"></textarea>
                </div>
            </form>
        `;
        
        Utils.openModal('Reporter le rendez-vous', formContent, () => {
            const newDateTime = document.getElementById('newDateTime').value;
            const reason = document.getElementById('rescheduleReason').value;
            
            if (!newDateTime) {
                Utils.showNotification('Veuillez saisir une nouvelle date', 'error');
                return;
            }
            
            // Créer un nouveau RDV reporté
            const newRdv = {
                ...rdv,
                id: generateId(),
                dateHeure: newDateTime,
                statut: 'reporté',
                notes: reason ? `Reporté : ${reason}\\n${rdv.notes || ''}` : `Reporté\\n${rdv.notes || ''}`
            };
            
            // Marquer l'ancien comme annulé
            rdv.statut = 'annulé';
            rdv.raisonAnnulation = reason || 'Reporté à une autre date';
            
            // Ajouter le nouveau
            this.rendezvous.unshift(newRdv);
            
            // Mettre à jour l'affichage
            if (this.currentViewMode === 'list') {
                this.renderListView();
            } else {
                this.renderCalendarView();
            }
            
            Utils.showNotification('Rendez-vous reporté avec succès', 'success');
        });
    }
    
    async loadDashboardView() {
        this.currentView = 'dashboard';
        const contentElement = document.getElementById('rendezvousContent');
        
        contentElement.innerHTML = `
            <div class="dashboard-rendezvous">
                <h2 class="dashboard-title">Dashboard Rendez-vous</h2>
                
                <!-- Cartes KPI -->
                <div class="kpi-container" id="rdvKPIContainer">
                    <!-- Les cartes seront générées par JavaScript -->
                </div>
                
                <!-- Graphiques -->
                <div class="charts-container">
                    <div class="chart-card">
                        <h3>Évolution des RDV (30 jours)</h3>
                        <div class="chart-wrapper">
                            <canvas id="rdvLineChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Répartition par type</h3>
                        <div class="chart-wrapper">
                            <canvas id="rdvPieChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>RDV par statut</h3>
                        <div class="chart-wrapper">
                            <canvas id="rdvDonutChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>RDV par médecin (Top 5)</h3>
                        <div class="chart-wrapper">
                            <canvas id="rdvBarChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="chart-card">
                        <h3>Distribution des durées</h3>
                        <div class="chart-wrapper">
                            <canvas id="rdvBoxChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Charger les KPI et graphiques
        await this.loadRdvKPIs();
        this.createCharts();
    }
    
    async loadRdvKPIs() {
        const kpiContainer = document.getElementById('rdvKPIContainer');
        if (!kpiContainer) return;
        
        // Calculer les KPI
        const totalRDV = this.rendezvous.length;
        const today = new Date().toISOString().split('T')[0];
        const todayRDV = this.rendezvous.filter(r => r.dateHeure.split('T')[0] === today).length;
        const confirmedRDV = this.rendezvous.filter(r => r.statut === 'confirmé').length;
        const upcomingRDV = this.rendezvous.filter(r => {
            const rdvDate = new Date(r.dateHeure);
            return rdvDate > new Date() && r.statut === 'confirmé';
        }).length;
        
        kpiContainer.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #3498db;">
                    <i class="fas fa-calendar-alt"></i>
                </div>
                <div class="kpi-content">
                    <h3>RDV Totaux</h3>
                    <div class="kpi-value">${totalRDV}</div>
                    <div class="kpi-change">${confirmedRDV} confirmés</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #27ae60;">
                    <i class="fas fa-calendar-day"></i>
                </div>
                <div class="kpi-content">
                    <h3>RDV Aujourd'hui</h3>
                    <div class="kpi-value">${todayRDV}</div>
                    <div class="kpi-change">${upcomingRDV} à venir</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #e74c3c;">
                    <i class="fas fa-user-md"></i>
                </div>
                <div class="kpi-content">
                    <h3>Médecins occupés</h3>
                    <div class="kpi-value">${this.getBusyDoctorsCount()}</div>
                    <div class="kpi-change">aujourd'hui</div>
                </div>
            </div>
            
            <div class="kpi-card">
                <div class="kpi-icon" style="background: #9b59b6;">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="kpi-content">
                    <h3>Taux d'occupation</h3>
                    <div class="kpi-value">${this.calculateOccupationRate()}%</div>
                    <div class="kpi-change">des créneaux</div>
                </div>
            </div>
        `;
    }
    
    getBusyDoctorsCount() {
        const today = new Date().toISOString().split('T')[0];
        const todayRDV = this.rendezvous.filter(r => r.dateHeure.split('T')[0] === today);
        const doctorIds = [...new Set(todayRDV.map(r => r.medecinId))];
        return doctorIds.length;
    }
    
    calculateOccupationRate() {
        // Simuler un taux d'occupation
        const totalSlots = 8 * 5; // 8h par jour, 5 jours
        const occupiedSlots = Math.min(this.rendezvous.filter(r => r.statut === 'confirmé').length, totalSlots);
        return Math.round((occupiedSlots / totalSlots) * 100);
    }
    
    createCharts() {
        // Graphique 1: Line Chart - Évolution sur 30 jours
        const lineCtx = document.getElementById('rdvLineChart')?.getContext('2d');
        if (lineCtx) {
            // Générer des données pour les 30 derniers jours
            const labels = [];
            const dataConfirmed = [];
            const dataCancelled = [];
            
            for (let i = 29; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];
                
                labels.push(`${date.getDate()}/${date.getMonth() + 1}`);
                
                const rdvForDay = this.rendezvous.filter(r => r.dateHeure.split('T')[0] === dateStr);
                dataConfirmed.push(rdvForDay.filter(r => r.statut === 'confirmé').length);
                dataCancelled.push(rdvForDay.filter(r => r.statut === 'annulé').length);
            }
            
            new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: 'Confirmés',
                            data: dataConfirmed,
                            borderColor: '#27ae60',
                            backgroundColor: 'rgba(39, 174, 96, 0.1)',
                            fill: true
                        },
                        {
                            label: 'Annulés',
                            data: dataCancelled,
                            borderColor: '#e74c3c',
                            backgroundColor: 'rgba(231, 76, 60, 0.1)',
                            fill: true
                        }
                    ]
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
        
        // Graphique 2: Pie Chart - Répartition par type
        const pieCtx = document.getElementById('rdvPieChart')?.getContext('2d');
        if (pieCtx) {
            const types = {};
            this.rendezvous.forEach(rdv => {
                types[rdv.type] = (types[rdv.type] || 0) + 1;
            });
            
            new Chart(pieCtx, {
                type: 'pie',
                data: {
                    labels: Object.keys(types),
                    datasets: [{
                        data: Object.values(types),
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
        
        // Graphique 3: Donut Chart - RDV par statut
        const donutCtx = document.getElementById('rdvDonutChart')?.getContext('2d');
        if (donutCtx) {
            const statuts = {
                'confirmé': this.rendezvous.filter(r => r.statut === 'confirmé').length,
                'en attente': this.rendezvous.filter(r => r.statut === 'en attente').length,
                'annulé': this.rendezvous.filter(r => r.statut === 'annulé').length,
                'reporté': this.rendezvous.filter(r => r.statut === 'reporté').length
            };
            
            new Chart(donutCtx, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(statuts).map(s => Utils.capitalize(s)),
                    datasets: [{
                        data: Object.values(statuts),
                        backgroundColor: ['#27ae60', '#f39c12', '#e74c3c', '#3498db'],
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '60%'
                }
            });
        }
        
        // Graphique 4: Bar Chart - Top 5 médecins par nombre de RDV
        const barCtx = document.getElementById('rdvBarChart')?.getContext('2d');
        if (barCtx) {
            const medecinRDVCount = {};
            this.rendezvous.forEach(rdv => {
                medecinRDVCount[rdv.medecinId] = (medecinRDVCount[rdv.medecinId] || 0) + 1;
            });
            
            const topMedecins = Object.entries(medecinRDVCount)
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
                        label: 'Nombre de RDV',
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
        
        // Graphique 5: Box Chart - Distribution des durées
        const boxCtx = document.getElementById('rdvBoxChart')?.getContext('2d');
        if (boxCtx) {
            // Pour un vrai box chart, on aurait besoin de Chart.js avec le plugin boxplot
            // Ici, on fait un bar chart simple pour les durées
            const durees = this.rendezvous.map(r => r.duree);
            const dureeGroups = {
                '15min': durees.filter(d => d === 15).length,
                '30min': durees.filter(d => d === 30).length,
                '45min': durees.filter(d => d === 45).length,
                '60min': durees.filter(d => d === 60).length,
                '90min+': durees.filter(d => d >= 90).length
            };
            
            new Chart(boxCtx, {
                type: 'bar',
                data: {
                    labels: Object.keys(dureeGroups),
                    datasets: [{
                        label: 'Nombre de RDV',
                        data: Object.values(dureeGroups),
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
    window.rendezvousCRUD = new RendezvousCRUD();
});
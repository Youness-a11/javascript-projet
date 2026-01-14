class Dashboard {
    constructor() {
        this.charts = {};
        this.init();
    }
    
    async init() {
        await this.loadDashboard();
    }
    
    async loadDashboard() {
        const dashboardSection = document.getElementById('dashboardContent');
        if (!dashboardSection) return;
        
        dashboardSection.innerHTML = `
            <div class="dashboard-overview">
                <!-- Bienvenue et résumé -->
                <div class="welcome-card">
                    <div class="welcome-content">
                        <h2><i class="fas fa-hospital"></i> Bienvenue à l'Hôpital Général</h2>
                        <p class="welcome-text">Tableau de bord de gestion hospitalière</p>
                        <div class="welcome-stats">
                            <div class="welcome-stat">
                                <i class="fas fa-user-injured"></i>
                                <span>${hospitalData.patients.length} Patients</span>
                            </div>
                            <div class="welcome-stat">
                                <i class="fas fa-user-md"></i>
                                <span>${hospitalData.medecins.length} Médecins</span>
                            </div>
                            <div class="welcome-stat">
                                <i class="fas fa-calendar-alt"></i>
                                <span>${hospitalData.rendezvous.length} RDV aujourd'hui</span>
                            </div>
                            <div class="welcome-stat">
                                <i class="fas fa-clinic-medical"></i>
                                <span>${hospitalData.services.length} Services</span>
                            </div>
                            <div class="welcome-stat" id="welcomeWeather">
                                <i class="fas fa-cloud-sun"></i>
                                <span>Chargement météo...</span>
                            </div>
                        </div>
                    </div>
                    <div class="welcome-actions">
                        <button class="btn-primary" id="quickAddPatient">
                            <i class="fas fa-plus"></i> Nouveau patient
                        </button>
                        <button class="btn-secondary" id="quickAddRdv">
                            <i class="fas fa-calendar-plus"></i> Nouveau RDV
                        </button>
                    </div>
                </div>
                
                <!-- Cartes KPI Globales -->
                <div class="section-title">
                    <h3><i class="fas fa-chart-line"></i> Indicateurs Clés</h3>
                    <div class="time-filter">
                        <select id="dashboardTimeFilter" class="filter-select">
                            <option value="today">Aujourd'hui</option>
                            <option value="week" selected>Cette semaine</option>
                            <option value="month">Ce mois</option>
                            <option value="year">Cette année</option>
                        </select>
                    </div>
                </div>
                
                <div class="kpi-container" id="globalKPIContainer">
                    <!-- Les cartes KPI seront générées par JavaScript -->
                </div>
                
                <!-- Graphiques Principaux -->
                <div class="section-title">
                    <h3><i class="fas fa-chart-bar"></i> Statistiques Globales</h3>
                </div>
                
                <div class="charts-grid">
                    <!-- Graphique 1 -->
                    <div class="chart-card large">
                        <div class="chart-header">
                            <h4>Activité hospitalière - 30 jours</h4>
                            <div class="chart-legend">
                                <span class="legend-item"><span class="legend-color admissions"></span> Admissions</span>
                                <span class="legend-item"><span class="legend-color sorties"></span> Sorties</span>
                            </div>
                        </div>
                        <div class="chart-wrapper">
                            <canvas id="activityChart"></canvas>
                        </div>
                    </div>
                    
                    <!-- Graphique 2 -->
                    <div class="chart-card medium">
                        <div class="chart-header">
                            <h4>Patients par service</h4>
                        </div>
                        <div class="chart-wrapper">
                            <canvas id="patientsServiceChart"></canvas>
                        </div>
                    </div>
                    
                    <!-- Graphique 3 -->
                    <div class="chart-card medium">
                        <div class="chart-header">
                            <h4>Occupation des lits</h4>
                        </div>
                        <div class="chart-wrapper">
                            <canvas id="bedOccupancyChart"></canvas>
                        </div>
                    </div>
                    
                    <!-- Graphique 4 -->
                    <div class="chart-card large">
                        <div class="chart-header">
                            <h4>RDV par type et statut</h4>
                        </div>
                        <div class="chart-wrapper">
                            <canvas id="rdvStatusChart"></canvas>
                        </div>
                    </div>
                    
                    <!-- Graphique 5 -->
                    <div class="chart-card">
                        <div class="chart-header">
                            <h4>Prescriptions par statut</h4>
                        </div>
                        <div class="chart-wrapper">
                            <canvas id="prescriptionsChart"></canvas>
                        </div>
                    </div>
                </div>
                
                <!-- Activités Récentes et Alertes -->
                <div class="dashboard-bottom">
                    <div class="recent-activities">
                        <div class="section-title">
                            <h3><i class="fas fa-history"></i> Activités Récentes</h3>
                            <button class="btn-icon" id="refreshActivities">
                                <i class="fas fa-sync-alt"></i>
                            </button>
                        </div>
                        <div class="activities-list" id="activitiesList">
                            <!-- Activités chargées dynamiquement -->
                        </div>
                    </div>
                    
                    <div class="alerts-section">
                        <div class="section-title">
                            <h3><i class="fas fa-exclamation-triangle"></i> Alertes et Rappels</h3>
                        </div>
                        <div class="alerts-list" id="alertsList">
                            <!-- Alertes chargées dynamiquement -->
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Charger les données
        await this.loadGlobalKPIs();
        await this.loadRecentActivities();
        await this.loadAlerts();
        await this.loadWeather(); // Charger la météo depuis l'API
        
        // Créer les graphiques
        this.createCharts();
        
        // Configurer les événements
        this.setupEventListeners();
    }
    
    async loadGlobalKPIs() {
        const kpiContainer = document.getElementById('globalKPIContainer');
        if (!kpiContainer) return;
        
        // Calculer les KPI
        const today = new Date().toISOString().split('T')[0];
        
        // Patients
        const totalPatients = hospitalData.patients.length;
        const hospitalizedPatients = hospitalData.patients.filter(p => p.statut === 'hospitalisé').length;
        const newPatientsToday = hospitalData.patients.filter(p => p.dateAdmission === today).length;
        
        // Médecins
        const totalDoctors = hospitalData.medecins.length;
        const activeDoctors = hospitalData.medecins.filter(m => m.statut === 'actif').length;
        
        // RDV
        const totalRDV = hospitalData.rendezvous.length;
        const todayRDV = hospitalData.rendezvous.filter(r => r.dateHeure.split('T')[0] === today).length;
        const confirmedRDV = hospitalData.rendezvous.filter(r => r.statut === 'confirmé').length;
        
        // Services
        const totalServices = hospitalData.services.length;
        const totalBeds = hospitalData.services.reduce((sum, s) => sum + s.nombreLits, 0);
        const availableBeds = hospitalData.services.reduce((sum, s) => sum + s.litsDisponibles, 0);
        const occupancyRate = totalBeds > 0 ? Math.round(((totalBeds - availableBeds) / totalBeds) * 100) : 0;
        
        // Prescriptions
        const totalPrescriptions = hospitalData.prescriptions.length;
        const activePrescriptions = hospitalData.prescriptions.filter(p => p.statut === 'actif').length;
        
        kpiContainer.innerHTML = `
            <!-- Carte 1 : Patients -->
            <div class="kpi-card">
                <div class="kpi-icon" style="background: linear-gradient(135deg, #3498db, #2980b9);">
                    <i class="fas fa-user-injured"></i>
                </div>
                <div class="kpi-content">
                    <h3>Patients</h3>
                    <div class="kpi-value">${totalPatients}</div>
                    <div class="kpi-details">
                        <div class="kpi-detail">
                            <span class="detail-label">Hospitalisés:</span>
                            <span class="detail-value">${hospitalizedPatients}</span>
                        </div>
                        <div class="kpi-detail">
                            <span class="detail-label">Nouveaux:</span>
                            <span class="detail-value">${newPatientsToday} aujourd'hui</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Carte 2 : Médecins -->
            <div class="kpi-card">
                <div class="kpi-icon" style="background: linear-gradient(135deg, #2ecc71, #27ae60);">
                    <i class="fas fa-user-md"></i>
                </div>
                <div class="kpi-content">
                    <h3>Médecins</h3>
                    <div class="kpi-value">${totalDoctors}</div>
                    <div class="kpi-details">
                        <div class="kpi-detail">
                            <span class="detail-label">Actifs:</span>
                            <span class="detail-value">${activeDoctors}</span>
                        </div>
                        <div class="kpi-detail">
                            <span class="detail-label">Disponibles:</span>
                            <span class="detail-value">${Math.floor(activeDoctors * 0.8)} aujourd'hui</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Carte 3 : Rendez-vous -->
            <div class="kpi-card">
                <div class="kpi-icon" style="background: linear-gradient(135deg, #e74c3c, #c0392b);">
                    <i class="fas fa-calendar-alt"></i>
                </div>
                <div class="kpi-content">
                    <h3>Rendez-vous</h3>
                    <div class="kpi-value">${todayRDV}</div>
                    <div class="kpi-details">
                        <div class="kpi-detail">
                            <span class="detail-label">Aujourd'hui:</span>
                            <span class="detail-value">${todayRDV}</span>
                        </div>
                        <div class="kpi-detail">
                            <span class="detail-label">Confirmés:</span>
                            <span class="detail-value">${confirmedRDV} / ${totalRDV}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Carte 4 : Occupation -->
            <div class="kpi-card">
                <div class="kpi-icon" style="background: linear-gradient(135deg, #9b59b6, #8e44ad);">
                    <i class="fas fa-bed"></i>
                </div>
                <div class="kpi-content">
                    <h3>Occupation</h3>
                    <div class="kpi-value">${occupancyRate}%</div>
                    <div class="kpi-details">
                        <div class="kpi-detail">
                            <span class="detail-label">Lits:</span>
                            <span class="detail-value">${availableBeds}/${totalBeds}</span>
                        </div>
                        <div class="kpi-detail">
                            <span class="detail-label">Services:</span>
                            <span class="detail-value">${totalServices}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Carte 5 : Prescriptions -->
            <div class="kpi-card">
                <div class="kpi-icon" style="background: linear-gradient(135deg, #f39c12, #d35400);">
                    <i class="fas fa-prescription-bottle"></i>
                </div>
                <div class="kpi-content">
                    <h3>Prescriptions</h3>
                    <div class="kpi-value">${activePrescriptions}</div>
                    <div class="kpi-details">
                        <div class="kpi-detail">
                            <span class="detail-label">Actives:</span>
                            <span class="detail-value">${activePrescriptions}</span>
                        </div>
                        <div class="kpi-detail">
                            <span class="detail-label">Total:</span>
                            <span class="detail-value">${totalPrescriptions}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Carte 6 : Satisfaction -->
            <div class="kpi-card">
                <div class="kpi-icon" style="background: linear-gradient(135deg, #1abc9c, #16a085);">
                    <i class="fas fa-star"></i>
                </div>
                <div class="kpi-content">
                    <h3>Satisfaction</h3>
                    <div class="kpi-value">4.7/5</div>
                    <div class="kpi-details">
                        <div class="kpi-detail">
                            <span class="detail-label">Taux:</span>
                            <span class="detail-value">94%</span>
                        </div>
                        <div class="kpi-detail">
                            <span class="detail-label">Avis:</span>
                            <span class="detail-value">156 ce mois</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Carte 7 : Météo (chargée dynamiquement) -->
            <div class="kpi-card" id="weatherCard">
                <div class="kpi-icon" style="background: linear-gradient(135deg, #3498db, #2980b9);">
                    <i class="fas fa-cloud-sun" id="weatherIcon"></i>
                </div>
                <div class="kpi-content">
                    <h3>Météo</h3>
                    <div class="kpi-value" id="weatherTemp">--°C</div>
                    <div class="kpi-details" id="weatherDetails">
                        <div class="kpi-detail">
                            <span class="detail-label">Chargement...</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * CHARGER LA MÉTÉO DEPUIS L'API
     * Cette méthode utilise l'API WeatherAPI que nous avons créée
     */
    async loadWeather() {
        // Vérifier que l'API est disponible
        if (!window.weatherAPI) {
            console.error('WeatherAPI non disponible');
            return;
        }

        try {
            // Afficher un état de chargement
            const weatherCard = document.getElementById('weatherCard');
            const weatherTemp = document.getElementById('weatherTemp');
            const weatherDetails = document.getElementById('weatherDetails');
            const weatherIcon = document.getElementById('weatherIcon');

            if (weatherTemp) weatherTemp.textContent = 'Chargement...';
            if (weatherDetails) weatherDetails.innerHTML = '<div class="kpi-detail"><span class="detail-label">Récupération des données...</span></div>';

            // Appeler l'API pour obtenir la météo
            const weatherData = await window.weatherAPI.getWeather();

            // Mettre à jour l'affichage avec les données reçues
            if (weatherData && !weatherData.error) {
                // Température
                if (weatherTemp) {
                    weatherTemp.textContent = `${weatherData.temperature}°C`;
                }

                // Détails (description, humidité, vent)
                if (weatherDetails) {
                    weatherDetails.innerHTML = `
                        <div class="kpi-detail">
                            <span class="detail-label">Conditions:</span>
                            <span class="detail-value">${weatherData.description}</span>
                        </div>
                        <div class="kpi-detail">
                            <span class="detail-label">Humidité:</span>
                            <span class="detail-value">${weatherData.humidity}%</span>
                        </div>
                        <div class="kpi-detail">
                            <span class="detail-label">Vent:</span>
                            <span class="detail-value">${weatherData.windSpeed} km/h</span>
                        </div>
                    `;
                }

                // Icône météo
                if (weatherIcon) {
                    weatherIcon.className = `fas ${weatherData.icon}`;
                }

                // Mettre à jour aussi le widget dans la carte de bienvenue
                const welcomeWeather = document.getElementById('welcomeWeather');
                if (welcomeWeather) {
                    welcomeWeather.innerHTML = `
                        <i class="fas ${weatherData.icon}"></i>
                        <span>${weatherData.temperature}°C - ${weatherData.description}</span>
                    `;
                }
            } else {
                // En cas d'erreur
                if (weatherTemp) weatherTemp.textContent = 'N/A';
                if (weatherDetails) {
                    weatherDetails.innerHTML = '<div class="kpi-detail"><span class="detail-label">Données non disponibles</span></div>';
                }
                const welcomeWeather = document.getElementById('welcomeWeather');
                if (welcomeWeather) {
                    welcomeWeather.innerHTML = `
                        <i class="fas fa-question-circle"></i>
                        <span>Météo non disponible</span>
                    `;
                }
            }
        } catch (error) {
            console.error('Erreur lors du chargement de la météo:', error);
            // En cas d'erreur, on laisse l'affichage par défaut
        }
    }
    
    createCharts() {
        this.createActivityChart();
        this.createPatientsServiceChart();
        this.createBedOccupancyChart();
        this.createRdvStatusChart();
        this.createPrescriptionsChart();
    }
    
    createActivityChart() {
        const ctx = document.getElementById('activityChart')?.getContext('2d');
        if (!ctx) return;
        
        // Générer des données pour les 30 derniers jours
        const labels = [];
        const admissionsData = [];
        const sortiesData = [];
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            labels.push(`${date.getDate()}/${date.getMonth() + 1}`);
            
            // Simuler des données
            admissionsData.push(Math.floor(Math.random() * 10) + 5);
            sortiesData.push(Math.floor(Math.random() * 8) + 3);
        }
        
        this.charts.activityChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Admissions',
                        data: admissionsData,
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Sorties',
                        data: sortiesData,
                        borderColor: '#2ecc71',
                        backgroundColor: 'rgba(46, 204, 113, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Nombre de patients'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'nearest'
                }
            }
        });
    }
    
    createPatientsServiceChart() {
        const ctx = document.getElementById('patientsServiceChart')?.getContext('2d');
        if (!ctx) return;
        
        // Calculer les patients par service
        const servicesWithPatients = hospitalData.services.map(service => {
            const patientsCount = hospitalData.patients.filter(p => p.serviceId === service.id).length;
            return {
                service: service.nom,
                patients: patientsCount
            };
        }).filter(s => s.patients > 0);
        
        // Trier et prendre les 8 premiers
        const topServices = servicesWithPatients.sort((a, b) => b.patients - a.patients).slice(0, 8);
        
        // Couleurs pour les services
        const colors = [
            '#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6',
            '#1abc9c', '#34495e', '#d35400'
        ];
        
        this.charts.patientsServiceChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: topServices.map(s => s.service),
                datasets: [{
                    data: topServices.map(s => s.patients),
                    backgroundColor: colors.slice(0, topServices.length),
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            boxWidth: 12,
                            padding: 15
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} patients (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    createBedOccupancyChart() {
        const ctx = document.getElementById('bedOccupancyChart')?.getContext('2d');
        if (!ctx) return;
        
        // Services avec lits
        const servicesWithBeds = hospitalData.services.filter(s => s.nombreLits > 0);
        
        this.charts.bedOccupancyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: servicesWithBeds.map(s => s.nom),
                datasets: [{
                    label: 'Taux d\'occupation (%)',
                    data: servicesWithBeds.map(s => {
                        const occupied = s.nombreLits - s.litsDisponibles;
                        return Math.round((occupied / s.nombreLits) * 100);
                    }),
                    backgroundColor: servicesWithBeds.map(s => {
                        const occupied = s.nombreLits - s.litsDisponibles;
                        const rate = occupied / s.nombreLits;
                        return rate > 0.8 ? '#e74c3c' : 
                               rate > 0.5 ? '#f39c12' : '#2ecc71';
                    }),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Taux d\'occupation (%)'
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const service = servicesWithBeds[context.dataIndex];
                                const occupied = service.nombreLits - service.litsDisponibles;
                                return `${context.raw}% (${occupied}/${service.nombreLits} lits)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    createRdvStatusChart() {
        const ctx = document.getElementById('rdvStatusChart')?.getContext('2d');
        if (!ctx) return;
        
        // RDV par type et statut
        const types = [...new Set(hospitalData.rendezvous.map(r => r.type))];
        const statuses = ['confirmé', 'en attente', 'annulé', 'reporté'];
        
        // Préparer les données
        const datasets = types.map((type, typeIndex) => {
            const data = statuses.map(status => {
                return hospitalData.rendezvous.filter(r => r.type === type && r.statut === status).length;
            });
            
            const colors = ['#2ecc71', '#f39c12', '#e74c3c', '#3498db'];
            
            return {
                label: type,
                data: data,
                backgroundColor: colors[typeIndex % colors.length] + '80', // 50% d'opacité
                borderColor: colors[typeIndex % colors.length],
                borderWidth: 1
            };
        });
        
        this.charts.rdvStatusChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: statuses.map(s => Utils.capitalize(s)),
                datasets: datasets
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
                        },
                        stacked: true
                    },
                    x: {
                        stacked: true
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                    }
                }
            }
        });
    }
    
    createPrescriptionsChart() {
        const ctx = document.getElementById('prescriptionsChart')?.getContext('2d');
        if (!ctx) return;
        
        // Prescriptions par statut
        const statuses = ['actif', 'terminé', 'annulé', 'suspendu'];
        const data = statuses.map(status => {
            return hospitalData.prescriptions.filter(p => p.statut === status).length;
        });
        
        const colors = {
            'actif': '#2ecc71',
            'terminé': '#3498db',
            'annulé': '#e74c3c',
            'suspendu': '#f39c12'
        };
        
        this.charts.prescriptionsChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: statuses.map(s => Utils.capitalize(s)),
                datasets: [{
                    data: data,
                    backgroundColor: statuses.map(s => colors[s]),
                    borderWidth: 2,
                    borderColor: '#fff'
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
    
    async loadRecentActivities() {
        const activitiesList = document.getElementById('activitiesList');
        if (!activitiesList) return;
        
        // Générer des activités récentes
        const activities = [
            { 
                user: 'Dr. Martin', 
                action: 'a créé une nouvelle prescription', 
                target: 'Amiodarone 200mg',
                time: 'Il y a 10 minutes',
                type: 'success',
                icon: 'fa-prescription-bottle'
            },
            { 
                user: 'Infirmière Dupont', 
                action: 'a mis à jour les observations', 
                target: 'Patient: Marie Curie',
                time: 'Il y a 30 minutes',
                type: 'info',
                icon: 'fa-notes-medical'
            },
            { 
                user: 'Admin', 
                action: 'a ajouté un nouveau médecin', 
                target: 'Dr. Laurent Simon',
                time: 'Il y a 1 heure',
                type: 'success',
                icon: 'fa-user-md'
            },
            { 
                user: 'Système', 
                action: 'Sauvegarde automatique effectuée', 
                target: '',
                time: 'Il y a 2 heures',
                type: 'info',
                icon: 'fa-database'
            },
            { 
                user: 'Dr. Leroy', 
                action: 'a annulé un rendez-vous', 
                target: 'RDV #154 - Urgences',
                time: 'Il y a 3 heures',
                type: 'danger',
                icon: 'fa-calendar-times'
            },
            { 
                user: 'Laboratoire', 
                action: 'Nouveaux résultats d\'analyses', 
                target: 'Patient: Jean Dupont',
                time: 'Il y a 4 heures',
                type: 'warning',
                icon: 'fa-flask'
            },
            { 
                user: 'Radiologie', 
                action: 'Scanner terminé', 
                target: 'Patient: Sophie Martin',
                time: 'Il y a 5 heures',
                type: 'success',
                icon: 'fa-x-ray'
            },
            { 
                user: 'Pharmacie', 
                action: 'Médicaments délivrés', 
                target: 'Prescription #45',
                time: 'Il y a 6 heures',
                type: 'success',
                icon: 'fa-pills'
            }
        ];
        
        activitiesList.innerHTML = activities.map(activity => `
            <div class="activity-item ${activity.type}">
                <div class="activity-icon">
                    <i class="fas ${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-header">
                        <strong>${activity.user}</strong>
                        <span class="activity-time">${activity.time}</span>
                    </div>
                    <p class="activity-text">
                        ${activity.action}
                        ${activity.target ? `<span class="activity-target">${activity.target}</span>` : ''}
                    </p>
                </div>
            </div>
        `).join('');
    }
    
    async loadAlerts() {
        const alertsList = document.getElementById('alertsList');
        if (!alertsList) return;
        
        // Générer des alertes
        const alerts = [
            {
                type: 'danger',
                icon: 'fa-exclamation-circle',
                title: 'Lits critiques',
                message: 'Urgences: seulement 2 lits disponibles',
                time: 'Maintenant'
            },
            {
                type: 'warning',
                icon: 'fa-clock',
                title: 'Prescriptions à renouveler',
                message: '5 prescriptions expirent aujourd\'hui',
                time: 'Dans 4 heures'
            },
            {
                type: 'info',
                icon: 'fa-calendar',
                title: 'RDV en attente',
                message: '12 rendez-vous nécessitent confirmation',
                time: 'Demain matin'
            },
            {
                type: 'warning',
                icon: 'fa-user-md',
                title: 'Médecin indisponible',
                message: 'Dr. Martin en congé jusqu\'à vendredi',
                time: 'Jusqu\'au 15/02'
            },
            {
                type: 'info',
                icon: 'fa-prescription-bottle',
                title: 'Stock de médicaments',
                message: 'Paracétamol: stock faible (50 unités)',
                time: 'À réapprovisionner'
            }
        ];
        
        alertsList.innerHTML = alerts.map(alert => `
            <div class="alert-item ${alert.type}">
                <div class="alert-icon">
                    <i class="fas ${alert.icon}"></i>
                </div>
                <div class="alert-content">
                    <div class="alert-header">
                        <strong>${alert.title}</strong>
                        <span class="alert-time">${alert.time}</span>
                    </div>
                    <p class="alert-message">${alert.message}</p>
                </div>
                <button class="alert-action">
                    <i class="fas fa-ellipsis-v"></i>
                </button>
            </div>
        `).join('');
    }
    
    setupEventListeners() {
        // Bouton d'actualisation des activités
        document.getElementById('refreshActivities')?.addEventListener('click', () => {
            this.loadRecentActivities();
            Utils.showNotification('Activités actualisées', 'success');
        });
        
        // Filtre temporel
        document.getElementById('dashboardTimeFilter')?.addEventListener('change', (e) => {
            // Ici, on pourrait recharger les données avec le nouveau filtre
            Utils.showNotification(`Filtre appliqué: ${e.target.value}`, 'info');
        });
        
        // Boutons d'action rapide
        document.getElementById('quickAddPatient')?.addEventListener('click', () => {
            // Naviguer vers la section patients et ouvrir le formulaire
            window.navigation?.switchSection('patients');
            setTimeout(() => {
                document.getElementById('addPatientBtn')?.click();
            }, 300);
        });
        
        document.getElementById('quickAddRdv')?.addEventListener('click', () => {
            // Naviguer vers la section rendez-vous et ouvrir le formulaire
            window.navigation?.switchSection('rendezvous');
            setTimeout(() => {
                document.getElementById('addRendezvousBtn')?.click();
            }, 300);
        });
    }
    
    // Méthode pour rafraîchir le dashboard
    async refresh() {
        await this.loadGlobalKPIs();
        await this.loadRecentActivities();
        await this.loadAlerts();
        
        // Mettre à jour les graphiques
        Object.keys(this.charts).forEach(chartName => {
            if (this.charts[chartName]) {
                this.charts[chartName].destroy();
            }
        });
        
        this.createCharts();
        
        Utils.showNotification('Dashboard actualisé', 'success');
    }
}

// Initialiser quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new Dashboard();
});

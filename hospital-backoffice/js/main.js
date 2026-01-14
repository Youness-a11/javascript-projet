// Navigation principale
class Navigation {
    constructor() {
        this.currentSection = 'dashboard';
        this.currentMode = 'crud'; // 'crud' ou 'dashboard'
        this.init();
    }
    
    init() {
        this.setupNavigation();
        this.setupThemeToggle();
        this.loadInitialSection();
    }
    
    setupNavigation() {
        // Navigation sidebar
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.switchSection(section);
                
                // Mettre à jour la classe active
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
            });
        });
        
        // Boutons dashboard pour chaque section
        this.setupDashboardButtons();
    }
    
    setupDashboardButtons() {
        // Patients
        document.getElementById('patientsDashboardBtn')?.addEventListener('click', () => {
            this.switchToDashboard('patients');
        });
        
        // Médecins
        document.getElementById('medecinsDashboardBtn')?.addEventListener('click', () => {
            this.switchToDashboard('medecins');
        });
        
        // Rendez-vous
        document.getElementById('rendezvousDashboardBtn')?.addEventListener('click', () => {
            this.switchToDashboard('rendezvous');
        });
        
        // Prescriptions
        document.getElementById('prescriptionsDashboardBtn')?.addEventListener('click', () => {
            this.switchToDashboard('prescriptions');
        });
        
        // Services
        document.getElementById('servicesDashboardBtn')?.addEventListener('click', () => {
            this.switchToDashboard('services');
        });
    }
    
    setupThemeToggle() {
        const themeToggle = document.querySelector('.btn-theme-toggle');
        themeToggle?.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const icon = themeToggle.querySelector('i');
            if (document.body.classList.contains('dark-mode')) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        });
    }
    
    async switchSection(section) {
        // Cacher toutes les sections
        document.querySelectorAll('.content-section').forEach(s => {
            s.classList.remove('active');
        });
        
        // Afficher la section demandée
        const targetSection = document.getElementById(section);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = section;
            
            // Mettre à jour le breadcrumb
            this.updateBreadcrumb(section);
            
            // Charger le contenu
            await this.loadSectionContent(section);
        }
    }
    
    async loadSectionContent(section) {
        const contentElement = document.getElementById(`${section}Content`);
        if (!contentElement) return;
        
        // Par défaut, charger le CRUD
        this.currentMode = 'crud';
        await this.loadCRUD(section);
    }
    
    async loadCRUD(section) {
        const contentElement = document.getElementById(`${section}Content`);
        
        // Selon la section, charger le bon CRUD
        switch(section) {
            case 'patients':
                await window.patientCRUD?.loadCRUDView();
                break;
            case 'medecins':
                await window.medecinCRUD?.loadCRUDView();
                break;
            case 'rendezvous':
                await window.rendezvousCRUD?.loadCRUDView();
                break;
            case 'prescriptions':
                await window.prescriptionCRUD?.loadCRUDView();
                break;
            case 'services':
                await window.serviceCRUD?.loadCRUDView();
                break;
            case 'dashboard':
                await window.dashboard?.init();
                break;
        }
    }
    
    async switchToDashboard(section) {
        this.currentMode = 'dashboard';
        const contentElement = document.getElementById(`${section}Content`);
        
        // Charger le dashboard spécifique
        switch(section) {
            case 'patients':
                await window.patientCRUD?.loadDashboardView();
                break;
            case 'medecins':
                await window.medecinCRUD?.loadDashboardView();
                break;
            case 'rendezvous':
                await window.rendezvousCRUD?.loadDashboardView();
                break;
            case 'prescriptions':
                await window.prescriptionCRUD?.loadDashboardView();
                break;
            case 'services':
                await window.serviceCRUD?.loadDashboardView();
                break;
        }
    }
    
    updateBreadcrumb(section) {
        const breadcrumb = document.getElementById('currentSection');
        const titles = {
            'dashboard': 'Tableau de bord',
            'patients': 'Patients',
            'medecins': 'Médecins',
            'rendezvous': 'Rendez-vous',
            'prescriptions': 'Prescriptions',
            'services': 'Services'
        };
        
        breadcrumb.textContent = titles[section] || section;
    }
    
    loadInitialSection() {
        // Charger la section active au démarrage
        const activeNav = document.querySelector('.nav-item.active');
        if (activeNav) {
            const section = activeNav.dataset.section;
            this.switchSection(section);
        }
    }
}

// Initialiser la navigation quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    window.navigation = new Navigation();
});
// Données de base pour commencer (sans API)
const hospitalData = {
    // SERVICES (toujours local)
    services: [
        { id: 1, nom: "Cardiologie", responsable: "Dr. Martin", lits: 50, litsDisponibles: 12 },
        { id: 2, nom: "Urgences", responsable: "Dr. Leroy", lits: 30, litsDisponibles: 5 },
        { id: 3, nom: "Chirurgie", responsable: "Dr. Dubois", lits: 40, litsDisponibles: 8 },
        { id: 4, nom: "Pédiatrie", responsable: "Dr. Simon", lits: 35, litsDisponibles: 15 },
        { id: 5, nom: "Maternité", responsable: "Dr. Laurent", lits: 25, litsDisponibles: 3 }
    ],
    
    // PATIENTS (sera remplacé par API plus tard)
    patients: [
        {
            id: 1,
            nom: "Marie Dupont",
            prenom: "Marie",
            dateNaissance: "1978-05-15",
            sexe: "F",
            telephone: "06 12 34 56 78",
            email: "marie.dupont@email.com",
            adresse: "12 Rue de Paris, 75001 Paris",
            numSecuriteSociale: "1 85 08 75 123 456 78",
            groupeSanguin: "A+",
            allergies: ["Pénicilline"],
            antecedents: ["Hypertension"],
            serviceId: 1,
            statut: "hospitalisé",
            gravite: "modéré",
            dateAdmission: "2024-01-28",
            medecinTraitantId: 1
        },
        {
            id: 2,
            nom: "Jean Martin",
            prenom: "Jean",
            dateNaissance: "1965-11-22",
            sexe: "M",
            telephone: "06 23 45 67 89",
            email: "jean.martin@email.com",
            adresse: "45 Avenue Victor Hugo, 75016 Paris",
            numSecuriteSociale: "1 85 09 82 234 567 89",
            groupeSanguin: "O-",
            allergies: ["Aspirine"],
            antecedents: ["Diabète type 2"],
            serviceId: 2,
            statut: "en observation",
            gravite: "stable",
            dateAdmission: "2024-01-29",
            medecinTraitantId: 2
        }
    ],
    
    // MÉDECINS (sera remplacé par API plus tard)
    medecins: [
        {
            id: 1,
            nom: "Martin",
            prenom: "Pierre",
            specialite: "Cardiologie",
            telephone: "01 23 45 67 89",
            email: "pierre.martin@hopital.fr",
            serviceId: 1,
            statut: "actif",
            numeroRPPS: "12345678901"
        },
        {
            id: 2,
            nom: "Leroy",
            prenom: "Sophie",
            specialite: "Urgences",
            telephone: "01 34 56 78 90",
            email: "sophie.leroy@hopital.fr",
            serviceId: 2,
            statut: "actif",
            numeroRPPS: "23456789012"
        },
        {
            id: 3,
            nom: "Leroy",
            prenom: "Sophie",
            specialite: "Urgences",
            telephone: "01 34 56 78 90",
            email: "sophie.leroy@hopital.fr",
            serviceId: 2,
            statut: "actif",
            numeroRPPS: "23456789012"
        },
         {
        id: 4,
        nom: "Petit",
        prenom: "Marc",
        specialite: "Chirurgie",
        telephone: "01 56 78 90 12",
        email: "marc.petit@hopital.fr",
        serviceId: 3,
        statut: "actif",
        numeroRPPS: "45678901234",
        disponibilite: "plein temps",
        joursTravail: ["lundi", "mardi", "mercredi", "jeudi", "vendredi"]
    },
    {
        id: 5,
        nom: "Moreau",
        prenom: "Isabelle",
        specialite: "Radiologie",
        telephone: "01 67 89 01 23",
        email: "isabelle.moreau@hopital.fr",
        serviceId: null,
        statut: "en congé",
        numeroRPPS: "56789012345",
        disponibilite: "mi-temps",
        joursTravail: ["mardi", "jeudi"],
        notes: "Retour le 15 mars"
    }

        
    ],
    
    // RENDEZ-VOUS (toujours local)
    rendezvous: [
        {
            id: 1,
            patientId: 1,
            medecinId: 1,
            dateHeure: "2024-02-15T14:30:00",
            duree: 30,
            type: "Consultation",
            motif: "Contrôle tension artérielle",
            statut: "confirmé",
            salle: "Bureau 301"
        },
         {
        id: 2,
        patientId: 1,
        medecinId: 3,
        dateHeure: "2024-02-19T10:00:00",
        duree: 30,
        type: "Consultation",
        motif: "Bilan pédiatrique",
        statut: "confirmé",
        salle: "Bureau 302"
    },
    {
        id: 3,
        patientId: 2,
        medecinId: 4,
        dateHeure: "2024-02-20T14:00:00",
        duree: 60,
        type: "Examen",
        motif: "Pré-opératoire",
        statut: "en attente",
        salle: "Salle 103"
    },
    {
        id: 4,
        patientId: 1,
        medecinId: 1,
        dateHeure: "2024-02-21T09:30:00",
        duree: 45,
        type: "Suivi",
        motif: "Contrôle cardiaque",
        statut: "confirmé",
        salle: "Bureau 301"
    },
     {
        id: 5,
        patientId: 2,
        medecinId: 2,
        dateHeure: "2024-02-22T11:15:00",
        duree: 30,
        type: "Urgence",
        motif: "Douleurs thoraciques",
        statut: "confirmé",
        salle: "Urgences 1"
    }

        
    ],
    
    // PRESCRIPTIONS (toujours local)
    prescriptions: [
        {
            id: 1,
            patientId: 1,
            medecinId: 1,
            date: "2024-01-28",
            medicaments: [
                {
                    nom: "Amiodarone",
                    dosage: "200mg",
                    frequence: "1 fois par jour",
                    duree: "30 jours"
                }
            ],
            instructions: "Prendre le matin",
            renouvelable: true,
            statut: "actif"
        }
    ]
};

// Fonction pour générer un ID unique
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
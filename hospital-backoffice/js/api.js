/**
 * WEATHER API - Guide pour débutants
 * 
 * Ce fichier montre comment utiliser une API (Application Programming Interface)
 * pour récupérer des données depuis internet.
 * 
 * QU'EST-CE QU'UNE API ?
 * Une API permet à votre application JavaScript de communiquer avec un serveur
 * pour obtenir des données (comme la météo, les actualités, etc.)
 * 
 * COMMENT ÇA FONCTIONNE ?
 * 1. On fait une requête (request) vers une URL spécifique
 * 2. Le serveur répond avec des données (généralement en format JSON)
 * 3. On utilise ces données dans notre application
 */

class WeatherAPI {
    constructor() {
        // Configuration de base
        // Pour Paris (vous pouvez changer ces coordonnées)
        this.latitude = 48.8566;   // Latitude de Paris
        this.longitude = 2.3522;   // Longitude de Paris
        
        // Cache pour éviter trop de requêtes
        this.cache = {
            data: null,
            timestamp: null,
            duration: 10 * 60 * 1000 // 10 minutes en millisecondes
        };
    }

    /**
     * MÉTHODE PRINCIPALE : Récupérer la météo
     * 
     * async/await : Permet d'attendre que la requête soit terminée
     * avant de continuer. C'est nécessaire car les requêtes API
     * prennent du temps (quelques secondes).
     */
    async getWeather() {
        try {
            // Vérifier le cache (éviter de refaire une requête si on vient de le faire)
            if (this.cache.data && this.isCacheValid()) {
                console.log('Utilisation des données en cache');
                return this.cache.data;
            }

            // Afficher un état de chargement
            console.log('Chargement de la météo...');

            // CONSTRUIRE L'URL DE L'API
            // Open-Meteo est une API gratuite qui ne nécessite pas de clé API
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${this.latitude}&longitude=${this.longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&timezone=Europe/Paris`;

            // FAIRE LA REQUÊTE HTTP
            // fetch() est une fonction JavaScript native pour faire des requêtes HTTP
            const response = await fetch(url);

            // VÉRIFIER SI LA REQUÊTE A RÉUSSI
            // Status 200 = succès, autres codes = erreur
            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            // CONVERTIR LA RÉPONSE EN JSON
            // JSON (JavaScript Object Notation) est un format de données
            // similaire aux objets JavaScript
            const data = await response.json();

            // FORMATER LES DONNÉES pour qu'elles soient plus faciles à utiliser
            const formattedData = this.formatWeatherData(data);

            // Sauvegarder dans le cache
            this.cache.data = formattedData;
            this.cache.timestamp = Date.now();

            console.log('Météo chargée avec succès!', formattedData);
            return formattedData;

        } catch (error) {
            // GÉRER LES ERREURS
            // Si quelque chose ne fonctionne pas, on affiche un message d'erreur
            console.error('Erreur lors de la récupération de la météo:', error);
            
            // Retourner des données par défaut en cas d'erreur
            return {
                temperature: 'N/A',
                description: 'Données non disponibles',
                humidity: 'N/A',
                windSpeed: 'N/A',
                icon: 'fa-question-circle',
                error: true
            };
        }
    }

    /**
     * FORMATER LES DONNÉES
     * Les données brutes de l'API ne sont pas toujours faciles à utiliser.
     * Cette fonction les transforme en quelque chose de plus simple.
     */
    formatWeatherData(data) {
        // Extraire les données actuelles
        const current = data.current;

        // Convertir le code météo en description lisible
        const weatherCode = current.weather_code;
        const weatherInfo = this.getWeatherDescription(weatherCode);

        // Formater les données
        return {
            temperature: Math.round(current.temperature_2m), // Arrondir à l'entier
            description: weatherInfo.description,
            humidity: current.relative_humidity_2m,
            windSpeed: Math.round(current.wind_speed_10m * 3.6), // Convertir m/s en km/h
            icon: weatherInfo.icon,
            error: false
        };
    }

    /**
     * CONVERTIR LE CODE MÉTÉO EN DESCRIPTION
     * L'API utilise des codes numériques pour décrire le temps.
     * Cette fonction les convertit en texte et icône.
     */
    getWeatherDescription(code) {
        // Codes météo de l'API Open-Meteo (WMO Weather interpretation codes)
        const weatherCodes = {
            0: { description: 'Ciel dégagé', icon: 'fa-sun' },
            1: { description: 'Principalement dégagé', icon: 'fa-sun' },
            2: { description: 'Partiellement nuageux', icon: 'fa-cloud-sun' },
            3: { description: 'Couvert', icon: 'fa-cloud' },
            45: { description: 'Brouillard', icon: 'fa-smog' },
            48: { description: 'Brouillard givrant', icon: 'fa-smog' },
            51: { description: 'Bruine légère', icon: 'fa-cloud-rain' },
            53: { description: 'Bruine modérée', icon: 'fa-cloud-rain' },
            55: { description: 'Bruine dense', icon: 'fa-cloud-rain' },
            61: { description: 'Pluie légère', icon: 'fa-cloud-rain' },
            63: { description: 'Pluie modérée', icon: 'fa-cloud-rain' },
            65: { description: 'Pluie forte', icon: 'fa-cloud-showers-heavy' },
            71: { description: 'Neige légère', icon: 'fa-snowflake' },
            73: { description: 'Neige modérée', icon: 'fa-snowflake' },
            75: { description: 'Neige forte', icon: 'fa-snowflake' },
            80: { description: 'Averses légères', icon: 'fa-cloud-rain' },
            81: { description: 'Averses modérées', icon: 'fa-cloud-rain' },
            82: { description: 'Averses fortes', icon: 'fa-cloud-showers-heavy' },
            85: { description: 'Averses de neige légères', icon: 'fa-snowflake' },
            86: { description: 'Averses de neige fortes', icon: 'fa-snowflake' },
            95: { description: 'Orage', icon: 'fa-bolt' },
            96: { description: 'Orage avec grêle', icon: 'fa-bolt' }
        };

        // Retourner la description ou une valeur par défaut
        return weatherCodes[code] || { description: 'Conditions inconnues', icon: 'fa-question-circle' };
    }

    /**
     * VÉRIFIER SI LE CACHE EST ENCORE VALIDE
     */
    isCacheValid() {
        if (!this.cache.timestamp) return false;
        const now = Date.now();
        return (now - this.cache.timestamp) < this.cache.duration;
    }

    /**
     * CHANGER LA LOCALISATION
     * Utile si vous voulez afficher la météo d'une autre ville
     */
    setLocation(latitude, longitude) {
        this.latitude = latitude;
        this.longitude = longitude;
        // Réinitialiser le cache pour forcer une nouvelle requête
        this.cache.data = null;
        this.cache.timestamp = null;
    }
}

// Créer une instance globale pour pouvoir l'utiliser partout
// Cela permet d'utiliser window.weatherAPI dans d'autres fichiers
window.weatherAPI = new WeatherAPI();

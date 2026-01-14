// Utilitaires généraux
const Utils = {
    // Format de date
    formatDate: (dateString, includeTime = false) => {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;
        
        if (includeTime) {
            return date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
        
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    },
    
    // Capitaliser la première lettre
    capitalize: (str) => {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },
    
    // Formater le numéro de téléphone
    formatPhone: (phone) => {
        if (!phone) return '';
        return phone.replace(/(\d{2})(?=\d)/g, '$1 ');
    },
    
    // Afficher une notification
    showNotification: (message, type = 'success') => {
        // Créer l'élément de notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 
                                 type === 'error' ? 'exclamation-circle' : 
                                 type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;
        
        // Ajouter au DOM
        document.body.appendChild(notification);
        
        // Ajouter les styles si nécessaire
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 15px 20px;
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    min-width: 300px;
                    max-width: 400px;
                    z-index: 2000;
                    animation: slideInRight 0.3s ease;
                    border-left: 4px solid;
                }
                .notification-success {
                    border-left-color: #27ae60;
                }
                .notification-error {
                    border-left-color: #e74c3c;
                }
                .notification-warning {
                    border-left-color: #f39c12;
                }
                .notification-info {
                    border-left-color: #3498db;
                }
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    flex: 1;
                }
                .notification-close {
                    background: none;
                    border: none;
                    font-size: 1.2rem;
                    cursor: pointer;
                    color: #95a5a6;
                    margin-left: 10px;
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Auto-remove après 5 secondes
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
        
        // Bouton de fermeture
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        });
    },
    
    // Confirmation dialog
    confirmDialog: (message, callback) => {
        const dialog = document.createElement('div');
        dialog.className = 'confirm-dialog';
        dialog.innerHTML = `
            <div class="confirm-content">
                <h4>Confirmation</h4>
                <p>${message}</p>
                <div class="confirm-buttons">
                    <button class="btn-secondary confirm-cancel">Annuler</button>
                    <button class="btn-danger confirm-ok">Confirmer</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(dialog);
        
        // Styles
        if (!document.getElementById('confirm-styles')) {
            const style = document.createElement('style');
            style.id = 'confirm-styles';
            style.textContent = `
                .confirm-dialog {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-color: rgba(0, 0, 0, 0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 2000;
                    animation: fadeIn 0.3s ease;
                }
                .confirm-content {
                    background: white;
                    padding: 25px;
                    border-radius: 8px;
                    max-width: 400px;
                    width: 90%;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                }
                .confirm-content h4 {
                    margin-bottom: 10px;
                    color: #2c3e50;
                }
                .confirm-content p {
                    margin-bottom: 20px;
                    color: #7f8c8d;
                }
                .confirm-buttons {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                }
            `;
            document.head.appendChild(style);
        }
        
        // Événements
        dialog.querySelector('.confirm-cancel').addEventListener('click', () => {
            dialog.remove();
        });
        
        dialog.querySelector('.confirm-ok').addEventListener('click', () => {
            callback();
            dialog.remove();
        });
    },
    
    // Ouvrir modal
    openModal: (title, content, onSubmit) => {
        const modal = document.getElementById('modal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        const modalSubmit = document.querySelector('.modal-submit');
        
        modalTitle.textContent = title;
        modalBody.innerHTML = content;
        modal.classList.add('active');
        
        // Nettoyer les anciens événements
        const newSubmit = modalSubmit.cloneNode(true);
        modalSubmit.parentNode.replaceChild(newSubmit, modalSubmit);
        
        // Nouvel événement
        newSubmit.addEventListener('click', () => {
            onSubmit();
        });
        
        // Fermer modal
        const closeModal = () => {
            modal.classList.remove('active');
        };
        
        document.querySelector('.modal-close').addEventListener('click', closeModal);
        document.querySelector('.modal-cancel').addEventListener('click', closeModal);
        
        // Fermer en cliquant à l'extérieur
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
};
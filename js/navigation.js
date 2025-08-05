/**
 * Navigation avancée pour le livre numérique
 * Gestion des transitions, effets et états de navigation
 */

class NavigationManager {
    constructor() {
        this.currentPage = 0;
        this.isTransitioning = false;
        this.transitionDuration = 800;
        this.navButtons = {};
        this.progressElements = {};
        
        this.init();
    }
    
    init() {
        this.setupElements();
        this.setupNavigationEffects();
        this.setupProgressTracking();
        this.setupAccessibility();
    }
    
    setupElements() {
        // Boutons de navigation
        this.navButtons.prev = document.querySelector('.prev-btn');
        this.navButtons.next = document.querySelector('.next-btn');
        this.navButtons.menu = document.querySelector('.menu-btn');
        
        // Éléments de progression
        this.progressElements.bar = document.querySelector('.progress-fill');
        this.progressElements.counter = document.querySelector('.page-counter');
        
        // Menu des chapitres
        this.chaptersMenu = document.querySelector('.chapters-menu');
        this.chapterButtons = document.querySelectorAll('.chapter-btn');
    }
    
    setupNavigationEffects() {
        // Effets de hover pour les boutons
        Object.values(this.navButtons).forEach(btn => {
            if (btn) {
                this.addHoverEffects(btn);
            }
        });
        
        // Effets pour les boutons de chapitre
        this.chapterButtons.forEach(btn => {
            this.addHoverEffects(btn);
        });
    }
    
    addHoverEffects(button) {
        // Effet de pulsation au hover
        button.addEventListener('mouseenter', () => {
            button.style.transform = 'scale(1.1)';
            button.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.2)';
        });
        
        button.addEventListener('mouseleave', () => {
            button.style.transform = 'scale(1)';
            button.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.15)';
        });
        
        // Effet de clic
        button.addEventListener('mousedown', () => {
            button.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('mouseup', () => {
            button.style.transform = 'scale(1.1)';
        });
        
        // Effet de focus pour l'accessibilité
        button.addEventListener('focus', () => {
            button.style.outline = '2px solid var(--color-accent)';
            button.style.outlineOffset = '2px';
        });
        
        button.addEventListener('blur', () => {
            button.style.outline = 'none';
        });
    }
    
    setupProgressTracking() {
        // Mettre à jour la progression en temps réel
        this.updateProgress = this.debounce(() => {
            const progress = ((this.currentPage + 1) / 7) * 100;
            
            if (this.progressElements.bar) {
                this.progressElements.bar.style.width = `${progress}%`;
            }
            
            if (this.progressElements.counter) {
                this.progressElements.counter.textContent = `${this.currentPage + 1} / 7`;
            }
        }, 100);
    }
    
    setupAccessibility() {
        // Améliorer la navigation au clavier
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardNavigation(e);
        });
        
        // Gérer les annonces pour les lecteurs d'écran
        this.setupScreenReaderAnnouncements();
    }
    
    handleKeyboardNavigation(e) {
        // Éviter les conflits avec les autres gestionnaires
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        switch(e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                this.navigateToPrevious();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.navigateToNext();
                break;
            case 'Escape':
                this.closeMenu();
                break;
            case 'Home':
                e.preventDefault();
                this.navigateToPage(0);
                break;
            case 'End':
                e.preventDefault();
                this.navigateToPage(6);
                break;
        }
    }
    
    setupScreenReaderAnnouncements() {
        // Créer un élément pour les annonces
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.style.position = 'absolute';
        announcement.style.left = '-10000px';
        announcement.style.width = '1px';
        announcement.style.height = '1px';
        announcement.style.overflow = 'hidden';
        
        document.body.appendChild(announcement);
        this.announcementElement = announcement;
    }
    
    announceToScreenReader(message) {
        if (this.announcementElement) {
            this.announcementElement.textContent = message;
        }
    }
    
    navigateToPage(pageIndex) {
        if (this.isTransitioning || pageIndex < 0 || pageIndex > 6) {
            return;
        }
        
        this.isTransitioning = true;
        this.currentPage = pageIndex;
        
        // Mettre à jour l'interface
        this.updateNavigationState();
        this.updateProgress();
        
        // Annoncer le changement
        const pageTitles = [
            'Page de couverture',
            'Avant-propos',
            'Mes Erreurs',
            'Mes Apprentissages',
            'Ta Paix',
            'Gratitude',
            'Épilogue'
        ];
        
        this.announceToScreenReader(`Page ${pageIndex + 1} : ${pageTitles[pageIndex]}`);
        
        // Réinitialiser l'état de transition
        setTimeout(() => {
            this.isTransitioning = false;
        }, this.transitionDuration);
    }
    
    navigateToPrevious() {
        if (this.currentPage > 0) {
            this.navigateToPage(this.currentPage - 1);
        }
    }
    
    navigateToNext() {
        if (this.currentPage < 6) {
            this.navigateToPage(this.currentPage + 1);
        }
    }
    
    updateNavigationState() {
        // Mettre à jour les boutons
        if (this.navButtons.prev) {
            this.navButtons.prev.disabled = this.currentPage === 0;
            this.navButtons.prev.setAttribute('aria-label', 
                this.currentPage === 0 ? 'Début du livre' : 'Page précédente');
        }
        
        if (this.navButtons.next) {
            this.navButtons.next.disabled = this.currentPage === 6;
            this.navButtons.next.setAttribute('aria-label',
                this.currentPage === 6 ? 'Fin du livre' : 'Page suivante');
        }
        
        // Mettre à jour les boutons de chapitre
        this.chapterButtons.forEach((btn, index) => {
            btn.classList.toggle('active', index === this.currentPage);
            btn.setAttribute('aria-current', index === this.currentPage ? 'page' : 'false');
        });
    }
    
    toggleMenu() {
        const isOpen = this.chaptersMenu.classList.contains('active');
        
        if (isOpen) {
            this.closeMenu();
        } else {
            this.openMenu();
        }
    }
    
    openMenu() {
        this.chaptersMenu.classList.add('active');
        this.chaptersMenu.hidden = false;
        this.chaptersMenu.setAttribute('aria-hidden', 'false');
        
        // Focus sur le premier bouton de chapitre
        const firstChapterBtn = this.chaptersMenu.querySelector('.chapter-btn');
        if (firstChapterBtn) {
            firstChapterBtn.focus();
        }
        
        // Annoncer l'ouverture du menu
        this.announceToScreenReader('Menu des chapitres ouvert');
    }
    
    closeMenu() {
        this.chaptersMenu.classList.remove('active');
        this.chaptersMenu.hidden = true;
        this.chaptersMenu.setAttribute('aria-hidden', 'true');
        
        // Remettre le focus sur le bouton menu
        if (this.navButtons.menu) {
            this.navButtons.menu.focus();
        }
        
        // Annoncer la fermeture du menu
        this.announceToScreenReader('Menu des chapitres fermé');
    }
    
    // Gestion des gestes tactiles avancés
    setupTouchGestures() {
        let startX = 0;
        let startY = 0;
        let startTime = 0;
        let isSwiping = false;
        
        const container = document.querySelector('.book-container');
        
        container.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
            isSwiping = false;
        });
        
        container.addEventListener('touchmove', (e) => {
            if (!startX || !startY) return;
            
            const deltaX = e.touches[0].clientX - startX;
            const deltaY = e.touches[0].clientY - startY;
            
            // Détecter un swipe horizontal
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 30) {
                isSwiping = true;
                e.preventDefault();
            }
        });
        
        container.addEventListener('touchend', (e) => {
            if (!isSwiping) return;
            
            const deltaX = e.changedTouches[0].clientX - startX;
            const deltaTime = Date.now() - startTime;
            const velocity = Math.abs(deltaX) / deltaTime;
            
            // Seuil de vitesse et distance pour déclencher la navigation
            if (velocity > 0.3 || Math.abs(deltaX) > 100) {
                if (deltaX > 0) {
                    this.navigateToPrevious();
                } else {
                    this.navigateToNext();
                }
            }
            
            startX = 0;
            startY = 0;
            startTime = 0;
            isSwiping = false;
        });
    }
    
    // Gestion de la performance
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Nettoyage
    destroy() {
        // Supprimer les event listeners si nécessaire
        if (this.announcementElement) {
            this.announcementElement.remove();
        }
    }
}

// Initialisation du gestionnaire de navigation
document.addEventListener('DOMContentLoaded', () => {
    window.navigationManager = new NavigationManager();
}); 
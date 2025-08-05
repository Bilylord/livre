/**
 * Livre Numérique Mobile - Réflexions du Cœur
 * Script principal pour la gestion de l'application mobile
 */

class MobileBookApp {
    constructor() {
        this.currentPage = 0;
        this.totalPages = 6;
        this.isTransitioning = false;
        this.pages = [];
        this.navButtons = {};
        this.progressFill = null;
        this.pageCounter = null;
        this.menuBtn = null;
        this.chaptersMenu = null;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchEndX = 0;
        this.touchEndY = 0;
        
        this.init();
    }
    
    init() {
        this.setupElements();
        this.setupEventListeners();
        this.setupTouchGestures();
        this.setupKeyboardNavigation();
        this.updateNavigation();
        this.initializeParticles();
        
        // Animation d'entrée
        setTimeout(() => {
            this.showPage(0);
        }, 100);
    }
    
    setupElements() {
        // Récupérer toutes les pages
        this.pages = Array.from(document.querySelectorAll('.mobile-book-page'));
        
        // Éléments de navigation
        this.navButtons.prev = document.querySelector('.prev-btn');
        this.navButtons.next = document.querySelector('.next-btn');
        this.progressFill = document.querySelector('.progress-fill');
        this.pageCounter = document.querySelector('.page-counter');
        this.menuBtn = document.querySelector('.menu-btn');
        this.chaptersMenu = document.querySelector('.mobile-chapters-menu');
        
        // Menu des chapitres
        this.chapterButtons = document.querySelectorAll('.chapter-btn');
        this.closeMenuBtn = document.querySelector('.close-menu-btn');
    }
    
    setupEventListeners() {
        // Boutons de navigation
        this.navButtons.prev.addEventListener('click', () => this.previousPage());
        this.navButtons.next.addEventListener('click', () => this.nextPage());
        
        // Menu des chapitres
        this.menuBtn.addEventListener('click', () => this.toggleMenu());
        this.closeMenuBtn.addEventListener('click', () => this.closeMenu());
        
        // Navigation par chapitre
        this.chapterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pageIndex = parseInt(e.currentTarget.dataset.page);
                this.goToPage(pageIndex);
                this.closeMenu();
            });
        });
        
        // Fermer le menu en cliquant sur l'overlay
        this.chaptersMenu.addEventListener('click', (e) => {
            if (e.target.classList.contains('menu-overlay')) {
                this.closeMenu();
            }
        });
        
        // Gestion du redimensionnement
        window.addEventListener('resize', this.debounce(() => this.handleResize(), 250));
        
        // Gestion de la visibilité de la page
        document.addEventListener('visibilitychange', () => this.handleVisibilityChange());
        
        // Gestion de l'orientation
        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.handleOrientationChange(), 500);
        });
    }
    
    setupTouchGestures() {
        const bookContainer = document.querySelector('.mobile-book-wrapper');
        
        // Détection du swipe
        bookContainer.addEventListener('touchstart', (e) => {
            this.touchStartX = e.touches[0].clientX;
            this.touchStartY = e.touches[0].clientY;
        }, { passive: true });
        
        bookContainer.addEventListener('touchmove', (e) => {
            if (!this.touchStartX || !this.touchStartY) return;
            
            const deltaX = e.touches[0].clientX - this.touchStartX;
            const deltaY = e.touches[0].clientY - this.touchStartY;
            
            // Détecter si c'est un swipe horizontal
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 30) {
                e.preventDefault();
            }
        }, { passive: false });
        
        bookContainer.addEventListener('touchend', (e) => {
            if (!this.touchStartX || !this.touchStartY) return;
            
            this.touchEndX = e.changedTouches[0].clientX;
            this.touchEndY = e.changedTouches[0].clientY;
            
            this.handleSwipe();
            
            // Réinitialiser
            this.touchStartX = 0;
            this.touchStartY = 0;
            this.touchEndX = 0;
            this.touchEndY = 0;
        }, { passive: true });
    }
    
    handleSwipe() {
        const deltaX = this.touchEndX - this.touchStartX;
        const deltaY = this.touchEndY - this.touchStartY;
        const minSwipeDistance = 50;
        
        // Vérifier si c'est un swipe horizontal significatif
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0) {
                // Swipe vers la droite - page précédente
                this.previousPage();
            } else {
                // Swipe vers la gauche - page suivante
                this.nextPage();
            }
        }
    }
    
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (this.isTransitioning) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousPage();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextPage();
                    break;
                case 'Escape':
                    this.closeMenu();
                    break;
                case 'Home':
                    e.preventDefault();
                    this.goToPage(0);
                    break;
                case 'End':
                    e.preventDefault();
                    this.goToPage(this.totalPages);
                    break;
            }
        });
    }
    
    showPage(pageIndex) {
        if (pageIndex < 0 || pageIndex > this.totalPages || this.isTransitioning) {
            return;
        }
        
        this.isTransitioning = true;
        
        const currentPage = this.pages[this.currentPage];
        const targetPage = this.pages[pageIndex];
        
        // Déterminer la direction
        const direction = pageIndex > this.currentPage ? 'next' : 'prev';
        
        // Masquer toutes les pages
        this.pages.forEach(page => {
            page.classList.remove('active', 'prev', 'next');
        });
        
        // Positionner la nouvelle page
        targetPage.classList.add('active');
        
        // Ajouter les classes pour les pages adjacentes
        if (pageIndex > 0) {
            this.pages[pageIndex - 1].classList.add('prev');
        }
        if (pageIndex < this.totalPages) {
            this.pages[pageIndex + 1].classList.add('next');
        }
        
        // Mettre à jour l'état
        this.currentPage = pageIndex;
        
        // Mettre à jour la navigation
        this.updateNavigation();
        
        // Déclencher les animations de contenu
        this.animatePageContent(targetPage);
        
        // Réinitialiser l'état de transition
        setTimeout(() => {
            this.isTransitioning = false;
        }, 400);
        
        // Mettre à jour l'URL
        this.updateURL(pageIndex);
        
        // Vibration haptique sur mobile
        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }
    }
    
    animatePageContent(page) {
        // Animer les éléments de contenu
        const animatedElements = page.querySelectorAll('.page-text p, .highlighted-quote, .closing-reflection, .closing-thought');
        
        animatedElements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                element.style.transition = 'all 0.6s ease-out';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, 100 + (index * 100));
        });
    }
    
    previousPage() {
        if (this.currentPage > 0) {
            this.showPage(this.currentPage - 1);
        }
    }
    
    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.showPage(this.currentPage + 1);
        }
    }
    
    goToPage(pageIndex) {
        this.showPage(pageIndex);
    }
    
    updateNavigation() {
        // Mettre à jour les boutons
        this.navButtons.prev.disabled = this.currentPage === 0;
        this.navButtons.next.disabled = this.currentPage === this.totalPages;
        
        // Mettre à jour la barre de progression
        const progress = ((this.currentPage + 1) / (this.totalPages + 1)) * 100;
        this.progressFill.style.width = `${progress}%`;
        
        // Mettre à jour le compteur
        this.pageCounter.textContent = `${this.currentPage + 1} / ${this.totalPages + 1}`;
        
        // Mettre à jour les boutons du menu
        this.chapterButtons.forEach((btn, index) => {
            btn.classList.toggle('active', index === this.currentPage);
        });
    }
    
    toggleMenu() {
        this.chaptersMenu.classList.toggle('active');
        this.chaptersMenu.hidden = !this.chaptersMenu.classList.contains('active');
        
        // Gérer l'accessibilité
        if (this.chaptersMenu.classList.contains('active')) {
            this.chaptersMenu.setAttribute('aria-hidden', 'false');
            this.chaptersMenu.querySelector('.chapter-btn').focus();
        } else {
            this.chaptersMenu.setAttribute('aria-hidden', 'true');
        }
        
        // Vibration haptique
        if ('vibrate' in navigator) {
            navigator.vibrate(30);
        }
    }
    
    closeMenu() {
        this.chaptersMenu.classList.remove('active');
        this.chaptersMenu.hidden = true;
        this.chaptersMenu.setAttribute('aria-hidden', 'true');
    }
    
    updateURL(pageIndex) {
        const url = new URL(window.location);
        url.searchParams.set('page', pageIndex);
        window.history.replaceState({}, '', url);
    }
    
    handleResize() {
        // Réinitialiser les animations si nécessaire
        this.pages.forEach(page => {
            if (page.classList.contains('active')) {
                this.animatePageContent(page);
            }
        });
    }
    
    handleOrientationChange() {
        // Attendre que l'orientation soit stabilisée
        setTimeout(() => {
            this.handleResize();
        }, 100);
    }
    
    handleVisibilityChange() {
        if (document.hidden) {
            // Pause les animations quand la page n'est pas visible
            document.body.style.animationPlayState = 'paused';
        } else {
            // Reprend les animations
            document.body.style.animationPlayState = 'running';
        }
    }
    
    initializeParticles() {
        // Les particules seront gérées par le fichier particles.js
        if (typeof ParticleSystem !== 'undefined') {
            new ParticleSystem();
        }
    }
    
    // Méthodes utilitaires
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
    
    // Gestion des erreurs
    handleError(error) {
        console.error('Erreur dans l\'application mobile:', error);
    }
}

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.mobileBookApp = new MobileBookApp();
        
        // Gérer la navigation par URL au chargement
        const urlParams = new URLSearchParams(window.location.search);
        const pageParam = urlParams.get('page');
        if (pageParam !== null) {
            const pageIndex = parseInt(pageParam);
            if (!isNaN(pageIndex) && pageIndex >= 0 && pageIndex <= 6) {
                setTimeout(() => {
                    window.mobileBookApp.goToPage(pageIndex);
                }, 500);
            }
        }
    } catch (error) {
        console.error('Erreur lors de l\'initialisation mobile:', error);
    }
});

// Gestion des erreurs globales
window.addEventListener('error', (e) => {
    console.error('Erreur JavaScript mobile:', e.error);
});

// Gestion des promesses rejetées
window.addEventListener('unhandledrejection', (e) => {
    console.error('Promesse rejetée mobile:', e.reason);
}); 
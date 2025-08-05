/**
 * Système de particules flottantes
 * Crée une ambiance romantique avec des éléments visuels
 */

class ParticleSystem {
    constructor() {
        this.container = document.getElementById('particles-container');
        this.particles = [];
        this.maxParticles = this.getMaxParticles();
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        if (!this.container) return;
        
        // Créer les particules initiales
        this.createInitialParticles();
        
        // Démarrer l'animation
        this.animate();
        
        // Gérer le redimensionnement
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
    }
    
    getMaxParticles() {
        const width = window.innerWidth;
        if (width < 768) return 0; // Pas de particules sur mobile
        if (width < 1024) return 8; // Peu de particules sur tablette
        return 15; // Plus de particules sur desktop
    }
    
    createInitialParticles() {
        for (let i = 0; i < this.maxParticles; i++) {
            this.createParticle();
        }
    }
    
    createParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Choisir le type de particule
        const types = ['heart', 'star', 'petal'];
        const type = types[Math.floor(Math.random() * types.length)];
        particle.classList.add(type);
        
        // Contenu selon le type
        const contents = {
            heart: ['♥', '💖', '💝'],
            star: ['⭐', '✨', '🌟'],
            petal: ['🌸', '🌺', '🌹']
        };
        
        const content = contents[type][Math.floor(Math.random() * contents[type].length)];
        particle.textContent = content;
        
        // Position initiale
        const startX = Math.random() * window.innerWidth;
        const startY = window.innerHeight + 50;
        
        particle.style.left = `${startX}px`;
        particle.style.top = `${startY}px`;
        
        // Animation personnalisée
        const animationType = Math.floor(Math.random() * 3);
        let animationName;
        
        switch(animationType) {
            case 0:
                animationName = 'floatUp';
                break;
            case 1:
                animationName = 'floatDown';
                particle.style.top = '-50px';
                break;
            case 2:
                animationName = 'floatSideways';
                particle.style.left = '-50px';
                break;
        }
        
        particle.style.animation = `${animationName} ${6 + Math.random() * 4}s ease-in-out infinite`;
        particle.style.animationDelay = `${Math.random() * 5}s`;
        
        // Ajouter au conteneur
        this.container.appendChild(particle);
        this.particles.push(particle);
        
        // Nettoyer les particules qui sortent de l'écran
        setTimeout(() => {
            if (particle.parentNode) {
                particle.remove();
                this.particles = this.particles.filter(p => p !== particle);
            }
        }, 10000);
    }
    
    animate() {
        // Créer de nouvelles particules si nécessaire
        if (this.particles.length < this.maxParticles) {
            if (Math.random() < 0.1) { // 10% de chance par frame
                this.createParticle();
            }
        }
        
        // Continuer l'animation
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    handleResize() {
        const newMaxParticles = this.getMaxParticles();
        
        if (newMaxParticles < this.particles.length) {
            // Supprimer des particules si nécessaire
            const particlesToRemove = this.particles.length - newMaxParticles;
            for (let i = 0; i < particlesToRemove; i++) {
                if (this.particles[i]) {
                    this.particles[i].remove();
                }
            }
            this.particles = this.particles.slice(particlesToRemove);
        }
        
        this.maxParticles = newMaxParticles;
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        this.particles.forEach(particle => {
            if (particle.parentNode) {
                particle.remove();
            }
        });
        
        this.particles = [];
    }
    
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
}

// Initialisation du système de particules
document.addEventListener('DOMContentLoaded', () => {
    // Attendre un peu pour que l'application principale soit initialisée
    setTimeout(() => {
        if (typeof ParticleSystem !== 'undefined') {
            window.particleSystem = new ParticleSystem();
        }
    }, 1000);
});

// Nettoyage lors de la fermeture de la page
window.addEventListener('beforeunload', () => {
    if (window.particleSystem) {
        window.particleSystem.destroy();
    }
}); 
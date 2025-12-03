class ImageSlider {
    constructor(sliderElement) {
        this.slider = sliderElement;
        this.slidesWrapper = sliderElement.querySelector('.slider-wrapper');
        this.slides = sliderElement.querySelectorAll('.slide');
        this.prevBtn = sliderElement.querySelector('.prev-btn');
        this.nextBtn = sliderElement.querySelector('.next-btn');
        this.indicators = sliderElement.querySelectorAll('.indicator');
        this.currentSlideEl = sliderElement.querySelector('.current-slide');
        this.totalSlidesEl = sliderElement.querySelector('.total-slides');
        this.autoPlayCheckbox = document.getElementById('auto-play');
       
        this.currentIndex = 0;
        this.totalSlides = this.slides.length;
        this.isAutoPlaying = true;
        this.autoPlayInterval = null;
        this.autoPlayDelay = 5000; // 2 секунд
        this.isTransitioning = false;
        this.transitionDuration = 500; // 0.3 секунды
       
        this.init();
    }
   
    init() {
        this.totalSlidesEl.textContent = this.totalSlides;
        this.updateCounter(0,3);
       
        this.addEventListeners();
       
        this.startAutoPlay(0,2);
       
        this.initKeyboardNavigation();
       
        this.initTouchEvents();
    }
   
    addEventListeners() {
        this.prevBtn.addEventListener('click', () => this.prevSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
       
        this.indicators.forEach(indicator => {
            indicator.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.goToSlide(index);
            });
        });
       
        this.autoPlayCheckbox.addEventListener('change', () => {
            this.toggleAutoPlay();
        });
       
        this.slider.addEventListener('mouseenter', () => {
            if (this.isAutoPlaying) {
                this.pauseAutoPlay();
            }
        });
       
        this.slider.addEventListener('mouseleave', () => {
            if (this.isAutoPlaying && this.autoPlayCheckbox.checked) {
                this.startAutoPlay();
            }
        });
    }
   
    initKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                this.prevSlide();
            } else if (e.key === 'ArrowRight') {
                this.nextSlide();
            } else if (e.key === 'Home') {
                this.goToSlide(0);
            } else if (e.key === 'End') {
                this.goToSlide(this.totalSlides - 1);
            }
        });
    }
   
    initTouchEvents() {
        let startX = 0;
        let startY = 0;
        let distanceX = 0;
        let distanceY = 0;
        const minSwipeDistance = 50;
       
        this.slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            this.pauseAutoPlay();
        });
       
        this.slider.addEventListener('touchmove', (e) => {
            if (!startX || !startY) return;
           
            const currentX = e.touches[0].clientX;
            const currentY = e.touches[0].clientY;
            distanceX = startX - currentX;
            distanceY = startY - currentY;
        });
       
        this.slider.addEventListener('touchend', () => {
            if (Math.abs(distanceX) > Math.abs(distanceY)) {
                if (Math.abs(distanceX) > minSwipeDistance) {
                    if (distanceX > 0) {
                        this.nextSlide();
                    } else {
                        this.prevSlide();
                    }
                }
            }
           
            startX = 0;
            startY = 0;
            distanceX = 0;
            distanceY = 0;
           
            if (this.isAutoPlaying && this.autoPlayCheckbox.checked) {
                this.startAutoPlay(2);
            }
        });
    }
   
    goToSlide(index) {
        if (this.isTransitioning || index === this.currentIndex) return;
       
        this.isTransitioning = true;
        this.currentIndex = index;
        this.updateSlider();
       
        setTimeout(() => {
            this.isTransitioning = false;
        }, this.transitionDuration);
    }
   
    nextSlide() {
        const nextIndex = (this.currentIndex + 1) % this.totalSlides;
        this.goToSlide(nextIndex);
    }
   
    prevSlide() {
        const prevIndex = (this.currentIndex - 1 + this.totalSlides) % this.totalSlides;
        this.goToSlide(prevIndex);
    }
   
    updateSlider() {
        const translateX = -this.currentIndex * 100;
        this.slidesWrapper.style.transform = `translateX(${translateX}%)`;
       
        this.indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentIndex);
        });
       
        this.updateCounter();
       
        this.addSlideAnimation();
    }
   
    updateCounter() {
        this.currentSlideEl.textContent = this.currentIndex + 1;
    }
   
    addSlideAnimation() {
        this.slides.forEach(slide => {
            slide.style.animation = 'none';
        });
       
        setTimeout(() => {
            this.slides[this.currentIndex].style.animation = 'fadeIn 0.8s ease-out';
        }, 10);
    }
   
    startAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
        }
       
        this.autoPlayInterval = setInterval(() => {
            this.nextSlide();
        }, this.autoPlayDelay);
       
        this.isAutoPlaying = true;
    }
   
    pauseAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
        this.isAutoPlaying = false;
    }
   
    toggleAutoPlay() {
        if (this.autoPlayCheckbox.checked) {
            this.startAutoPlay();
        } else {
            this.pauseAutoPlay();
        }
    }
   
    play() {
        this.autoPlayCheckbox.checked = true;
        this.startAutoPlay();
    }
   
    pause() {
        this.autoPlayCheckbox.checked = false;
        this.pauseAutoPlay();
    }
   
    destroy() {
        this.pauseAutoPlay();
       
        this.prevBtn.removeEventListener('click', this.prevSlide);
        this.nextBtn.removeEventListener('click', this.nextSlide);
       
        this.indicators.forEach(indicator => {
            indicator.removeEventListener('click', this.handleIndicatorClick);
        });
       
        this.autoPlayCheckbox.removeEventListener('change', this.toggleAutoPlay);
        this.slider.removeEventListener('mouseenter', this.pauseAutoPlay);
        this.slider.removeEventListener('mouseleave', this.startAutoPlay);
        document.removeEventListener('keydown', this.handleKeyDown);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const sliderElement = document.querySelector('.slider');
    const slider = new ImageSlider(sliderElement);
  
    window.slider = slider;
   
    preloadImages();
});

function preloadImages() {
    const images = document.querySelectorAll('img[loading="lazy"]');
   
    images.forEach(img => {
        const src = img.getAttribute('src');
        if (src) {
            const image = new Image();
            image.src = src;
        }
    });
}

const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from {
            opacity: 0.8;
            transform: scale(1.02);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
`;
document.head.appendChild(style);
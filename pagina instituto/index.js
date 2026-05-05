document.addEventListener('DOMContentLoaded', function() {
    
    setTimeout(() => {
        document.querySelector('.preloader').style.opacity = '0';
        setTimeout(() => {
            document.querySelector('.preloader').style.display = 'none';
        }, 500);
    }, 2000);

    
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255,255,255,0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
        } else {
            navbar.style.background = 'rgba(255,255,255,0.95)';
            navbar.style.boxShadow = 'none';
        }
    });

    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    
    let userLocation = null;
    let map = null;

    function initGeoMap() {
        
        const lasToscas = {
            lat: -28.354758742104373,
            lng: -59.25948367047528,
            name: "Las Toscas, Santa Fe",
            coords: "28°21′16″S 59°15′34″W"
        };

        
        map = L.map('map').setView([lasToscas.lat, lasToscas.lng], 16);

       
        L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Las Toscas Tourism',
            maxZoom: 20
        }).addTo(map);

        
        const toscasIcon = L.divIcon({
            className: 'custom-marker toscas-marker',
            html: `
                <div style="position: relative; width: 50px; height: 60px;">
                    <div style="position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);">
                        <i class="fas fa-map-marker-alt" style="font-size: 2.8rem; color: #8BC34A; text-shadow: 0 3px 8px rgba(0,0,0,0.4); z-index: 2;"></i>
                        <div style="position: absolute; top: -15px; left: 50%; transform: translateX(-50%); background: #8BC34A; color: white; border-radius: 50%; width: 28px; height: 28px; font-size: 0.85rem; font-weight: bold; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(139,195,74,0.5); z-index: 3;">LT</div>
                    </div>
                </div>
            `,
            iconSize: [50, 60],
            iconAnchor: [25, 60],
            popupAnchor: [0, -65]
        });

        const toscasMarker = L.marker([lasToscas.lat, lasToscas.lng], {icon: toscasIcon})
            .addTo(map)
            .bindPopup(createToscasPopup(lasToscas));

        
        if (navigator.geolocation) {
            showLoadingMap("🎯 Localizando tu posición...");
            
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const userLat = position.coords.latitude;
                    const userLng = position.coords.longitude;
                    userLocation = { lat: userLat, lng: userLng };
                    
                    
                    const userIcon = L.divIcon({
                        className: 'custom-marker user-marker',
                        html: `
                            <div style="position: relative; width: 45px; height: 55px; animation: pulse 2s infinite;">
                                <div style="position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);">
                                    <i class="fas fa-user-circle" style="font-size: 2.4rem; color: #FF6B6B; text-shadow: 0 3px 6px rgba(0,0,0,0.3); z-index: 2;"></i>
                                    <div style="position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: #FF6B6B; color: white; border-radius: 50%; width: 24px; height: 24px; font-size: 0.8rem; font-weight: bold; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(255,107,107,0.5); z-index: 3;">Tú</div>
                                </div>
                            </div>
                        `,
                        iconSize: [45, 55],
                        iconAnchor: [22, 55]
                    });

                    const userMarker = L.marker([userLat, userLng], {icon: userIcon})
                        .addTo(map)
                        .bindPopup(createUserPopup(userLocation));

                    
                    const distance = calculateDistance(userLocation, lasToscas);
                    
                    
                    const bounds = L.latLngBounds([userLocation, [lasToscas.lat, lasToscas.lng]]);
                    map.fitBounds(bounds, {padding: [40, 40], maxZoom: 14});

                    
                    toscasMarker.setPopupContent(createToscasPopup(lasToscas, distance));
                    toscasMarker.openPopup();

                    
                    hideLoadingMap();
                    showSuccessMessage(distance, lasToscas);
                },
                (error) => {
                    console.log('Geolocalización no disponible:', error.message);
                    
                    map.setView([lasToscas.lat, lasToscas.lng], 17);
                    toscasMarker.openPopup();
                    hideLoadingMap();
                    showFallbackMessage(lasToscas);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 12000,
                    maximumAge: 30000
                }
            );
        } else {
            map.setView([lasToscas.lat, lasToscas.lng], 17);
            toscasMarker.openPopup();
            hideLoadingMap();
            showFallbackMessage(lasToscas);
        }

        
        L.control.scale({imperial: false, position: 'bottomleft', metric: true}).addTo(map);
        
        L.control.locate({
            position: 'topleft',
            flyTo: true,
            keepCurrentZoomLevel: true,
            strings: { 
                title: "🎯 Detectar mi ubicación actual",
                popup: "Tu ubicación"
            },
            locateOptions: {
                enableHighAccuracy: true,
                watch: false,
                setView: true,
                maxZoom: 18
            }
        }).addTo(map);
    }

    
    function showLoadingMap(message) {
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'map-loading';
        loadingDiv.style.cssText = `
            position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
            background: linear-gradient(135deg, rgba(255,255,255,0.95), rgba(248,250,252,0.95)); 
            display: flex; align-items: center; justify-content: center; z-index: 1000; 
            border-radius: 20px; backdrop-filter: blur(5px);
        `;
        loadingDiv.innerHTML = `
            <div style="text-align: center; padding: 35px; background: white; border-radius: 20px; box-shadow: 0 12px 40px rgba(0,0,0,0.15); border: 3px solid #8BC34A;">
                <div style="width: 80px; height: 80px; margin: 0 auto 20px; position: relative;">
                    <i class="fas fa-map-pin fa-3x" style="color: #8BC34A; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);"></i>
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 60px; height: 60px; border: 4px solid #8BC34A; border-radius: 50%; animation: spin 1.5s linear infinite;"></div>
                </div>
                <h3 style="color: #2d5a27; margin: 0 0 12px 0; font-family: 'Poppins'; font-size: 1.3rem;">Buscando tu ubicación</h3>
                <p style="margin: 0; color: #666; font-family: 'Poppins'; font-weight: 500;">${message}</p>
            </div>
        `;
        document.getElementById('map').appendChild(loadingDiv);
    }

    function hideLoadingMap() {
        const loading = document.getElementById('map-loading');
        if (loading) {
            loading.style.opacity = '0';
            setTimeout(() => loading.remove(), 300);
        }
    }

    function createToscasPopup(toscas, distance = null) {
        let distanceHtml = '';
        if (distance) {
            distanceHtml = `
                <div style="background: linear-gradient(135deg, #8BC34A, #4CAF50); color: white; padding: 15px; border-radius: 12px; margin: 15px 0; text-align: center; box-shadow: 0 4px 15px rgba(139,195,74,0.3);">
                    <i class="fas fa-route" style="margin-right: 10px; font-size: 1.2rem;"></i>
                    <strong style="font-size: 1.1rem;">📏 ${distance}</strong><br>
                    <small style="opacity: 0.9;">desde tu ubicación actual</small>
                </div>
            `;
        }
        
        return `
            <div style="font-family: 'Poppins', sans-serif; min-width: 280px; max-width: 320px; line-height: 1.4;">
                <div style="text-align: center; margin-bottom: 18px; padding-bottom: 12px; border-bottom: 2px solid #8BC34A;">
                    <h2 style="color: #2d5a27; margin: 0 0 8px 0; font-size: 1.45rem; font-weight: 700;">🏞️ Las Toscas</h2>
                    <p style="margin: 0 0 4px 0; color: #666; font-weight: 600; font-size: 1.05rem;">Santa Fe Province, Argentina</p>
                    <p style="margin: 0; font-size: 0.88rem; color: #888; font-family: 'Courier New', monospace; letter-spacing: 0.5px;">
                        ${toscas.coords}
                    </p>
                </div>
                ${distanceHtml}
                <div style="font-size: 0.88rem; color: #999; text-align: center; padding-top: 12px; border-top: 1px solid #eee;">
                    <p style="margin: 0 0 4px 0; font-weight: 500;">General Obligado Department</p>
                    <p style="margin: 0; opacity: 0.8;">~100km from Chaco Province</p>
                </div>
            </div>
        `;
    }

    function createUserPopup(userLocation) {
        return `
            <div style="font-family: 'Poppins', sans-serif; text-align: center; min-width: 220px;">
                <h4 style="color: #FF6B6B; margin: 0 0 12px 0; font-size: 1.15rem; font-weight: 600;">📍 Tu ubicación actual</h4>
                <p style="margin: 0 0 8px 0; font-size: 0.95rem; font-family: 'Courier New', monospace; color: #FF6B6B;">
                    ${userLocation.lat.toFixed(6)}° ${userLocation.lng.toFixed(6)}°
                </p>
                <p style="margin: 0; font-size: 0.82rem; color: #999;">Precisión GPS activa</p>
            </div>
        `;
    }

    function calculateDistance(point1, point2) {
        const R = 6371; 
        const φ1 = point1.lat * Math.PI/180;
        const φ2 = point2.lat * Math.PI/180;
        const Δφ = (point2.lat-point1.lat) * Math.PI/180;
        const Δλ = (point2.lng-point1.lng) * Math.PI/180;

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

        const distance = R * c;
        
        if (distance < 0.05) return `${Math.round(distance * 1000)} m`;
        if (distance < 5) return `${distance.toFixed(1)} km`;
        return `${Math.round(distance)} km`;
    }

    function showSuccessMessage(distance, toscas) {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed; top: 25px; right: 25px; 
            background: linear-gradient(135deg, #8BC34A 0%, #4CAF50 100%); 
            color: white; padding: 20px 28px; border-radius: 20px; 
            box-shadow: 0 12px 40px rgba(139,195,74,0.4); z-index: 10001; 
            font-family: 'Poppins', sans-serif; max-width: 340px; 
            border: 2px solid rgba(255,255,255,0.3); backdrop-filter: blur(10px);
            animation: slideInRight 0.4s ease;
        `;
        message.innerHTML = `
            <div style="display: flex; align-items: center;">
                <i class="fas fa-check-circle" style="font-size: 2rem; margin-right: 15px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));"></i>
                <div>
                    <div style="font-size: 1.1rem; font-weight: 700; margin-bottom: 4px;">¡Ubicación encontrada! 🎉</div>
                    <div style="font-size: 1.05rem; font-weight: 600;">
                        Estás a <span style="color: #FFF; font-size: 1.15rem;">${distance}</span><br>
                        <small style="opacity: 0.95; font-weight: 500;">de Las Toscas, Santa Fe</small>
                    </div>
                </div>
                <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                        style="background: none; border: none; color: white; font-size: 1.6rem; margin-left: auto; cursor: pointer; padding: 0 8px; opacity: 0.8;">×</button>
            </div>
        `;
        document.body.appendChild(message);
        
        
        setTimeout(() => {
            if (message.parentElement) {
                message.style.animation = 'slideOutRight 0.3s ease forwards';
                setTimeout(() => message.remove(), 300);
            }
        }, 7000);
    }

    function showFallbackMessage(toscas) {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed; top: 25px; right: 25px; 
            background: linear-gradient(135deg, #FF9800 0%, #F57C00 100%); 
            color: white; padding: 20px 28px; border-radius: 20px; 
            box-shadow: 0 12px 40px rgba(255,152,0,0.4); z-index: 10001; 
            font-family: 'Poppins', sans-serif; max-width: 340px;
            animation: slideInRight 0.4s ease;
        `;
        message.innerHTML = `
            <div style="display: flex; align-items: center;">
                <i class="fas fa-map-marked-alt" style="font-size: 2rem; margin-right: 15px;"></i>
                <div>
                    <div style="font-size: 1.1rem; font-weight: 700; margin-bottom: 4px;">Las Toscas, Santa Fe</div>
                    <div style="font-size: 0.95rem; font-weight: 500;">
                        ${toscas.coords}
                    </div>
                </div>
                <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                        style="background: none; border: none; color: white; font-size: 1.6rem; margin-left: auto; cursor: pointer;">×</button>
            </div>
        `;
        document.body.appendChild(message);
        setTimeout(() => message.remove(), 5000);
    }

    
    setTimeout(initGeoMap, 300);

    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(style);

    // Resto del código (carousel, etc.) permanece igual...
    class ImageCarousel {
        constructor(carouselId) {
            this.carousel = document.getElementById(carouselId);
            this.slides = this.carousel.querySelectorAll('.carousel-slide');
            this.prevBtn = document.querySelector('.prev-btn');
            this.nextBtn = document.querySelector('.next-btn');
            this.indicators = document.querySelectorAll('.indicator');
            this.currentSlide = 0;
            this.slideInterval = 5000;
            this.autoPlayInterval = null;
            this.init();
        }

        init() {
            this.showSlide(this.currentSlide);
            this.bindEvents();
            this.startAutoPlay();
        }

        bindEvents() {
            this.prevBtn.addEventListener('click', () => this.prevSlide());
            this.nextBtn.addEventListener('click', () => this.nextSlide());
            this.indicators.forEach((indicator, index) => {
                indicator.addEventListener('click', () => {
                    this.currentSlide = index;
                    this.showSlide(index);
                });
            });
            this.carousel.addEventListener('mouseenter', () => this.pauseAutoPlay());
            this.carousel.addEventListener('mouseleave', () => this.startAutoPlay());
        }

        showSlide(index) {
            this.slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
            this.indicators.forEach((indicator, i) => indicator.classList.toggle('active', i === index));
            this.currentSlide = index;
        }

        nextSlide() { 
            this.currentSlide = (this.currentSlide + 1) % this.slides.length;
            this.showSlide(this.currentSlide);
        }

        prevSlide() {
            this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
            this.showSlide(this.currentSlide);
        }

        startAutoPlay() {
            this.autoPlayInterval = setInterval(() => this.nextSlide(), this.slideInterval);
        }

        pauseAutoPlay() { clearInterval(this.autoPlayInterval); }
    }

    new ImageCarousel('mainCarousel');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('animate');
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.attraction-card, .location-info, .contact-info').forEach(el => observer.observe(el));

    const contactForm = document.querySelector('.contact-form');
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        setTimeout(() => {
            alert('¡Gracias por tu mensaje! Te contactaremos pronto. 🌟');
            this.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }, 2000);
    });

    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const heroVideo = document.querySelector('.hero-video');
        if (heroVideo) heroVideo.style.transform = `translateY(${scrolled * 0.5}px)`;
        
        const scrollTop = window.pageYOffset;
        const docHeight = document.body.offsetHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        document.documentElement.style.setProperty('--scroll-progress', `${scrollPercent}%`);
    });
});
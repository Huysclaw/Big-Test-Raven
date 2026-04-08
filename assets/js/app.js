// --- CLOCK ---
function showTime() {
    const time = new Date().toLocaleTimeString();
    document.getElementById('clock').innerText = "Current time: " + time;
}
setInterval(showTime, 1000);
showTime();

// --- MODE TOGGLE ---
const modeBtn = document.getElementById('mode-toggle');
modeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
});

// --- TAB SWITCHING ---
const tabBtns = document.querySelectorAll('.tab-btn');
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
    });
});

// --- CAROUSEL ---
// Wrap in a function so it only runs when elements exist
function initCarousel() {
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;

    function goToSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        currentSlide = index;
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    document.getElementById('next').addEventListener('click', () => {
        goToSlide((currentSlide + 1) % slides.length);
    });

    document.getElementById('prev').addEventListener('click', () => {
        goToSlide((currentSlide - 1 + slides.length) % slides.length);
    });

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => goToSlide(index));
    });
}

// Run initCarousel only when the Gallery tab is clicked
document.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.dataset.tab === 'tab3') {
        btn.addEventListener('click', initCarousel, { once: true }); 
        // "once: true" means it only runs initCarousel the FIRST time you click Gallery
    }
});
// --- ACCORDION ---
const accordionBtns = document.querySelectorAll('.accordion-btn');

accordionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const panel = btn.nextElementSibling; // Grabs the panel right below the button
        const isOpen = panel.classList.contains('open');

        // Close ALL panels first
        document.querySelectorAll('.accordion-panel').forEach(p => p.classList.remove('open'));
        document.querySelectorAll('.accordion-btn').forEach(b => b.classList.remove('open'));

        // If it wasn't open before, open it now
        if (!isOpen) {
            panel.classList.add('open');
            btn.classList.add('open');
        }
    });
});
// --- ANIMATED COUNTERS ---
function animateCounter(el) {
    const target = parseInt(el.dataset.target); // Grab the target number
    const duration = 1500; // Total time in milliseconds
    const stepTime = 20; // How often to update (every 20ms)
    const steps = duration / stepTime; // How many steps total
    const increment = target / steps; // How much to add each step
    let current = 0;

    const timer = setInterval(() => {
        current += increment;
        el.innerText = Math.floor(current); // Round down so no decimals

        if (current >= target) {
            el.innerText = target; // Make sure we land exactly on target
            clearInterval(timer); // Stop the timer
        }
    }, stepTime);
}

// Use IntersectionObserver — fires when element scrolls into view
const counters = document.querySelectorAll('.counter');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) { // "Is this element visible on screen?"
            animateCounter(entry.target);
            observer.unobserve(entry.target); // Only animate once
        }
    });
});

counters.forEach(counter => observer.observe(counter));
// --- CONTACT FORM VALIDATION ---
const form = document.getElementById('contact-form');

form.addEventListener('submit', (e) => {
    e.preventDefault(); // Stops the page from refreshing on submit

    // Grab values and trim whitespace
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    let isValid = true; // Assume form is valid, flip to false if anything fails

    // Validate name
    if (name === '') {
        showError('name', 'name-error');
        isValid = false;
    } else {
        clearError('name', 'name-error');
    }

    // Validate email — must contain @ and a dot
    if (!email.includes('@') || !email.includes('.')) {
        showError('email', 'email-error');
        isValid = false;
    } else {
        clearError('email', 'email-error');
    }

    // Validate message
    if (message === '') {
        showError('message', 'message-error');
        isValid = false;
    } else {
        clearError('message', 'message-error');
    }

    // If everything passed show success
    if (isValid) {
        document.getElementById('success-msg').style.display = 'block';
        form.reset(); // Clears all the fields
    }
});

function showError(fieldId, errorId) {
    document.getElementById(fieldId).classList.add('invalid');
    document.getElementById(errorId).classList.add('visible');
}

function clearError(fieldId, errorId) {
    document.getElementById(fieldId).classList.remove('invalid');
    document.getElementById(errorId).classList.remove('visible');
}
// --- WEATHER API ---
// We use OpenMeteo — completely free, no API key needed!
async function getWeather() {
    try {
        // Step 1: Get the user's coordinates from their browser
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            // Step 2: Fetch weather data using those coordinates
            const response = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=fahrenheit`
            );
            const data = await response.json();

            // Step 3: Pull out the values we need
            const temp = Math.round(data.current_weather.temperature);
            const windspeed = data.current_weather.windspeed;

            // Step 4: Display them on the page
            document.getElementById('weather-temp').innerText = `${temp}°F`;
            document.getElementById('weather-desc').innerText = `Wind: ${windspeed} mph`;
            document.getElementById('weather-location').innerText = `📍 Your Location`;
        });
    } catch (error) {
        document.getElementById('weather-temp').innerText = 'Unavailable';
        console.error('Weather error:', error);
    }
}

// --- RANDOM FACTS API ---
async function getFact() {
    try {
        document.getElementById('fact-text').innerText = 'Loading...';

        const response = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en');
        const data = await response.json();

        document.getElementById('fact-text').innerText = data.text;
    } catch (error) {
        document.getElementById('fact-text').innerText = 'Could not load fact. Try again!';
        console.error('Fact error:', error);
    }
}

// Run both on page load
getWeather();
getFact();

// New fact button
document.getElementById('new-fact-btn').addEventListener('click', getFact);
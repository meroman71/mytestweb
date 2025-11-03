const birthdateInput = document.getElementById('birthdate');
const calculateBtn = document.getElementById('calculate-btn');
const darkModeToggle = document.getElementById('dark-mode-toggle');
const langToggle = document.getElementById('lang-toggle');
const datetimeContainer = document.getElementById('datetime-container');

// Result elements
const ageResult = document.getElementById('age-result');
const generationResult = document.getElementById('generation-result');
const horoscopeResult = document.getElementById('horoscope-result');
const horoscopeTraitsCard = document.getElementById('horoscope-traits-card');
const celebsList = document.getElementById('celebs-list');
const eventsList = document.getElementById('events-list');
const horoscopeTraitsResult = document.getElementById('horoscope-traits-result');

// Result cards
const ageCard = document.getElementById('age-card');
const generationCard = document.getElementById('generation-card');
const horoscopeCard = document.getElementById('horoscope-card');
const celebsCard = document.getElementById('celebs-card');
const eventsCard = document.getElementById('events-card');

let currentLang = 'en';
let lastCalculatedData = {};

// --- TRANSLATIONS ---
const translations = {
    en: {
        age_title: 'Your Age', gen_title: 'Your Generation',         horoscope_title: 'Your Horoscope',
        horoscope_traits_title: 'Horoscope Traits',
        celebs_title: 'Famous Birthdays', events_title: 'On This Day in History',
        calc_button: 'Calculate Age', lang_button: 'AR',
        years: 'years', months: 'months', days: 'days',
        'The Greatest Generation': 'The Greatest Generation', 'The Silent Generation': 'The Silent Generation',
        'Baby Boomers': 'Baby Boomers', 'Generation X': 'Generation X', 'Millennials (Gen Y)': 'Millennials (Gen Y)',
        'Generation Z': 'Generation Z', 'Generation Alpha': 'Generation Alpha',
        'Aries': 'Aries', 'Taurus': 'Taurus', 'Gemini': 'Gemini', 'Cancer': 'Cancer', 'Leo': 'Leo', 'Virgo': 'Virgo', 'Libra': 'Libra', 'Scorpio': 'Scorpio', 'Sagittarius': 'Sagittarius', 'Capricorn': 'Capricorn', 'Aquarius': 'Aquarius', 'Pisces': 'Pisces',
        no_data: 'Could not retrieve data for this day.'
    },
    ar: {
        age_title: 'عمرك', gen_title: 'الجيل الذي تنتمي إليه',        horoscope_title: 'برجك الفلكي',
        horoscope_traits_title: 'صفات البرج',
        celebs_title: 'مشاهير ولدوا في مثل هذا اليوم', events_title: 'حدث في مثل هذا اليوم',
        calc_button: 'احسب العمر', lang_button: 'EN',
        years: 'سنوات', months: 'أشهر', days: 'أيام',
        'The Greatest Generation': 'الجيل الأعظم', 'The Silent Generation': 'الجيل الصامت',
        'Baby Boomers': 'جيل الطفرة السكانية', 'Generation X': 'الجيل إكس', 'Millennials (Gen Y)': 'جيل الألفية',
        'Generation Z': 'الجيل زد', 'Generation Alpha': 'جيل ألفا',
        'Aries': 'الحمل', 'Taurus': 'الثور', 'Gemini': 'الجوزاء', 'Cancer': 'السرطان', 'Leo': 'الأسد', 'Virgo': 'العذراء', 'Libra': 'الميزان', 'Scorpio': 'العقرب', 'Sagittarius': 'القوس', 'Capricorn': 'الجدي', 'Aquarius': 'الدلو', 'Pisces': 'الحوت',
        no_data: 'تعذر استرداد البيانات لهذا اليوم.'
    }
};

const horoscopeTraits = {
    en: {
        'Aries': 'Courageous, determined, confident, enthusiastic, optimistic, honest, passionate.',
        'Taurus': 'Reliable, patient, practical, devoted, responsible, stable.',
        'Gemini': 'Gentle, affectionate, curious, adaptable, ability to learn quickly and exchange ideas.',
        'Cancer': 'Tenacious, highly imaginative, loyal, emotional, sympathetic, persuasive.',
        'Leo': 'Creative, passionate, generous, warm-hearted, cheerful, humorous.',
        'Virgo': 'Loyal, analytical, kind, hardworking, practical.',
        'Libra': 'Cooperative, diplomatic, gracious, fair-minded, social.',
        'Scorpio': 'Resourceful, brave, passionate, stubborn, a true friend.',
        'Sagittarius': 'Generous, idealistic, great sense of humor.',
        'Capricorn': 'Responsible, disciplined, self-control, good managers.',
        'Aquarius': 'Progressive, original, independent, humanitarian.',
        'Pisces': 'Compassionate, artistic, intuitive, gentle, wise, musical.'
    },
    ar: {
        'Aries': 'شجاع، حازم، واثق، متحمس، متفائل، صادق، عاطفي.',
        'Taurus': 'موثوق، صبور، عملي، مخلص، مسؤول، مستقر.',
        'Gemini': 'لطيف، حنون، فضولي، قابل للتكيف، لديه قدرة على التعلم السريع وتبادل الأفكار.',
        'Cancer': 'عنيد، واسع الخيال، مخلص، عاطفي، متعاطف، مقنع.',
        'Leo': 'مبدع، عاطفي، كريم، دافئ القلب، مبتهج، فكاهي.',
        'Virgo': 'مخلص، تحليلي، لطيف، مجتهد، عملي.',
        'Libra': 'متعاون، دبلوماسي، كريم، منصف، اجتماعي.',
        'Scorpio': 'واسع الحيلة، شجاع، عاطفي، عنيد، صديق حقيقي.',
        'Sagittarius': 'كريم، مثالي، يتمتع بروح الدعابة.',
        'Capricorn': 'مسؤول، منضبط، يمتلك ضبط النفس، مدير جيد.',
        'Aquarius': 'تقدمي، أصيل، مستقل، إنساني.',
        'Pisces': 'رحيم، فني، حدسي، لطيف، حكيم، موسيقي.'
    }
};

// --- FUNCTIONS ---

async function fetchHistoricalData(month, day, lang = 'en') {
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const apiUrl = `https://api.wikimedia.org/feed/v1/wikipedia/${lang}/onthisday/all/${mm}/${dd}`;

    try {
        const response = await fetch(apiUrl, { headers: { 'Accept': 'application/json' } });
        if (!response.ok) throw new Error(`Network response was not ok: ${response.statusText}`);
        
        const data = await response.json();
        
        const celebrities = data.births ? data.births.slice(0, 2).map(item => `${item.text} (ولد ${item.year})`) : null;
        const events = data.events ? data.events.slice(0, 2).map(item => `${item.text} (${item.year})`) : null;

        return { celebrities, events };
    } catch (error) {
        console.error("Failed to fetch historical data from Wikipedia API:", error);
        return { celebrities: null, events: null };
    }
}

function displayHistoricalData(historical) {
    celebsList.innerHTML = '';
    if (historical && historical.celebrities) {
        historical.celebrities.forEach(celeb => {
            const li = document.createElement('li');
            li.textContent = celeb;
            celebsList.appendChild(li);
        });
    } else {
        celebsList.innerHTML = `<li>${translations[currentLang].no_data}</li>`;
    }

    eventsList.innerHTML = '';
    if (historical && historical.events) {
        historical.events.forEach(event => {
            const li = document.createElement('li');
            li.textContent = event;
            eventsList.appendChild(li);
        });
    } else {
        eventsList.innerHTML = `<li>${translations[currentLang].no_data}</li>`;
    }
}

function hideCards() {
    [ageCard, generationCard, horoscopeCard, celebsCard, eventsCard, horoscopeTraitsCard].forEach(card => card.style.display = 'none');
}

function showCards() {
    [ageCard, generationCard, horoscopeCard, celebsCard, eventsCard, horoscopeTraitsCard].forEach(card => card.style.display = 'flex');
}

function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    datetimeContainer.textContent = now.toLocaleDateString(currentLang === 'ar' ? 'ar-EG' : 'en-US', options);
}

function getHoroscope(day, month) {
    if ((month == 3 && day >= 21) || (month == 4 && day <= 19)) return 'Aries';
    if ((month == 4 && day >= 20) || (month == 5 && day <= 20)) return 'Taurus';
    if ((month == 5 && day >= 21) || (month == 6 && day <= 20)) return 'Gemini';
    if ((month == 6 && day >= 21) || (month == 7 && day <= 22)) return 'Cancer';
    if ((month == 7 && day >= 23) || (month == 8 && day <= 22)) return 'Leo';
    if ((month == 8 && day >= 23) || (month == 9 && day <= 22)) return 'Virgo';
    if ((month == 9 && day >= 23) || (month == 10 && day <= 22)) return 'Libra';
    if ((month == 10 && day >= 23) || (month == 11 && day <= 21)) return 'Scorpio';
    if ((month == 11 && day >= 22) || (month == 12 && day <= 21)) return 'Sagittarius';
    if ((month == 12 && day >= 22) || (month == 1 && day <= 19)) return 'Capricorn';
    if ((month == 1 && day >= 20) || (month == 2 && day <= 18)) return 'Aquarius';
    if ((month == 2 && day >= 19) || (month == 3 && day <= 20)) return 'Pisces';
}

function applyTranslations() {
    const trans = translations[currentLang];
    document.querySelectorAll('[data-key]').forEach(element => {
        const key = element.getAttribute('data-key');
        element.textContent = trans[key];
    });
    calculateBtn.textContent = trans.calc_button;
    langToggle.textContent = trans.lang_button;
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';

    if (lastCalculatedData.generation) {
        generationResult.textContent = trans[lastCalculatedData.generation] || lastCalculatedData.generation;
        horoscopeResult.textContent = trans[lastCalculatedData.horoscope] || lastCalculatedData.horoscope;
        horoscopeTraitsResult.textContent = horoscopeTraits[currentLang][lastCalculatedData.horoscope] || '';
        
        const { years, months, days } = lastCalculatedData.age;
        if (currentLang === 'ar') {
            ageResult.innerHTML = `<span>${days}</span> <span class="label">${trans.days}</span> و <span>${months}</span> <span class="label">${trans.months}</span> و <span>${years}</span> <span class="label">${trans.years}</span>`;
        } else {
            ageResult.innerHTML = `<span>${years}</span> <span class="label">${trans.years}</span>, <span>${months}</span> <span class="label">${trans.months}</span>, and <span>${days}</span> <span class="label">${trans.days}</span>`;
        }
    }
    updateDateTime();
}

async function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    applyTranslations();

    // If a date has been calculated, re-fetch historical data in the new language
    if (lastCalculatedData.month && lastCalculatedData.day) {
        const historical = await fetchHistoricalData(lastCalculatedData.month, lastCalculatedData.day, currentLang);
        displayHistoricalData(historical);
    }
}

// --- EVENT LISTENERS ---

darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    darkModeToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
});

langToggle.addEventListener('click', toggleLanguage);

calculateBtn.addEventListener('click', async () => {
    const birthdate = new Date(birthdateInput.value);
    if (isNaN(birthdate.getTime())) {
        hideCards();
        ageCard.style.display = 'flex';
        ageResult.innerHTML = '<span style="color: red;">Please enter a valid date.</span>';
        return;
    }

    showCards();

    // --- Calculations ---
    const today = new Date();
    let years = today.getFullYear() - birthdate.getFullYear();
    let months = today.getMonth() - birthdate.getMonth();
    let days = today.getDate() - birthdate.getDate();
    if (days < 0) { months--; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }

    const birthYear = birthdate.getFullYear();
    let generation = '';
    if (birthYear >= 1901 && birthYear <= 1927) { generation = 'The Greatest Generation'; }
    else if (birthYear >= 1928 && birthYear <= 1945) { generation = 'The Silent Generation'; }
    else if (birthYear >= 1946 && birthYear <= 1964) { generation = 'Baby Boomers'; }
    else if (birthYear >= 1965 && birthYear <= 1980) { generation = 'Generation X'; }
    else if (birthYear >= 1981 && birthYear <= 1996) { generation = 'Millennials (Gen Y)'; }
    else if (birthYear >= 1997 && birthYear <= 2012) { generation = 'Generation Z'; }
    else if (birthYear >= 2013) { generation = 'Generation Alpha'; }

    const day = birthdate.getDate();
    const month = birthdate.getMonth() + 1;
    const horoscope = getHoroscope(day, month);
    horoscopeTraitsResult.textContent = horoscopeTraits[currentLang][horoscope];

    // --- Store and Translate Basic Data ---
    lastCalculatedData = { age: { years, months, days }, generation, horoscope, month, day };
    applyTranslations();

    // --- Fetch and Populate Historical Data ---
    const historical = await fetchHistoricalData(month, day, currentLang);
    displayHistoricalData(historical);
});

// --- INITIALIZATION ---
hideCards();
updateDateTime();
setInterval(updateDateTime, 1000);
applyTranslations();
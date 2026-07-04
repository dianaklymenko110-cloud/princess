const cards = document.querySelectorAll('.slide-card');
const infoBlocks = document.querySelectorAll('.info-block');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

let currentIndex = 0;

function updateSlider(index) {
    // 1. Сбрасываем классы у всех карточек
    cards.forEach(card => {
        card.classList.remove('active', 'prev', 'next');
    });
    infoBlocks.forEach(block => block.classList.remove('active'));

    // 2. Рассчитываем индексы для 3D эффекта круга
    const total = cards.length;
    currentIndex = (index + total) % total;
    
    const prevIndex = (currentIndex - 1 + total) % total;
    const nextIndex = (currentIndex + 1) % total;

    // 3. Раздаем новые классы
    cards[currentIndex].classList.add('active');
    cards[prevIndex].classList.add('prev');
    cards[nextIndex].classList.add('next');

    // 4. Показываем нужное описание справа
    const targetId = cards[currentIndex].getAttribute('data-target');
    document.getElementById(targetId).classList.add('active');
}

// Клик по стрелочкам
prevBtn.addEventListener('click', () => updateSlider(currentIndex - 1));
nextBtn.addEventListener('click', () => updateSlider(currentIndex + 1));

// --- ИНТЕРАКТИВ С ПРЕДСКАЗАНИЯМИ ---
const magicActionBtn = document.getElementById('magicActionBtn');
const predictionText = document.getElementById('predictionText');

const predictions = [
    "Сегодня твоя интуиция на высоте! Доверяй ей 👑",
    "Звезды говорят: идеальное время для кодинга и чая 🌸",
    "Твоя энергия сияет! Любое дело завершится успехом ✨",
    "Прекрасный день, чтобы порадовать себя чем-то вкусным 🍰",
    "Магия внутри тебя. Включай таймер и покажи класс 🎀",
    "Кто-то сегодня очень гордится твоими успехами! 🥰"
];

magicActionBtn.addEventListener('click', () => {
    const randomIndex = Math.floor(Math.random() * predictions.length);
    predictionText.style.opacity = 0;
    
    setTimeout(() => {
        predictionText.textContent = predictions[randomIndex];
        predictionText.style.color = "#ff69b4";
        predictionText.style.fontWeight = "bold";
        predictionText.style.opacity = 1;
    }, 200);
});

// Инициализируем слайдер при загрузке
updateSlider(0);
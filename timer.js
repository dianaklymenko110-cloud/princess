// --- ЖИВЫЕ ЧАСЫ ---
function updateClock() {
    const now = new Date();
    let hours = now.getHours(), minutes = now.getMinutes(), seconds = now.getSeconds();
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    seconds = seconds < 10 ? '0' + seconds : seconds;
    const liveClock = document.getElementById('liveClock');
    if (liveClock) liveClock.textContent = `${hours}:${minutes}:${seconds}`;
}
setInterval(updateClock, 1000);
updateClock();

// --- ТАЙМЕР ФОКУСА ---
let timerInterval = null, timeLeft = 25 * 60, isRunning = false, currentPresetMinutes = 25;

const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const customInput = document.getElementById('customMinutes');

function updateDisplay() {
    let mins = Math.floor(timeLeft / 60), secs = timeLeft % 60;
    mins = mins < 10 ? '0' + mins : mins;
    secs = secs < 10 ? '0' + secs : secs;
    if (timerDisplay) timerDisplay.textContent = `${mins}:${secs}`;
}

function setPreset(minutes) {
    stopTimer();
    currentPresetMinutes = minutes;
    if (customInput) customInput.value = minutes;
    timeLeft = minutes * 60;
    if (timerDisplay) timerDisplay.classList.remove('finished');
    updateDisplay();
}

function startTimer() {
    isRunning = true;
    if (startBtn) { startBtn.textContent = "Пауза"; startBtn.style.background = "#ff69b4"; }
    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateDisplay();
        } else {
            clearInterval(timerInterval);
            isRunning = false;
            if (startBtn) { startBtn.textContent = "Старт"; startBtn.style.background = "#ffb6c1"; }
            if (timerDisplay) timerDisplay.classList.add('finished');
            
            // НАЧИСЛЕНИЕ ЗВЁЗД ЗА СЕССИЮ
            awardStars();
        }
    }, 1000);
}

function awardStars() {
    let starsEarned = 0;
    let focusMinutes = currentPresetMinutes;

    if (focusMinutes === 15) starsEarned = 5;
    else if (focusMinutes === 25) starsEarned = 10;
    else starsEarned = Math.floor(focusMinutes * 0.4); // для кастомного времени

    // Загружаем текущие данные
    let totalStars = parseInt(localStorage.getItem('focus_stars')) || 0;
    let todayMinutes = parseInt(localStorage.getItem('focus_today_minutes')) || 0;
    let megaBonusClaimed = localStorage.getItem('focus_mega_bonus_claimed') === 'true';
    let todayDate = new Date().toDateString();
    let lastSavedDate = localStorage.getItem('focus_last_date') || "";

    // Сброс ежедневных минут, если наступил новый день
    if (todayDate !== lastSavedDate) {
        todayMinutes = 0;
        megaBonusClaimed = false;
        localStorage.setItem('focus_last_date', todayDate);
    }

    totalStars += starsEarned;
    todayMinutes += focusMinutes;

    alert(`🎉 Сессия завершена! Вы сфокусировались на ${focusMinutes} мин. Получено: +${starsEarned} 🌟`);

    // МЕГА БОНУС: 3 часа = 180 минут концентрации в день
    if (todayMinutes >= 180 && !megaBonusClaimed) {
        totalStars += 200;
        megaBonusClaimed = true;
        alert(`🏆 МЕГА БОНУС! Вы посвятили фокусу более 3 часов за сегодня! Получено: +200 🌟`);
    }

    localStorage.setItem('focus_stars', totalStars);
    localStorage.setItem('focus_today_minutes', todayMinutes);
    localStorage.setItem('focus_mega_bonus_claimed', megaBonusClaimed);
    
    updateDisplay();
}

function stopTimer() { isRunning = false; clearInterval(timerInterval); if (startBtn) { startBtn.textContent = "Старт"; startBtn.style.background = "#ffb6c1"; } }
function toggleTimer() { if (isRunning) stopTimer(); else startTimer(); }
function resetTimer() { stopTimer(); let val = customInput ? parseInt(customInput.value) : 25; timeLeft = (val || 25) * 60; updateDisplay(); }

if (startBtn) startBtn.addEventListener('click', toggleTimer);
if (resetBtn) resetBtn.addEventListener('click', resetTimer);
if (customInput) {
    customInput.addEventListener('input', () => {
        stopTimer();
        let val = parseInt(customInput.value) || 1;
        currentPresetMinutes = val;
        timeLeft = val * 60;
        updateDisplay();
    });
}

const b5 = document.getElementById('btn5'), b15 = document.getElementById('btn15'), b25 = document.getElementById('btn25');
if (b5) b5.addEventListener('click', () => setPreset(5));
if (b15) b15.addEventListener('click', () => setPreset(15));
if (b25) b25.addEventListener('click', () => setPreset(25));
updateDisplay();
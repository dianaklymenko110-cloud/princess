document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. ЗАГРУЗКА ДАННЫХ И ПЕРЕМЕННЫХ
    // ==========================================
    let stars = parseInt(localStorage.getItem('focus_stars'), 10) || 0;
    let food = parseInt(localStorage.getItem('focus_food'), 10) || 0;
    let todayMinutes = parseInt(localStorage.getItem('focus_today_minutes'), 10) || 0;

    let ownedCats = JSON.parse(localStorage.getItem('owned_cats')) || [1];
    let ownedItems = JSON.parse(localStorage.getItem('owned_items')) || [];
    let catHunger = JSON.parse(localStorage.getItem('cat_hunger')) || { 1: true };

    let lastCheckIn = localStorage.getItem('last_check_in') || "";

    // Координаты мебели, чтобы они сохранялись при перезагрузке страницы!
    let furniturePositions = JSON.parse(localStorage.getItem('furniture_positions')) || {
        bed: { bottom: '40px', left: '320px' },
        bath: { bottom: '40px', left: '30px' }
    };

    const catsShop = [
        { id: 1, name: "Зефирка 🐱", cost: 0, svg: `<svg viewBox="0 0 16 16" width="55" height="55"><rect x="4" y="11" width="8" height="4" fill="#ffffff"/><rect x="3" y="6" width="10" height="6" fill="#ffffff"/><rect x="3" y="3" width="2" height="3" fill="#ffffff"/><rect x="11" y="3" width="2" height="3" fill="#ffffff"/><rect x="4" y="4" width="1" height="1" fill="#ffb6c1"/><rect x="11" y="4" width="1" height="1" fill="#ffb6c1"/><rect x="5" y="7" width="1" height="1" fill="#222222"/><rect x="10" y="7" width="1" height="1" fill="#222222"/><rect x="7" y="8" width="2" height="1" fill="#ffb6c1"/></svg>` },
        { id: 2, name: "Персик 🐈", cost: 40, svg: `<svg viewBox="0 0 16 16" width="55" height="55"><rect x="4" y="11" width="8" height="4" fill="#ffb97b"/><rect x="3" y="6" width="10" height="6" fill="#ffb97b"/><rect x="3" y="3" width="2" height="3" fill="#ffb97b"/><rect x="11" y="3" width="2" height="3" fill="#ffb97b"/><rect x="4" y="4" width="1" height="1" fill="#ff9e4a"/><rect x="11" y="4" width="1" height="1" fill="#ff9e4a"/><rect x="5" y="7" width="1" height="1" fill="#332211"/><rect x="10" y="7" width="1" height="1" fill="#332211"/><rect x="7" y="8" width="2" height="1" fill="#ff9e4a"/></svg>` },
        { id: 3, name: "Черныш 🐈‍⬛", cost: 100, svg: `<svg viewBox="0 0 16 16" width="55" height="55"><rect x="4" y="11" width="8" height="4" fill="#333333"/><rect x="3" y="6" width="10" height="6" fill="#333333"/><rect x="3" y="3" width="2" height="3" fill="#333333"/><rect x="11" y="3" width="2" height="3" fill="#333333"/><rect x="4" y="4" width="1" height="1" fill="#ffb6c1"/><rect x="11" y="4" width="1" height="1" fill="#ffb6c1"/><rect x="5" y="7" width="1" height="1" fill="#ffee55"/><rect x="10" y="7" width="1" height="1" fill="#ffee55"/><rect x="7" y="8" width="2" height="1" fill="#ffb6c1"/></svg>` }
    ];

    const itemsShop = [
        { id: 101, name: "Миска с молоком 🥛", cost: 5, type: "food", desc: "1 порция еды (+2🌟 за квест)" },
        { id: 102, name: "Розовый коврик 🧼", cost: 25, type: "decor", desc: "Уютное место для сна" },
        { id: 103, name: "Игровой комплекс 🏰", cost: 75, type: "decor", desc: "Шикарная башня для игр" }
    ];

    const catPhrases = ["Муррр! 🎀", "Погнали кодить? 💻", "Эстетика 10/10! ✨", "Мяу! Сфокусируйся! ⭐"];

    let currentTab = 'cats';

    const roomView = document.getElementById('roomView');
    const shopGrid = document.getElementById('shopGrid');
    const tabCatsBtn = document.getElementById('tabCatsBtn');
    const tabItemsBtn = document.getElementById('tabItemsBtn');

    // Ссылки на динамические объекты мебели
    let bedElement = null;
    let bathElement = null;

    // ==========================================
    // 2. ОБНОВЛЕНИЕ БАЛАНСА И СТАТУСОВ
    // ==========================================
    function updateStatus() {
        document.getElementById('starBal').textContent = `${stars} 🌟`;
        document.getElementById('foodCount').textContent = `${food} 🍗`;
        document.getElementById('todayFocus').textContent = `${todayMinutes} мин`;
        
        localStorage.setItem('focus_stars', stars);
        localStorage.setItem('focus_food', food);
        localStorage.setItem('owned_cats', JSON.stringify(ownedCats));
        localStorage.setItem('owned_items', JSON.stringify(ownedItems));
        localStorage.setItem('cat_hunger', JSON.stringify(catHunger));
        localStorage.setItem('furniture_positions', JSON.stringify(furniturePositions));
    }

    function switchTab(tab) {
        currentTab = tab;
        tabCatsBtn.classList.toggle('active', tab === 'cats');
        tabItemsBtn.classList.toggle('active', tab === 'items');
        renderShop();
    }

    // ==========================================
    // 3. МАГАЗИН
    // ==========================================
    function renderShop() {
        if (!shopGrid) return; shopGrid.innerHTML = '';
        const database = currentTab === 'cats' ? catsShop : itemsShop;

        database.forEach(item => {
            const isCat = currentTab === 'cats';
            const isOwned = isCat ? ownedCats.includes(item.id) : (item.type !== 'food' && ownedItems.includes(item.id));
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'shop-item';
            itemDiv.innerHTML = `
                <div class="item-meta">
                    <h4>${item.name}</h4>
                    <p>${item.desc || 'Муркалкаа'}</p>
                </div>
                <button class="buy-btn" ${isOwned || stars < item.cost ? 'disabled' : ''} id="buy-${item.id}">
                    ${isOwned ? 'Куплено' : `Купить: ${item.cost} 🌟`}
                </button>
            `;
            shopGrid.appendChild(itemDiv);

            const btn = document.getElementById(`buy-${item.id}`);
            if (btn && !isOwned) {
                btn.addEventListener('click', () => buyItem(item.id, item.cost, item.type || 'cat'));
            }
        });
    }

    function buyItem(id, cost, type) {
        if (stars >= cost) {
            stars -= cost;
            if (type === 'cat') { ownedCats.push(id); catHunger[id] = true; }
            else if (type === 'food') { food += 1; }
            else { ownedItems.push(id); }
            updateStatus(); renderShop(); renderRoom();
        }
    }

    // ==========================================
    // 4. ОТРИСОВКА КОМНАТЫ И ПЕРЕТАСКИВАЕМОЙ МЕБЕЛИ
    // ==========================================
    function renderRoom() {
        if (!roomView) return;
        
        // Очищаем комнату, оставляя только розовый пол
        roomView.innerHTML = '<div class="room-floor"></div>';

        renderCheckInButton(); 
        spawnMagicDust();

        // 1. Создаём ПЕРЕТАСКИВАЕМУЮ КРОВАТЬ
        bedElement = document.createElement('div');
        bedElement.className = 'pet-element';
        bedElement.style.fontSize = '50px';
        bedElement.style.bottom = furniturePositions.bed.bottom;
        bedElement.style.left = furniturePositions.bed.left;
        bedElement.textContent = '🛏️';
        roomView.appendChild(bedElement);
        initDragAndDrop(bedElement, 'furniture', 'bed');

        // 2. Создаём ПЕРЕТАСКИВАЕМУЮ ВАННУ
        bathElement = document.createElement('div');
        bathElement.className = 'pet-element';
        bathElement.style.fontSize = '50px';
        bathElement.style.bottom = furniturePositions.bath.bottom;
        bathElement.style.left = furniturePositions.bath.left;
        bathElement.textContent = '🛁';
        roomView.appendChild(bathElement);
        initDragAndDrop(bathElement, 'furniture', 'bath');

        // Дополнительный декор из магазина
        if (ownedItems.includes(102)) { 
            let rug = document.createElement('div');
            rug.className = 'pet-element'; rug.style.fontSize = '45px';
            rug.style.bottom = '5px'; rug.style.left = '140px'; rug.textContent = '🧼';
            roomView.appendChild(rug); initDragAndDrop(rug, 'decor');
        }
        if (ownedItems.includes(103)) { 
            let tower = document.createElement('div');
            tower.className = 'pet-element'; tower.style.fontSize = '60px';
            tower.style.bottom = '75px'; tower.style.left = '200px'; tower.textContent = '🏰';
            roomView.appendChild(tower); initDragAndDrop(tower, 'decor');
        }

        // Рендерим котиков
        const positions = [{ bottom: '100px', left: '140px' }, { bottom: '110px', left: '70px' }];
        ownedCats.forEach((catId, index) => {
            const catData = catsShop.find(c => c.id === catId);
            if (!catData) return;
            const pos = positions[index] || { bottom: '100px', left: '100px' };
            const isHungry = catHunger[catId];

            const catWrapper = document.createElement('div');
            catWrapper.className = `pet-element cat-alive ${isHungry ? 'cat-hungry-shake' : ''}`;
            catWrapper.style.bottom = pos.bottom; 
            catWrapper.style.left = pos.left;
            catWrapper.id = `cat-${catId}`;
            catWrapper.innerHTML = catData.svg;

            if (isHungry) {
                catWrapper.innerHTML += `<div class="bubble bubble-hunger">Хочу еды! 🍗</div>`;
            }

            roomView.appendChild(catWrapper);
            initDragAndDrop(catWrapper, 'cat', catId);
        });
    }

    // ==========================================
    // 5. УНИВЕРСАЛЬНАЯ СИСТЕМА DRAG-AND-DROP
    // ==========================================
    function initDragAndDrop(element, type, idOrKey) {
        let isDragging = false;
        let startX, startY, initialBottom, initialLeft;

        const onMouseDown = (e) => {
            if (e.target.closest('.bubble-hunger')) return; // Клик по баблу еды не срывает drag

            e.preventDefault();
            isDragging = true;
            element.classList.add('cat-dragging');
            
            startX = e.clientX || e.touches[0].clientX;
            startY = e.clientY || e.touches[0].clientY;
            
            initialLeft = parseInt(getComputedStyle(element).left) || 0;
            initialBottom = parseInt(getComputedStyle(element).bottom) || 0;

            document.addEventListener(e.type === 'mousedown' ? 'mousemove' : 'touchmove', onMouseMove);
            document.addEventListener(e.type === 'mousedown' ? 'mouseup' : 'touchend', onMouseUp);
        };

        const onMouseMove = (e) => {
            if (!isDragging) return;
            e.preventDefault();

            const currentX = e.clientX || e.touches[0].clientX;
            const currentY = e.clientY || e.touches[0].clientY;

            const dx = currentX - startX;
            const dy = currentY - startY;

            let newLeft = initialLeft + dx;
            let newBottom = initialBottom - dy;

            // Ограничиваем передвижение рамками комнаты (и белой зоной, и розовой!)
            const rect = roomView.getBoundingClientRect();
            const elRect = element.getBoundingClientRect();
            
            const maxLeft = rect.width - elRect.width;
            const maxBottom = rect.height - elRect.height;

            element.style.left = `${Math.max(0, Math.min(newLeft, maxLeft))}px`;
            element.style.bottom = `${Math.max(0, Math.min(newBottom, maxBottom))}px`;
        };

        const onMouseUp = () => {
            if (!isDragging) return;
            isDragging = false;
            element.classList.remove('cat-dragging');

            document.removeEventListener('mousemove', onMouseMove); document.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('touchmove', onMouseMove); document.removeEventListener('touchend', onMouseUp);

            // Сохраняем новые координаты, если двигали кровать или ванну
            if (type === 'furniture') {
                furniturePositions[idOrKey].left = element.style.left;
                furniturePositions[idOrKey].bottom = element.style.bottom;
                updateStatus();
            } 
            // Если двигали котика — проверяем, попал ли он на мебель
            else if (type === 'cat') {
                handleCatDropEvents(element, idOrKey);
            }
        };

        element.addEventListener('mousedown', onMouseDown);
        element.addEventListener('touchstart', onMouseDown);
    }

    // Проверка столкновения котика с мебелью (центр в центр)
    function isColliding(el1, el2) {
        if (!el1 || !el2) return false;
        const r1 = el1.getBoundingClientRect();
        const r2 = el2.getBoundingClientRect();

        return !(r1.right < r2.left || 
                 r1.left > r2.right || 
                 r1.bottom < r2.top || 
                 r1.top > r2.bottom);
    }

    function handleCatDropEvents(catElement, catId) {
        // Проверяем КРОВАТЬ
        if (isColliding(catElement, bedElement)) {
            stars += 10; catHunger[catId] = false;
            updateStatus();
            catElement.classList.add('cat-sleeping');
            if (catElement.querySelector('.bubble-hunger')) catElement.querySelector('.bubble-hunger').remove();

            for (let i = 0; i < 3; i++) {
                const zzz = document.createElement('div');
                zzz.style.position = 'absolute'; zzz.style.color = '#db7093'; zzz.style.fontSize = '12px';
                zzz.style.top = '-10px'; zzz.style.left = `${15 + i*8}px`; zzz.textContent = 'Zzz';
                zzz.style.animation = 'zFloat 1s ease-out forwards'; zzz.style.animationDelay = `${i*0.3}s`;
                catElement.appendChild(zzz);
            }
            alert("🛏️ Вы уложили котика в кроватку! Он отдыхает. Получено: +10 🌟");
            
            setTimeout(() => {
                catElement.classList.remove('cat-sleeping');
                catHunger[catId] = true; updateStatus(); renderRoom();
            }, 60000);
        } 
        // Проверяем ВАННУ
        else if (isColliding(catElement, bathElement)) {
            stars += 10; updateStatus();
            
            for (let i = 0; i < 6; i++) {
                const bubble = document.createElement('div');
                bubble.style.position = 'absolute'; bubble.style.top = '10px'; bubble.style.left = `${10 + Math.random()*20}px`;
                bubble.textContent = '🫧'; bubble.style.animation = 'bubbleFloat 1.2s ease-out forwards';
                catElement.appendChild(bubble);
            }
            alert("🛁 Буль-буль! Котик искупался и стал чистым! Получено: +10 🌟");
        } 
        // Если просто отпустили в комнате — включаем обычный клик
        else {
            setTimeout(() => {
                const handler = (e) => {
                    careForCat(e, catId, catElement);
                    catElement.removeEventListener('click', handler);
                };
                catElement.addEventListener('click', handler, { once: true });
            }, 50);
        }
    }

    // ==========================================
    // 6. ИНТЕРАКТИВ ПО КЛИКУ И ЭФФЕКТЫ
    // ==========================================
    function careForCat(event, catId, catElement) {
        const isHungry = catHunger[catId];
        if (isHungry) {
            if (food > 0) {
                food--; catHunger[catId] = false; stars += 2;
                updateStatus(); renderRoom();
                alert("🍗 Котик покушал молочка! Получено: +2 🌟");
                setTimeout(() => { catHunger[catId] = true; updateStatus(); renderRoom(); }, 180000);
            } else { alert("🌸 Корм закончился! Купи его в Лавке."); }
        } else {
            catElement.classList.add('cat-peted');
            // Сердечки
            const rect = roomView.getBoundingClientRect();
            const x = (event.clientX || event.changedTouches[0].clientX) - rect.left;
            const y = (event.clientY || event.changedTouches[0].clientY) - rect.top;
            for (let i = 0; i < 2; i++) {
                const h = document.createElement('div'); h.className = 'floating-heart'; h.textContent = '❤️';
                h.style.left = `${x}px`; h.style.top = `${y}px`; roomView.appendChild(h);
                setTimeout(() => h.remove(), 800);
            }
            if (!catElement.querySelector('.bubble')) {
                const b = document.createElement('div'); b.className = 'bubble';
                b.textContent = catPhrases[Math.floor(Math.random() * catPhrases.length)];
                catElement.appendChild(b); setTimeout(() => b.remove(), 1500);
            }
            setTimeout(() => catElement.classList.remove('cat-peted'), 400);
        }
    }

    // Квесты уборки и подарков
    function spawnMagicDust() {
        if (!roomView) return;
        if (Math.random() > 0.4) {
            const dust = document.createElement('div');
            dust.style.position = 'absolute'; dust.style.fontSize = '18px';
            dust.style.bottom = `${Math.floor(Math.random() * 80) + 100}px`; // Спавнится в белой зоне
            dust.style.left = `${Math.floor(Math.random() * 220) + 30}px`;
            dust.style.cursor = 'pointer'; dust.textContent = '✨';
            dust.addEventListener('click', (e) => { e.stopPropagation(); stars += 5; updateStatus(); dust.remove(); alert("🧹 Пыль убрана! Получено: +5 🌟"); });
            roomView.appendChild(dust);
        }
    }

    function renderCheckInButton() {
        const todayStr = new Date().toDateString();
        const giftDiv = document.createElement('div');
        giftDiv.style.position = 'absolute'; giftDiv.style.top = '15px'; giftDiv.style.left = '15px';
        giftDiv.style.fontSize = '26px'; giftDiv.style.cursor = 'pointer'; giftDiv.style.zIndex = '30';
        
        if (lastCheckIn === todayStr) { giftDiv.textContent = '📦'; giftDiv.addEventListener('click', () => alert("🌸 Подарок уже собран!")); }
        else { giftDiv.textContent = '🎁'; giftDiv.addEventListener('click', (e) => { e.stopPropagation(); stars += 20; lastCheckIn = todayStr; localStorage.setItem('last_check_in', lastCheckIn); updateStatus(); renderRoom(); alert(`🎉 Получено +20 🌟!`); }); }
        roomView.appendChild(giftDiv);
    }

    if (tabCatsBtn) tabCatsBtn.addEventListener('click', () => switchTab('cats'));
    if (tabItemsBtn) tabItemsBtn.addEventListener('click', () => switchTab('items'));
    
    updateStatus(); switchTab('cats'); renderRoom();
});
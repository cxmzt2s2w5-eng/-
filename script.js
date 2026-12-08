const nameInput = document.getElementById('in-name');
const typeInput = document.getElementById('in-type');
const photoInput = document.getElementById('in-photo');
const addButton = document.getElementById('add');
const menu = document.getElementById('menu');
const findInput = document.getElementById('find');
const tabsBox = document.getElementById('menu-tabs');
const tabAll = document.getElementById('tab-all');
const count = document.getElementById('count');
const notice = document.getElementById('notice');
const popup = document.getElementById('popup');

const startMenu = [
    { name: 'Капучино', type: 'Кофе', photo: 'images/cappuccino.webp', price: 210, text: 'Эспрессо, молоко и плотная молочная пена.' },
    { name: 'Латте', type: 'Кофе', photo: 'images/latte.webp', price: 230, text: 'Мягкий кофе с большим количеством молока.' },
    { name: 'Эспрессо', type: 'Кофе', photo: 'images/espresso.webp', price: 130, text: 'Крепкий кофе, 30 мл.' },
    { name: 'Чизкейк', type: 'Десерты', photo: 'images/cheesecake.webp', price: 270, text: 'Нежный сырный десерт с вишнёвым соусом.' },
    { name: 'Круассан', type: 'Десерты', photo: 'images/croissant.webp', price: 150, text: 'Слоёный круассан, выпекается каждое утро.' }
];

const typeList = [];
let activeType = 'Всё меню';
let favTab = null;

function updateCount() {
    count.textContent = menu.children.length;
}

function showNotice(text) {
    notice.textContent = text;
    notice.classList.remove('hidden');
    setTimeout(() => notice.classList.add('hidden'), 3000);
}

// карточка видна, если подходит и под вкладку, и под поиск
function refresh() {
    const query = findInput.value.toLowerCase();
    for (const item of menu.children) {
        const text = (item.dataset.name + ' ' + item.dataset.type).toLowerCase();
        let okTab;
        if (activeType === 'Всё меню') {
            okTab = true;
        } else if (activeType === 'Избранное') {
            okTab = item.classList.contains('fav');
        } else {
            okTab = item.dataset.type === activeType;
        }
        item.classList.toggle('hidden', !(text.includes(query) && okTab));
    }
}

function selectTab(button) {
    for (const tab of tabsBox.children) {
        tab.classList.remove('active');
    }
    button.classList.add('active');
}

function goAll() {
    activeType = 'Всё меню';
    selectTab(tabAll);
    refresh();
}

// вкладка категории создаётся один раз
function makeTab(type) {
    if (typeList.includes(type)) {
        return;
    }
    typeList.push(type);
    const tab = document.createElement('button');
    tab.textContent = type;
    tab.className = 'tab';
    tab.addEventListener('click', () => {
        activeType = type;
        selectTab(tab);
        refresh();
    });
    tabsBox.append(tab);
}

// когда в категории не осталось позиций, вкладка убирается
function dropTab(type) {
    for (const item of menu.children) {
        if (item.dataset.type === type) {
            return;
        }
    }
    for (const tab of tabsBox.children) {
        if (tab.textContent === type) {
            tab.remove();
        }
    }
    typeList.splice(typeList.indexOf(type), 1);
    if (activeType === type) {
        goAll();
    }
}

// вкладка "Избранное" живёт, пока есть хоть одна избранная позиция
function syncFavTab() {
    const has = menu.querySelectorAll('.fav').length > 0;
    if (has && !favTab) {
        favTab = document.createElement('button');
        favTab.textContent = 'Избранное';
        favTab.className = 'tab';
        favTab.addEventListener('click', () => {
            activeType = 'Избранное';
            selectTab(favTab);
            refresh();
        });
        tabAll.after(favTab);
    }
    if (!has && favTab) {
        favTab.remove();
        favTab = null;
        if (activeType === 'Избранное') {
            goAll();
        }
    }
}

function openPopup(name, type, photo, price, text) {
    document.getElementById('popup-img').src = photo;
    document.getElementById('popup-img').alt = name;
    document.getElementById('popup-name').textContent = name;
    document.getElementById('popup-type').textContent = 'Категория: ' + type;
    document.getElementById('popup-price').textContent = price ? price + ' ₽' : '';
    document.getElementById('popup-text').textContent = text;
    popup.classList.remove('hidden');
}

function makeItem(name, type, photo, price, text) {
    const item = document.createElement('article');
    item.className = 'item';
    item.dataset.name = name;
    item.dataset.type = type;

    const img = document.createElement('img');
    img.src = photo;
    img.alt = name;
    // фото грузится только когда до него долистали
    img.loading = 'lazy';

    const info = document.createElement('div');
    info.className = 'info';

    const title = document.createElement('h2');
    title.textContent = name;

    const typeLine = document.createElement('p');
    typeLine.className = 'type';
    typeLine.textContent = type;

    const priceLine = document.createElement('p');
    priceLine.className = 'price';
    priceLine.textContent = price ? price + ' ₽' : 'цена уточняется';

    const buttons = document.createElement('div');
    buttons.className = 'buttons';

    const favBtn = document.createElement('button');
    favBtn.textContent = 'В избранное';
    favBtn.className = 'fav-btn';

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Удалить';
    delBtn.className = 'del-btn';

    favBtn.addEventListener('click', () => {
        const on = item.classList.toggle('fav');
        favBtn.textContent = on ? 'В избранном' : 'В избранное';
        syncFavTab();
        refresh();
    });

    delBtn.addEventListener('click', () => {
        item.remove();
        updateCount();
        dropTab(type);
        syncFavTab();
    });

    item.addEventListener('mouseover', () => item.classList.add('glow'));
    item.addEventListener('mouseout', () => item.classList.remove('glow'));

    // клик по карточке открывает окно, клики по кнопкам не считаем
    item.addEventListener('click', (e) => {
        if (e.target.tagName !== 'BUTTON') {
            openPopup(name, type, photo, price, text);
        }
    });

    buttons.append(favBtn, delBtn);
    info.append(title, typeLine, priceLine, buttons);
    item.append(img, info);
    menu.append(item);
    makeTab(type);
    updateCount();
}

addButton.addEventListener('click', () => {
    const name = nameInput.value.trim();
    const type = typeInput.value.trim();
    const photo = photoInput.value.trim();

    if (!name || !type || !photo) {
        showNotice('Заполните все поля, чтобы добавить позицию!');
        return;
    }

    makeItem(name, type, photo, 0, 'Описание пока не добавлено.');
    nameInput.value = '';
    typeInput.value = '';
    photoInput.value = '';
    refresh();
});

findInput.addEventListener('input', refresh);
tabAll.addEventListener('click', goAll);

document.getElementById('mode-btn').addEventListener('click', (e) => {
    const dark = document.body.classList.toggle('night');
    e.target.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
});

// окно закрывается кнопкой, кликом по фону или Escape
document.getElementById('popup-close').addEventListener('click', () => popup.classList.add('hidden'));
popup.addEventListener('click', (e) => {
    if (e.target === popup) {
        popup.classList.add('hidden');
    }
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        popup.classList.add('hidden');
    }
});

for (const p of startMenu) {
    makeItem(p.name, p.type, p.photo, p.price, p.text);
}

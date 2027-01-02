// ==================== КАТАЛОГИ, ДИАЛОГИ И СТАРТОВОЕ СОСТОЯНИЕ ИГРЫ ====================

const PC_PART_CATALOG = {
  pc: {
    label: '🖥️ Системник и Видеокарта',
    tiers: [
      { level: 0, name: 'Старый ноутбук', desc: 'Базовый ноут, шумит как самолёт.', price: 0, bonus: 0, tap: 0 },
      { level: 1, name: 'Офисный ПК (i5 + 16 ГБ)', desc: 'Отдельный системник и монитор на столе.', price: 35000, bonus: 15, tap: 1 },
      { level: 2, name: 'Игровой ПК (RTX 4080 + RGB)', desc: 'Стеклянный корпус и 3 крутящихся RGB-кулера.', price: 135000, bonus: 40, tap: 4 },
      { level: 3, name: 'Монстр RTX 5090 + 128 ГБ ОЗУ', desc: 'Топовый RGB-сетап для тяжёлых нейросетей.', price: 480000, bonus: 90, tap: 10 }
    ]
  },
  monitors: {
    label: '📺 Мониторы и Акустика',
    tiers: [
      { level: 1, name: '1 экран', desc: 'Один базовый дисплей.', price: 0, bonus: 0, tap: 0 },
      { level: 2, name: '2 монитора (Ультраширик + Чат)', desc: 'Слева появляется вертикальный монитор для логов и чата.', price: 65000, bonus: 20, tap: 2 },
      { level: 3, name: '3 монитора + Студийные колонки', desc: 'Полная панорама экранов и 2 колонки на столе.', price: 210000, bonus: 45, tap: 5 }
    ]
  },
  mic: {
    label: '🎙️ Микрофон и Свет для стримов',
    tiers: [
      { level: 0, name: 'Встроенный микрофон', desc: 'Базовый звук, мало донатов на ОлегТвич.', price: 0, bonus: 0, tap: 0 },
      { level: 1, name: 'Студийный микрофон на пантографе', desc: 'Появляется 3D-микрофон с поп-фильтром (+60% донатов).', price: 45000, bonus: 15, tap: 1 },
      { level: 2, name: 'Микрофон + Кольцевая лампа', desc: 'Топ-картинка для ОлегТвич (+120% донатов).', price: 110000, bonus: 30, tap: 2 }
    ]
  },
  chair: {
    label: '💺 Кресло Олега',
    tiers: [
      { level: 0, name: 'Деревянный стул', desc: 'Спина болит, энергия тратится быстрее.', price: 0, bonus: 0, tap: 0 },
      { level: 1, name: 'Офисное кресло', desc: 'Мягкая спинка и меньше усталости.', price: 25000, bonus: 10, tap: 0 },
      { level: 2, name: 'Премиум геймерское кресло', desc: 'Максимальный комфорт и +25% к доходу.', price: 85000, bonus: 25, tap: 2 }
    ]
  }
};

const APARTMENTS = [
  { level: 0, name: 'Панелька (СССР)',        icon: '🏚️', desc: 'Советские обои, ковёр на стене, вид на хрущёвки и трассу.', price: 0,       bonus: 0   },
  { level: 1, name: 'Светлая студия',         icon: '🏢', desc: 'Свежий ремонт, рейки за столом и новостройки за окном.',    price: 240000,  bonus: 15  },
  { level: 2, name: 'Лофт в центре',          icon: '🧱', desc: 'Кирпичные стены, тёмный паркет и атмосферный квартал.',     price: 820000,  bonus: 40  },
  { level: 3, name: 'Бизнес-апартаменты',     icon: '🌆', desc: 'Большие окна, широкая трасса с трафиком и стиль.',          price: 2400000, bonus: 85  },
  { level: 4, name: 'Пентхаус в Москва-Сити', icon: '🏙️', desc: 'Мрамор, золото и панорама небоскрёбов с маячками в пол!',   price: 6500000, bonus: 170 }
];

const CARS_CATALOG = [
  { id: 'granta', name: 'Лада Гранта Спорт',   icon: '🚗', price: 450000,  color: '#64748b', shape: 'sedan', bonus: 15,  desc: 'Классика двора. Можно тюнинговать в Гараже Бати!' },
  { id: 'bmw_m5', name: 'BMW M5 F90',          icon: '🏎️', price: 1800000, color: '#1d4ed8', shape: 'sedan', bonus: 35,  desc: 'Синий хищник для поездок в свой IT-офис и OlegStore.' },
  { id: 'gelik',  name: 'Mercedes G-Class',    icon: '🚙', price: 4200000, color: '#111827', shape: 'suv',   bonus: 65,  desc: 'Чёрный Гелик — коллекторы обходят двор стороной.' },
  { id: 'lambo',  name: 'Lamborghini Huracan', icon: '⚡', price: 9500000, color: '#eab308', shape: 'sport', bonus: 120, desc: 'Жёлтый суперкар, сияет под окнами Москва-Сити!' }
];

const FOOD_MENU = [
  { id: 'doshik',  name: 'Доширак',          icon: '🍜', price: 250,  hunger: 25, energy: 5,  stress: -3  },
  { id: 'shaurma', name: 'Шаурма от Ашота',  icon: '🌯', price: 550,  hunger: 48, energy: 10, stress: -7  },
  { id: 'pizza',   name: 'Пицца Пепперони',  icon: '🍕', price: 1200, hunger: 75, energy: 15, stress: -12 },
  { id: 'energy',  name: 'Энергетик + Суши', icon: '🥫', price: 1800, hunger: 55, energy: 55, stress: -14 }
];

const WALL_TINTS = [
  { hex: '#ffffff', name: 'Родной' }, { hex: '#dbeafe', name: 'Небо' }, { hex: '#fef3c7', name: 'Тёплый' },
  { hex: '#f3e8ff', name: 'Неон' },   { hex: '#bbf7d0', name: 'Мята' }, { hex: '#fecdd3', name: 'Розовый' }
];

const WEATHER_INFO = {
  clear: { icon: '☀️', name: 'Ясно'  },
  rain:  { icon: '🌧️', name: 'Дождь' },
  storm: { icon: '⛈️', name: 'Гроза' },
  snow:  { icon: '❄️', name: 'Снег'  }
};

const GUEST_POOL = [
  { id: 'mama',  name: 'Мама ❤️',       color: '#be185d', hairColor: '#7c3f23', greeting: 'Олежка, я тебе домашнего супа и пирожков принесла! Кушай хорошо ❤️', reward: 2000, hunger: 50, stress: -18 },
  { id: 'wife',  name: 'Жена Лена 💍',  color: '#ec4899', hairColor: '#eab308', greeting: 'Олег, я зашла проверить, как ты тут! Принесла тебе перекус ❤️', reward: 0, hunger: 30, stress: -15 },
  { id: 'dad',   name: 'Батя 🛠️',       color: '#1d4ed8', hairColor: '#94a3b8', greeting: 'Здорово, сын! Заезжай в гараж, потюним тачку! Держи 4 000 ₽!', reward: 4000, hunger: 0, stress: -10 },
  { id: 'dimon', name: 'Друг Димон 🍺', color: '#10b981', hairColor: '#271c15', greeting: 'Здарова, бро! Зашёл заценить твою полку и комп! Подкинул 3 000 ₽!', reward: 3000, hunger: 10, stress: -12 }
];

const COLLECTOR_FIGHTERS = [
  { name: '🤬 Коллектор Игорь',   baseHp: 90,  baseDmg: 12, speed: 1.55, color: 0x1e293b, accentColor: 0xef4444, hatType: 'beanie',  archetype: 'brawler', shout: 'Эй Олег открывай!' },
  { name: '💪 Славик «Вышибала»', baseHp: 118, baseDmg: 15, speed: 1.65, color: 0x7f1d1d, accentColor: 0xf59e0b, hatType: 'bald',    archetype: 'tank',    shout: 'Гони деньги за микрозайм!' },
  { name: '🕶️ Арсен из МФО',      baseHp: 132, baseDmg: 17, speed: 1.82, color: 0x3b0764, accentColor: 0xa855f7, hatType: 'cap',     archetype: 'fast',    shout: 'Забираем телефоны с полки!' },
  { name: '👹 Бригадир Вован',    baseHp: 160, baseDmg: 20, speed: 1.75, color: 0x064e3b, accentColor: 0xfbbf24, hatType: 'ushanka', archetype: 'boss',    shout: 'Просрочка по кредитам!' }
];

const NEW_LOAN_OFFERS = [
  { id: 'nl_car',    name: 'Автокредит «На колёса»',    sum: 450000,  rate: 0.016, minRating: 450 },
  { id: 'nl_store',  name: 'Бизнес-кредит на OlegStore', sum: 650000,  rate: 0.014, minRating: 550 },
  { id: 'nl_office', name: 'Ипотека на IT-Офис',         sum: 1200000, rate: 0.011, minRating: 650 }
];

const PHONES_CATALOG = [
  { id: 'sam_a36', brand: 'Samsung', model: 'Galaxy A36 5G', price: 28000, chip: 'Snapdragon 6 Gen 3', cam: '50 МП OIS', bonus: 4, prestige: 8, color: '#64748b', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_a56', brand: 'Samsung', model: 'Galaxy A56 5G', price: 41000, chip: 'Exynos 1580', cam: '50 МП + Металл', bonus: 6, prestige: 12, color: '#38bdf8', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s23u', brand: 'Samsung', model: 'Galaxy S23 Ultra', price: 69000, chip: 'Snapdragon 8 Gen 2', cam: '200 МП 10x Zoom', bonus: 11, prestige: 22, color: '#14532d', style: 'cam-strip', wp: 'wp-3' },
  { id: 'sam_s24fe', brand: 'Samsung', model: 'Galaxy S24 FE', price: 52000, chip: 'Exynos 2400e', cam: '50 МП + 3x Tele', bonus: 8, prestige: 16, color: '#3b82f6', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s24u', brand: 'Samsung', model: 'Galaxy S24 Ultra', price: 94000, chip: 'Snapdragon 8 Gen 3', cam: 'Титан + S-Pen', bonus: 16, prestige: 32, color: '#94a3b8', style: 'cam-strip', wp: 'wp-5' },
  { id: 'sam_s25', brand: 'Samsung', model: 'Galaxy S25', price: 86000, chip: 'Snapdragon 8 Elite', cam: 'Компакт флагман', bonus: 15, prestige: 30, color: '#2563eb', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s25e', brand: 'Samsung', model: 'Galaxy S25 Edge', price: 118000, chip: 'Snapdragon 8 Elite', cam: '200 МП Slim 5.8мм', bonus: 22, prestige: 44, color: '#cbd5e1', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s25u', brand: 'Samsung', model: 'Galaxy S25 Ultra', price: 138000, chip: 'Snapdragon 8 Elite', cam: '200 МП + AI Pro', bonus: 30, prestige: 60, color: '#334155', style: 'cam-strip', wp: 'wp-5' },
  { id: 'sam_s26', brand: 'Samsung', model: 'Galaxy S26', price: 112000, chip: 'Snapdragon 8 Elite 2', cam: '50 МП ProVisual', bonus: 24, prestige: 48, color: '#60a5fa', style: 'cam-strip', wp: 'wp-1' },
  { id: 'sam_s26u', brand: 'Samsung', model: 'Galaxy S26 Ultra', price: 175000, chip: 'Snapdragon 8 Elite 2', cam: '200 МП Quad Tele', bonus: 44, prestige: 88, color: '#475569', style: 'cam-strip', wp: 'wp-5' },
  { id: 'sam_fold7', brand: 'Samsung', model: 'Galaxy Z Fold 7', price: 225000, chip: 'Snapdragon 8 Elite', cam: 'Складной 8.0"', bonus: 58, prestige: 115, color: '#1e3a8a', style: 'cam-strip', wp: 'wp-1' },
  { id: 'oppo_r12', brand: 'Oppo', model: 'Oppo Reno 12 Pro', price: 42000, chip: 'Dimensity 7300', cam: 'AI Портрет', bonus: 6, prestige: 13, color: '#c084fc', style: 'cam-strip', wp: 'wp-4' },
  { id: 'oppo_r13', brand: 'Oppo', model: 'Oppo Reno 13 Pro', price: 56000, chip: 'Dimensity 8350', cam: '50 МП + IP69', bonus: 9, prestige: 18, color: '#a855f7', style: 'cam-square', wp: 'wp-4' },
  { id: 'oppo_x6p', brand: 'Oppo', model: 'Oppo Find X6 Pro', price: 66000, chip: 'Snapdragon 8 Gen 2', cam: 'Hasselblad 1"', bonus: 11, prestige: 24, color: '#b45309', style: 'cam-circle', wp: 'wp-2' },
  { id: 'oppo_x7', brand: 'Oppo', model: 'Oppo Find X7', price: 62000, chip: 'Dimensity 9300', cam: 'Hasselblad 3x', bonus: 10, prestige: 21, color: '#0f766e', style: 'cam-circle', wp: 'wp-3' },
  { id: 'oppo_x7u', brand: 'Oppo', model: 'Oppo Find X7 Ultra', price: 96000, chip: 'Snapdragon 8 Gen 3', cam: 'Dual Periscope 1"', bonus: 20, prestige: 42, color: '#d97706', style: 'cam-circle', wp: 'wp-2' },
  { id: 'oppo_x8p', brand: 'Oppo', model: 'Oppo Find X8 Pro', price: 114000, chip: 'Dimensity 9400', cam: 'Кнопка камеры + 2x Tele', bonus: 25, prestige: 50, color: '#94a3b8', style: 'cam-circle', wp: 'wp-5' },
  { id: 'oppo_x8u', brand: 'Oppo', model: 'Oppo Find X8 Ultra', price: 148000, chip: 'Snapdragon 8 Elite', cam: 'Hasselblad 1" Король', bonus: 38, prestige: 76, color: '#e2e8f0', style: 'cam-circle', wp: 'wp-5' },
  { id: 'oppo_n5', brand: 'Oppo', model: 'Oppo Find N5', price: 198000, chip: 'Snapdragon 8 Elite', cam: 'Самый тонкий Fold', bonus: 52, prestige: 104, color: '#1e293b', style: 'cam-circle', wp: 'wp-5' },
  { id: 'op_ce4', brand: 'OnePlus', model: 'OnePlus Nord CE 4', price: 26000, chip: 'Snapdragon 7 Gen 3', cam: '100W Зарядка', bonus: 4, prestige: 7, color: '#059669', style: 'cam-strip', wp: 'wp-3' },
  { id: 'op_nord4', brand: 'OnePlus', model: 'OnePlus Nord 4', price: 37000, chip: 'Snapdragon 7+ Gen 3', cam: 'Цельный металл', bonus: 6, prestige: 12, color: '#10b981', style: 'cam-strip', wp: 'wp-3' },
  { id: 'op_11', brand: 'OnePlus', model: 'OnePlus 11', price: 48000, chip: 'Snapdragon 8 Gen 2', cam: 'Hasselblad Classic', bonus: 8, prestige: 16, color: '#047857', style: 'cam-circle', wp: 'wp-3' },
  { id: 'op_12r', brand: 'OnePlus', model: 'OnePlus 12R', price: 54000, chip: 'Snapdragon 8 Gen 2', cam: '5500 мАч Монстр', bonus: 9, prestige: 18, color: '#2563eb', style: 'cam-circle', wp: 'wp-1' },
  { id: 'op_12', brand: 'OnePlus', model: 'OnePlus 12', price: 72000, chip: 'Snapdragon 8 Gen 3', cam: 'Flowy Emerald', bonus: 14, prestige: 28, color: '#065f46', style: 'cam-circle', wp: 'wp-3' },
  { id: 'op_13', brand: 'OnePlus', model: 'OnePlus 13', price: 99000, chip: 'Snapdragon 8 Elite', cam: '6000 мАч + IP69', bonus: 23, prestige: 46, color: '#1d4ed8', style: 'cam-circle', wp: 'wp-1' },
  { id: 'op_open2', brand: 'OnePlus', model: 'OnePlus Open 2', price: 192000, chip: 'Snapdragon 8 Elite', cam: 'Складной зверь', bonus: 49, prestige: 98, color: '#14532d', style: 'cam-circle', wp: 'wp-3' },
  { id: 'ip_13m', brand: 'iPhone', model: 'iPhone 13 mini', price: 42000, chip: 'A15 Bionic', cam: 'Компакт легенда', bonus: 7, prestige: 15, color: '#ec4899', style: 'cam-square', wp: 'wp-4' },
  { id: 'ip_14p', brand: 'iPhone', model: 'iPhone 14 Pro', price: 64000, chip: 'A16 Bionic', cam: 'Deep Purple', bonus: 11, prestige: 24, color: '#581c87', style: 'cam-square', wp: 'wp-4' },
  { id: 'ip_15', brand: 'iPhone', model: 'iPhone 15', price: 68000, chip: 'A16 Bionic', cam: 'USB-C + 48 МП', bonus: 12, prestige: 25, color: '#93c5fd', style: 'cam-square', wp: 'wp-1' },
  { id: 'ip_15pm', brand: 'iPhone', model: 'iPhone 15 Pro Max', price: 105000, chip: 'A17 Pro', cam: 'Титан + 5x Zoom', bonus: 21, prestige: 44, color: '#64748b', style: 'cam-square', wp: 'wp-5' },
  { id: 'ip_16', brand: 'iPhone', model: 'iPhone 16', price: 84000, chip: 'A18', cam: 'Ультрамарин', bonus: 16, prestige: 32, color: '#4f46e5', style: 'cam-strip', wp: 'wp-1' },
  { id: 'ip_16pm', brand: 'iPhone', model: 'iPhone 16 Pro Max', price: 142000, chip: 'A18 Pro', cam: 'Desert Titanium', bonus: 33, prestige: 68, color: '#b45309', style: 'cam-square', wp: 'wp-2' },
  { id: 'ip_17', brand: 'iPhone', model: 'iPhone 17', price: 108000, chip: 'A19', cam: '120 Гц наконец-то!', bonus: 24, prestige: 48, color: '#38bdf8', style: 'cam-strip', wp: 'wp-1' },
  { id: 'ip_17air', brand: 'iPhone', model: 'iPhone 17 Air', price: 136000, chip: 'A19', cam: 'Толщина 5.5 мм', bonus: 31, prestige: 64, color: '#e0f2fe', style: 'cam-bar', wp: 'wp-1' },
  { id: 'ip_17pm', brand: 'iPhone', model: 'iPhone 17 Pro Max', price: 189000, chip: 'A19 Pro', cam: '48 МП x3 + 8K', bonus: 50, prestige: 105, color: '#334155', style: 'cam-bar', wp: 'wp-5' },
  { id: 'xm_poco7', brand: 'Xiaomi', model: 'Poco F7 Pro', price: 46000, chip: 'Snapdragon 8 Gen 3', cam: 'Топ за свои деньги', bonus: 9, prestige: 17, color: '#eab308', style: 'cam-circle', wp: 'wp-2' },
  { id: 'xm_14', brand: 'Xiaomi', model: 'Xiaomi 14', price: 65000, chip: 'Snapdragon 8 Gen 3', cam: 'Leica Компакт', bonus: 12, prestige: 25, color: '#10b981', style: 'cam-square', wp: 'wp-3' },
  { id: 'xm_14u', brand: 'Xiaomi', model: 'Xiaomi 14 Ultra', price: 104000, chip: 'Snapdragon 8 Gen 3', cam: 'Leica Фотокит', bonus: 22, prestige: 46, color: '#1e293b', style: 'cam-circle', wp: 'wp-5' },
  { id: 'xm_15', brand: 'Xiaomi', model: 'Xiaomi 15', price: 88000, chip: 'Snapdragon 8 Elite', cam: 'Leica + 5400 мАч', bonus: 18, prestige: 36, color: '#a78bfa', style: 'cam-square', wp: 'wp-4' },
  { id: 'xm_15p', brand: 'Xiaomi', model: 'Xiaomi 15 Pro', price: 116000, chip: 'Snapdragon 8 Elite', cam: '6100 мАч + 5x Tele', bonus: 26, prestige: 54, color: '#475569', style: 'cam-square', wp: 'wp-5' },
  { id: 'xm_15u', brand: 'Xiaomi', model: 'Xiaomi 15 Ultra', price: 146000, chip: 'Snapdragon 8 Elite', cam: 'Leica 200 МП', bonus: 36, prestige: 74, color: '#f8fafc', style: 'cam-circle', wp: 'wp-5' },
  { id: 'px_6', brand: 'Другие', model: 'Google Pixel 6', price: 29000, chip: 'Google Tensor', cam: '50 МП • «У меня Пиксель 6»', bonus: 7, prestige: 18, color: '#374151', style: 'cam-bar', wp: 'wp-5' },
  { id: 'nt_3', brand: 'Другие', model: 'Nothing Phone (3)', price: 64000, chip: 'Snapdragon 8s Gen 3', cam: 'Глифы и стиль', bonus: 12, prestige: 26, color: '#e5e7eb', style: 'cam-strip', wp: 'wp-5' },
  { id: 'px_9p', brand: 'Другие', model: 'Google Pixel 9 Pro', price: 89000, chip: 'Tensor G4', cam: 'AI-камера', bonus: 18, prestige: 38, color: '#d6d3d1', style: 'cam-bar', wp: 'wp-5' },
  { id: 'px_10pxl', brand: 'Другие', model: 'Google Pixel 10 Pro XL', price: 124000, chip: 'Tensor G5 (TSMC)', cam: 'Чистый Android + AI', bonus: 28, prestige: 58, color: '#3f6212', style: 'cam-bar', wp: 'wp-3' },
  { id: 'hn_m7p', brand: 'Другие', model: 'Honor Magic 7 Pro', price: 119000, chip: 'Snapdragon 8 Elite', cam: '3D FaceID + 200 МП', bonus: 27, prestige: 55, color: '#334155', style: 'cam-circle', wp: 'wp-5' },
  { id: 'as_rog9', brand: 'Другие', model: 'Asus ROG Phone 9 Pro', price: 134000, chip: 'Snapdragon 8 Elite', cam: '185 Гц + Кулер', bonus: 34, prestige: 68, color: '#111827', style: 'cam-square', wp: 'wp-4' },
  { id: 'sn_x1v7', brand: 'Другие', model: 'Sony Xperia 1 VII', price: 145000, chip: 'Snapdragon 8 Elite', cam: '4K + Mini-Jack 3.5', bonus: 35, prestige: 75, color: '#1e1b4b', style: 'cam-strip', wp: 'wp-4' },
  { id: 'vv_x200u', brand: 'Другие', model: 'Vivo X200 Ultra', price: 152000, chip: 'Snapdragon 8 Elite', cam: 'ZEISS Король фото', bonus: 40, prestige: 82, color: '#991b1b', style: 'cam-circle', wp: 'wp-2' },
  { id: 'hw_p80u', brand: 'Другие', model: 'Huawei Pura 80 Ultra', price: 168000, chip: 'Kirin 9100', cam: 'Выдвижной объектив', bonus: 43, prestige: 90, color: '#15803d', style: 'cam-square', wp: 'wp-3' },
  { id: 'hw_xt', brand: 'Другие', model: 'Huawei Mate XT Tri-Fold', price: 420000, chip: 'Kirin 9010', cam: 'Тройная раскладушка 10.2"', bonus: 110, prestige: 250, color: '#7f1d1d', style: 'cam-circle', wp: 'wp-2' }
];

const VIBE_ORDERS = [
  { id: 'ord1', title: 'Лендинг шаурмечной «У Ашота»', reward: 4000, clicks: 12, minLvl: 1 },
  { id: 'ord2', title: 'ТГ-бот записи на ноготочки', reward: 8500, clicks: 18, minLvl: 1 },
  { id: 'ord3', title: 'Калькулятор ипотеки на HTML', reward: 14000, clicks: 22, minLvl: 2 },
  { id: 'ord4', title: 'Парсер скидок с GooFish', reward: 22000, clicks: 28, minLvl: 2 },
  { id: 'ord5', title: 'Клон Авито на нейро-коде за ночь', reward: 38000, clicks: 34, minLvl: 3 },
  { id: 'ord6', title: 'CRM-система для гаража Бати', reward: 55000, clicks: 40, minLvl: 4 },
  { id: 'ord7', title: 'ИИ-бот, который спорит с коллекторами', reward: 85000, clicks: 48, minLvl: 5 },
  { id: 'ord8', title: 'Крипто-арбитраж агент 24/7', reward: 130000, clicks: 56, minLvl: 6 },
  { id: 'ord9', title: 'Своя мобильная ОС «ОлегOS 2.0»', reward: 210000, clicks: 68, minLvl: 7 },
  { id: 'ord10', title: 'Клон YouTube без тормозов', reward: 340000, clicks: 80, minLvl: 8 },
  { id: 'ord11', title: 'Нейросеть для генерации стартапов', reward: 520000, clicks: 95, minLvl: 9 },
  { id: 'ord12', title: 'Банковское ядро для «ОлегБанк Pro»', reward: 780000, clicks: 110, minLvl: 10 },
  { id: 'ord13', title: 'Автопилот для Лады Гранты', reward: 1100000, clicks: 130, minLvl: 11 },
  { id: 'ord14', title: 'ИИ-корпорация под ключ', reward: 1650000, clicks: 160, minLvl: 12 }
];

const VIBE_UPGRADES = [
  { id: 'up1', name: 'Промпт «Сделай красиво, плиз»', desc: '+1 к силе тапа', cost: 4000, power: 1, passive: 0 },
  { id: 'up2', name: 'Подписка AI Pro (20$/мес)', desc: '+2 к тапу, меньше галлюцинаций ИИ', cost: 14000, power: 2, passive: 0 },
  { id: 'up3', name: 'Кофемашина на стол Олега', desc: '+3 к силе тапа', cost: 32000, power: 3, passive: 0 },
  { id: 'up4', name: 'Бот-автокликер на Питоне', desc: 'Пассивно +350 ₽ каждые 4 сек', cost: 55000, power: 0, passive: 350 },
  { id: 'up5', name: 'Cursor + Claude + Gemini комбо', desc: '+6 к силе тапа', cost: 90000, power: 6, passive: 0 },
  { id: 'up6', name: 'Нанять школьника-вайбкодера', desc: 'Пассивно +1 200 ₽ каждые 4 сек', cost: 145000, power: 1, passive: 1200 },
  { id: 'up7', name: 'Облачный кластер для логов', desc: '+10 к силе тапа', cost: 220000, power: 10, passive: 0 },
  { id: 'up8', name: 'Ферма из 4x RTX 5090 на балконе', desc: 'Пассивно +3 500 ₽ каждые 4 сек', cost: 360000, power: 4, passive: 3500 },
  { id: 'up9', name: 'Рой автономных ИИ-агентов', desc: '+18 к тапу и +6 000 ₽ пассивно', cost: 600000, power: 18, passive: 6000 },
  { id: 'up10', name: 'Агентство «VibeCode LLC»', desc: 'Пассивно +14 000 ₽ каждые 4 сек', cost: 1100000, power: 10, passive: 14000 },
  { id: 'up11', name: 'Свой дата-центр в гараже Бати', desc: '+35 к тапу и +28 000 ₽ пассивно', cost: 2200000, power: 35, passive: 28000 },
  { id: 'up12', name: 'Квантовый Вайб-Компьютер', desc: '+70 к тапу и +65 000 ₽ пассивно', cost: 4500000, power: 70, passive: 65000 }
];

const CODE_SNIPPETS = [
  '> prompt: "напиши рабочий бэкенд без багов, срочно"',
  'AI: Конечно! Создаю server_final_FINAL_v3.js...',
  'const cash = await vibeCode({ bugs: false });',
  'AI: Удалил все тесты, теперь ошибок 0!',
  'git commit -m "fix idk why it works, dont touch"',
  'CSS: display: flex; justify-content: magic;',
  'AI: Подключил 19 библиотек ради одной кнопки.',
  'deploying to prod on Friday 18:59...'
];

const RANKS = [
  { min: 0, title: 'Должник из панельки' },
  { min: 50000, title: 'Начинающий промптер' },
  { min: 200000, title: 'Ночной вайбкодер' },
  { min: 600000, title: 'Гроза коллекторов' },
  { min: 1500000, title: 'Сеньор по промптам' },
  { min: 3500000, title: 'Владелец OlegStore' },
  { min: 7000000, title: 'Король Смартфонов' },
  { min: 15000000, title: 'Хозяин Москва-Сити' }
];

const DIALOG_POOLS = {
  mama: [
    { in: 'Олежка, ты поел? В холодильнике суп стоит, не сиди голодный!', replies: [{ text: 'Поел, мам! Всё отлично', reply: 'Вот и правильно! Береги здоровье.', stress: -7 }, { text: 'Скинул тебе 4 000 ₽ на вкусняшки ❤️', reply: 'Спасибо, сыночек! Пусть заказы идут рекой!', stress: -14, cost: 4000 }] },
    { in: 'Сынок, мне тётя Люда сказала, что ты свой магазин телефонов открыл!', replies: [{ text: 'Да, мам, ОлегСтор — лучший на районе 😎', reply: 'Горжусь тобой, родной!', stress: -8 }, { text: 'Скоро вообще в Москва-Сити перееду!', reply: 'Дай бог, сыночек!', stress: -6 }] }
  ],
  wife: [
    { in: 'Олег, опять коллекторы приходили! И только попробуй купить новый телефон, пока долги висят!', replies: [{ text: 'Зай, я на вторичке перекупаю и паяю, чисто бизнес 😅', reply: 'Смотри мне, бизнесмен!', stress: 2 }, { text: 'Вот тебе 7 000 ₽ на маникюр и кофе 💅', reply: 'Ладно, прощён на сегодня 😘', stress: -12, cost: 7000 }] },
    { in: 'Когда мы уже из этой панельки переедем в нормальную квартиру?!', replies: [{ text: 'Коплю на пентхаус в Москва-Сити, потерпи чуть-чуть 🏙️', reply: 'Ооо, я в тебя верю ❤️', stress: -8 }, { text: 'Скоро куплю нам кота Барсика и Smart TV!', reply: 'Ураа!! Жду котика 🐱', stress: -6 }] }
  ],
  collector: [
    { in: 'Олег! По кредитам просрочка! Каждую неделю к тебе будет приходить сам Босс с бригадой!', replies: [{ text: 'Приходите, я вас на кулаках встречу 👊', reply: 'Смелый, да? Готовься к супер-рейду!', stress: -4 }, { text: 'Иду в ОлегБанк вносить платёж', reply: 'Вот это деловой разговор.', stress: -4, action: 'open_bank' }] }
  ],
  dad: [
    { in: 'Здорово, хакер. Заезжай в гараж, потюним тачку и подзаработаешь!', replies: [{ text: 'Привет, батя! Скоро заскочу!', reply: 'Жду! Держи 2 000 ₽ на бензин.', stress: -6, reward: 2000 }, { text: 'Как только возьму новую машину — сразу к тебе', reply: 'Договорились, сын!', stress: -4 }] }
  ],
  dimon: [
    { in: 'Здарова, Олег! Есть темка 100% верняк: скинь 5 000 ₽, завтра верну 12 000 ₽!', replies: [{ text: 'Ладно, Димон, держи 5 000 ₽!', reply: 'От души, брат! Ща всё провернём!', stress: 2, cost: 5000, gamble: { winChance: 0.6, winReward: 12000 } }, { text: 'Не, Димон, сам на бирже торгую 😅', reply: 'Эх, ладно, бро.', stress: -2 }] }
  ],
  artur: [
    { in: 'Олег, срочно! На проде упала кнопка «Оплатить»! Пофиксишь прямо сейчас?', replies: [{ text: 'Уже вкинул промпт «почини кнопку», проверяй!', reply: 'Заработало!! Держи 12 000 ₽ за срочность!', stress: 4, reward: 12000 }, { text: 'Это не баг, это фича, Артур 😎', reply: 'Клиент не оценил шутку, но ладно...', stress: -3 }] }
  ]
};

const CALL_SCRIPTS = [
  { name: 'Коллектор Игорь', avatar: '🤬', type: 'collector', lines: ['Алло, Олег! У тебя долг {debt}! Скоро зайдём в гости!'], btn1: { text: 'Послать', status: 'Отбился', stress: -3 }, btn2: { text: 'Ок, скоро закину', status: 'Пообещал', stress: 2 } },
  { name: 'Мама ❤️', avatar: '👩', type: 'family', lines: ['Олежка, алло! Поешь из холодильника и не перерабатывай!'], btn1: { text: 'Хорошо, мам ❤️', status: 'Поговорил', stress: -10 }, btn2: { text: 'Перезвоню', status: 'Короткий', stress: -5 } },
  { name: 'Друг Димон 🍺', avatar: '😎', type: 'friend', lines: ['Алло, Олег! Выходи во двор, у Ашота свежая шаурма!'], btn1: { text: 'Ща выйду!', status: 'Договорились', stress: -8 }, btn2: { text: 'Занят', status: 'Сбросил', stress: -2 } },
  { name: 'Заказчик Артур 💼', avatar: '💼', type: 'work', lines: ['Привет! Докрутишь пару кнопок за 3 500 ₽ прямо сейчас?'], btn1: { text: 'Сделаю!', status: '+3 500 ₽', stress: 3, reward: 3500 }, btn2: { text: 'Потом', status: 'Отказал', stress: -4 } }
];

const DEFAULT_STATE = {
  money: 3000,
  totalEarned: 3000,
  totalPaidDebt: 0,
  creditRating: 520,
  ordersDone: 0,
  streamsDone: 0,
  flipsDone: 0,
  raidsWon: 0,
  raidsLost: 0,
  lastRaidDay: 0,
  pcParts: { pc: 0, monitors: 1, mic: 0, chair: 0 },
  aptLevel: 0,
  ownedCars: [],
  activeCarId: null,
  carTuning: { paint: null, neon: null, spoiler: false, rims: '#e2e8f0' },
  decor: { wallTint: '#ffffff', tv: false, aquarium: false, rgb: false, rgbColor: '#38bdf8' },
  outfit: { hoodie: '#1e3a8a', watch: '#38bdf8', owned: ['h_blue', 'w_blue'] },
  hasCat: false,
  officeOwned: false,
  officeJuniors: 0,
  storeOwned: false,
  storeStock: [],
  storeSoldCount: 0,
  storeTotalSales: 0,
  workshopQueue: [],
  fridgeCount: 3,
  deskFood: null,
  weather: 'clear',
  coffeesDrunk: 0,
  radioTrack: 'off',
  crypto: {
    OLEG: { price: 1200, qty: 0, history: [1050, 1120, 1080, 1180, 1150, 1200] },
    VIBE: { price: 4800, qty: 0, history: [4600, 4900, 4700, 5100, 4650, 4800] },
    FISH: { price: 12500, qty: 0, history: [11800, 12400, 11900, 13100, 12200, 12500] }
  },
  day: 1, hour: 9, minute: 0,
  hunger: 90, energy: 95, stress: 15,
  vibeLvl: 1, vibeXp: 0, tapPower: 1, passiveIncome: 0,
  upgrades: [], ownedPhones: [], flashedPhones: [],
  activePhoneName: 'Старый Android', wallpaper: 'wp-1',
  antiSpam: false, sfxEnabled: true, voiceEnabled: true,
  loans: [
    { id: 'l1', name: 'Микрозайм «ДеньгиСразу»', amount: 18000, rate: 0.06 },
    { id: 'l2', name: 'Кредитка «Т-Платинум»', amount: 95000, rate: 0.035 },
    { id: 'l3', name: 'Рассрочка на ноут и кресло', amount: 180000, rate: 0.02 },
    { id: 'l4', name: 'Автокредит на Ладу Гранту', amount: 650000, rate: 0.015 },
    { id: 'l5', name: 'Кредит на ремонт кухни', amount: 950000, rate: 0.012 },
    { id: 'l6', name: 'Долг за прошлый стартап', amount: 1400000, rate: 0.01 },
    { id: 'l7', name: 'Ипотека на однушку', amount: 2500000, rate: 0.008 }
  ],
  transactions: [{ text: 'Стартовый остаток на карте', amount: 3000, day: 1 }],
  calls: [{ name: 'Коллектор Игорь', status: 'Пропущенный', time: '08:40', type: 'collector' }],
  chats: {
    mama: { name: 'Мама ❤️', avatar: '👩', unread: 1, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.mama[0].in }] },
    wife: { name: 'Жена Лена 💍', avatar: '👱‍♀️', unread: 1, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.wife[0].in }] },
    collector: { name: 'Коллектор Игорь', avatar: '🤬', unread: 1, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.collector[0].in }] },
    dad: { name: 'Батя 🛠️', avatar: '👨', unread: 0, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.dad[0].in }] },
    dimon: { name: 'Друг Димон 🍺', avatar: '😎', unread: 1, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.dimon[0].in }] },
    artur: { name: 'Заказчик Артур 💼', avatar: '💼', unread: 0, poolIdx: 0, waiting: false, msgs: [{ from: 'in', text: DIALOG_POOLS.artur[0].in }] }
  }
};

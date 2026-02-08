const topics = [
  {
    id: 1,
    title: 'Квадратные уравнения',
    subject: 'Математика',
    grade: 8,
    difficulty: 'medium',
    description: 'Формула дискриминанта + когда корней нет.',
    bullets: ['D = b² - 4ac', 'Если D < 0 — корней нет', 'Проверь подстановкой каждый корень'],
  },
  {
    id: 2,
    title: 'Законы Ньютона',
    subject: 'Физика',
    grade: 9,
    difficulty: 'easy',
    description: 'Три закона, которые спасают контрольные.',
    bullets: ['1 закон: инерция', '2 закон: F = ma', '3 закон: действие = противодействие'],
  },
  {
    id: 3,
    title: 'Причастный оборот',
    subject: 'Русский язык',
    grade: 7,
    difficulty: 'hard',
    description: 'Когда нужны запятые и как не спутать с определением.',
    bullets: ['Оборот после определяемого слова — выделяется', 'Перед словом часто без запятых', 'Проверь вопрос «какой?»'],
  },
  {
    id: 4,
    title: 'География: климатические пояса',
    subject: 'География',
    grade: 6,
    difficulty: 'easy',
    description: 'Кто где живёт: экватор, тропики и т.д.',
    bullets: ['Экваториальный: жарко и влажно', 'Умеренный: 4 времени года', 'Полярный: очень холодно'],
  },
  {
    id: 5,
    title: 'Типы химических реакций',
    subject: 'Химия',
    grade: 8,
    difficulty: 'medium',
    description: 'Соединение, разложение, замещение, обмен.',
    bullets: ['A + B → AB', 'AB → A + B', 'A + BC → AC + B'],
  },
  {
    id: 6,
    title: 'Past Simple vs Present Perfect',
    subject: 'Английский',
    grade: 8,
    difficulty: 'hard',
    description: 'Когда «did» и когда «have done».',
    bullets: ['Past Simple — время в прошлом определено', 'Present Perfect — опыт/результат к настоящему', 'Слова-маркеры: already, just, yesterday'],
  },
];

const quiz = [
  { question: 'Сколько корней у уравнения при D < 0?', options: ['0', '1', '2'], answer: '0' },
  { question: 'Формула второго закона Ньютона?', options: ['F = m/a', 'F = ma', 'a = Fm'], answer: 'F = ma' },
  { question: 'Present Perfect использует:', options: ['did + V1', 'have/has + V3', 'am/is + Ving'], answer: 'have/has + V3' },
];

const excuses = [
  'Я не опоздал, я драматично вошёл в сюжет урока.',
  'Домашка была сделана в параллельной вселенной, там всё идеально.',
  'Я учил, но кот сел на мои нейроны.',
  'Я был готов, но ручка решила уйти в творческий отпуск.',
];

const topicGrid = document.getElementById('topicGrid');
const template = document.getElementById('topicCardTemplate');
const resultCount = document.getElementById('resultCount');
const gradeFilter = document.getElementById('gradeFilter');
const subjectFilter = document.getElementById('subjectFilter');
const difficultyFilter = document.getElementById('difficultyFilter');
const searchInput = document.getElementById('searchInput');
const toast = document.getElementById('toast');

let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
let timerRef;
let timeLeft = 15 * 60;
let paused = false;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

function fillFilters() {
  [...new Set(topics.map((t) => t.grade))].sort().forEach((grade) => {
    const opt = document.createElement('option');
    opt.value = String(grade);
    opt.textContent = `${grade} класс`;
    gradeFilter.append(opt);
  });

  [...new Set(topics.map((t) => t.subject))].sort().forEach((subject) => {
    const opt = document.createElement('option');
    opt.value = subject;
    opt.textContent = subject;
    subjectFilter.append(opt);
  });
}

function filteredTopics() {
  return topics.filter((topic) => {
    const matchesSearch = `${topic.title} ${topic.description}`
      .toLowerCase()
      .includes(searchInput.value.trim().toLowerCase());
    const matchesGrade = gradeFilter.value === 'all' || String(topic.grade) === gradeFilter.value;
    const matchesSubject = subjectFilter.value === 'all' || topic.subject === subjectFilter.value;
    const matchesDifficulty = difficultyFilter.value === 'all' || topic.difficulty === difficultyFilter.value;
    return matchesSearch && matchesGrade && matchesSubject && matchesDifficulty;
  });
}

function openTopic(topic) {
  document.getElementById('dialogTitle').textContent = `${topic.title} (${topic.subject})`;
  document.getElementById('dialogBody').textContent = topic.description;
  const list = document.getElementById('dialogBullets');
  list.innerHTML = '';
  topic.bullets.forEach((bullet) => {
    const li = document.createElement('li');
    li.textContent = bullet;
    list.append(li);
  });
  document.getElementById('topicDialog').showModal();
}

function renderTopics() {
  topicGrid.innerHTML = '';
  const data = filteredTopics();
  resultCount.textContent = `Найдено: ${data.length}`;

  if (!data.length) {
    topicGrid.innerHTML = '<p>Ничего не найдено. Попробуй менее жёсткий фильтр 😅</p>';
    return;
  }

  data.forEach((topic) => {
    const node = template.content.cloneNode(true);
    node.querySelector('h4').textContent = topic.title;
    node.querySelector('.description').textContent = topic.description;
    const tags = node.querySelector('.tags');

    [topic.subject, `${topic.grade} класс`, topic.difficulty.toUpperCase()].forEach((t) => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = t;
      tags.append(span);
    });

    node.querySelector('.open-topic').addEventListener('click', () => openTopic(topic));
    node.querySelector('.add-favorite').addEventListener('click', () => {
      if (!favorites.includes(topic.id)) favorites.push(topic.id);
      localStorage.setItem('favorites', JSON.stringify(favorites));
      showToast(`Добавлено в избранное: ${topic.title}`);
    });

    topicGrid.append(node);
  });
  requestAnimationFrame(revealOnScreen);
}

function revealOnScreen() {
  document.querySelectorAll('.reveal').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight - 30) el.classList.add('visible');
  });
}

function setTimer(seconds) {
  timeLeft = seconds;
  updateTimer();
  clearInterval(timerRef);
  timerRef = setInterval(() => {
    if (paused) return;
    timeLeft = Math.max(0, timeLeft - 1);
    updateTimer();
    if (!timeLeft) {
      clearInterval(timerRef);
      showToast('Время вышло. Вдох-выдох и ещё раз по плану!');
    }
  }, 1000);
}

function updateTimer() {
  const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const s = String(timeLeft % 60).padStart(2, '0');
  document.getElementById('timerDisplay').textContent = `${m}:${s}`;
}

let qIndex = 0;
function startQuiz() {
  qIndex = Math.floor(Math.random() * quiz.length);
  const item = quiz[qIndex];
  document.getElementById('quizQuestion').textContent = item.question;
  const options = document.getElementById('quizOptions');
  options.innerHTML = '';
  item.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'btn tiny ghost';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      const ok = opt === item.answer;
      document.getElementById('quizResult').textContent = ok
        ? 'Хорош! Это правильный ответ.'
        : `Неа. Правильно: ${item.answer}`;
    });
    options.append(btn);
  });
}

function initCoach() {
  const input = document.getElementById('coachInput');
  const ul = document.getElementById('coachPlan');
  document.getElementById('coachGenerate').addEventListener('click', () => {
    const topic = input.value.trim() || 'любую сложную тему';
    ul.innerHTML = '';
    [
      `1) 2 минуты: вспомни базовые определения по теме «${topic}».`,
      '2) 3 минуты: реши один простой пример без подсказок.',
      '3) 3 минуты: разберись с типичной ошибкой и почему она возникает.',
      '4) 2 минуты: перескажи тему вслух самому себе как учителю.',
    ].forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      ul.append(li);
    });
  });
}

function initEvents() {
  [gradeFilter, subjectFilter, difficultyFilter, searchInput].forEach((el) =>
    el.addEventListener('input', renderTopics),
  );

  document.getElementById('dialogClose').addEventListener('click', () =>
    document.getElementById('topicDialog').close(),
  );

  document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('light');
    showToast(document.body.classList.contains('light') ? 'Свет включён' : 'Космос включён');
  });

  document.getElementById('chaosToggle').addEventListener('click', () => {
    document.body.classList.toggle('chaos');
    showToast('Режим паники переключён. Дышим ровно!');
  });

  document.getElementById('surpriseMe').addEventListener('click', () => {
    const random = topics[Math.floor(Math.random() * topics.length)];
    openTopic(random);
  });

  document.getElementById('openCoach').addEventListener('click', () => document.getElementById('coachDialog').showModal());
  document.getElementById('coachClose').addEventListener('click', () => document.getElementById('coachDialog').close());

  document.getElementById('quizStart').addEventListener('click', startQuiz);
  document.getElementById('excuseBtn').addEventListener('click', () => {
    const line = excuses[Math.floor(Math.random() * excuses.length)];
    document.getElementById('excuseOutput').textContent = line;
  });

  document.querySelectorAll('.timer-btn').forEach((btn) =>
    btn.addEventListener('click', () => setTimer(Number(btn.dataset.minutes) * 60)),
  );

  document.getElementById('timerPause').addEventListener('click', () => {
    paused = !paused;
    document.getElementById('timerPause').textContent = paused ? 'Продолжить' : 'Пауза';
  });

  addEventListener('scroll', revealOnScreen, { passive: true });
}

fillFilters();
renderTopics();
setTimer(15 * 60);
initEvents();
initCoach();
revealOnScreen();

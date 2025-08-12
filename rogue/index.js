$(function() {
  const mapWidth = 40;
  const mapHeight = 24;

  const map = [];
  for (let y=0; y<mapHeight; y++) {
    map[y] = [];
    for (let x=0; x<mapWidth; x++) {
      map[y][x] = 'W';
    }
  }

  // Генерация комнат и путей
  const roomCount = Math.floor(Math.random() * 6) + 5; // 5-10 комнат
  for (let i=0; i<roomCount; i++) {
    const roomW = Math.floor(Math.random() * 6) + 3; // 3-8 тайлов
    const roomH = Math.floor(Math.random() * 6) + 3; // 3-8 тайлов
    const x = Math.floor(Math.random() * (mapWidth - roomW));
    const y = Math.floor(Math.random() * (mapHeight - roomH));
    for (let dy=0; dy<roomH; dy++) {
      for (let dx=0; dx<roomW; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < mapWidth && ny >=0 && ny < mapHeight) {
          map[ny][nx] = '.'; // комната
        }
      }
    }
  }
  const horPassCount = Math.floor(Math.random() * 3) + 3;
  const verPassCount = Math.floor(Math.random() * 3) + 3;
  function createHorizontalPass(y) {
    if (y >= 0 && y < mapHeight) {
      for (let x=0; x<mapWidth; x++) {
        map[y][x] = '.'; 
      }
    }
  }
  function createVerticalPass(x) {
    if (x >= 0 && x < mapWidth) {
      for (let y=0; y<mapHeight; y++) {
        map[y][x] = '.'; 
      }
    }
  }
  for (let i=0; i<horPassCount; i++) {
    createHorizontalPass(Math.floor(Math.random() * mapHeight));
  }
  for (let i=0; i<verPassCount; i++) {
    createVerticalPass(Math.floor(Math.random() * mapWidth));
  }

  const $field = $('.field');
  $field.empty();

  const cellElements = [];
  for (let y=0; y<mapHeight; y++) {
    for (let x=0; x<mapWidth; x++) {
      const $tile = $('<div></div>')
        .addClass('tile')
        .css({
          position: 'absolute',
          width: '26px',
          height: '27px',
          left: x*26 + 'px',
          top: y*27 + 'px'
        });
      $field.append($tile);
      cellElements.push($tile);
    }
  }

  // Массив пустых клеток
  const emptyCells = [];
  for (let y=0; y<mapHeight; y++) {
    for (let x=0; x<mapWidth; x++) {
      if (map[y][x] === '.') {
        emptyCells.push({x, y});
      }
    }
  }

  // Функция для случайных элементов
  function getRandomElements(array, count) {
    const shuffled = array.slice().sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  // Переменные для мечей и зелий
  const numberOfSwords = 2;
  const numberOfPotions = 10;

  const swordPositions = getRandomElements(emptyCells, numberOfSwords);
  const remainingCells = emptyCells.filter(pos => !swordPositions.some(sw => sw.x===pos.x && sw.y===pos.y));
  const potionPositions = getRandomElements(remainingCells, numberOfPotions);

  // Размещение мечей
  swordPositions.forEach(pos => {
    map[pos.y][pos.x] = 'SW';
    const index = pos.y * mapWidth + pos.x;
    $(cellElements[index]).css('background-image', 'url(images/tile-SW.png)');
  });
  // Размещение зелий
  potionPositions.forEach(pos => {
    map[pos.y][pos.x] = 'P';
    const index = pos.y * mapWidth + pos.x;
    $(cellElements[index]).css('background-image', 'url(images/tile-HP.png)');
  });

  // Инициализация героя
  const emptyCellsForHero = [];
  for (let y=0; y<mapHeight; y++) {
    for (let x=0; x<mapWidth; x++) {
      if (map[y][x] === '.') {
        emptyCellsForHero.push({x,y});
      }
    }
  }
  const heroPos = getRandomElements(emptyCellsForHero, 1)[0];
  let heroX = heroPos.x;
  let heroY = heroPos.y;

  const heroIndex = heroY * mapWidth + heroX;
  const $heroTile = $(cellElements[heroIndex]);
  $heroTile.css('background-image', 'url(images/tile-P.png)');

  // Здоровье героя
  const heroHealth = {
    max: 100,
    current: 100,
    $indicator: null,
    init: function() {
      this.$indicator = createHealthIndicator($heroTile, true);
      this.update();
    },
    update: function() {
      this.$indicator.css('width', this.current + '%');
    },
    takeDamage: function(amount) {
      this.current = Math.max(0, this.current - amount);
      this.update();
    }
  };
  // Инициализация индикатора здоровья
  function createHealthIndicator($tile, isHero) {
    const $health = $('<div class="health"></div>');
    $tile.append($health);
    $health.css({
      position: 'absolute',
      top: '0px',
      left: '0px',
      height: '3px',
      'z-index': '11',
      width: '100%',
      'border-radius': '1px'
    });
    $health.css('background-color', isHero ? '#00ff00' : '#ff0000');
    return $health;
  }
  heroHealth.init();

  // Размещение врагов
  const remainingCellsForEnemies = emptyCellsForHero.filter(pos => !(pos.x===heroX && pos.y===heroY));
  const enemyPositions = getRandomElements(remainingCellsForEnemies, 10);
  const enemies = [];
  enemyPositions.forEach(pos => {
    map[pos.y][pos.x] = 'E';
    const index = pos.y * mapWidth + pos.x;
    const $tile = $(cellElements[index]);
    $tile.css('background-image', 'url(images/tile-E.png)');

    const enemy = {
      x: pos.x,
      y: pos.y,
      health: 50,
      maxHealth: 50,
      $tile: $tile,
      $indicator: null,
      init: function() {
        this.$indicator = createHealthIndicator(this.$tile, false);
        this.updateHealth();
      },
      updateHealth: function() {
        this.$indicator.css('width', (this.health / this.maxHealth * 100) + '%');
      },
      takeDamage: function(amount) {
        this.health = Math.max(0, this.health - amount);
        this.updateHealth();
        if (this.health <= 0) {
          // После смерти врага враг удаляется с карты
          map[this.y][this.x] = '.'; // т.е. ставится пустая клетка
          updateCell(this.x, this.y);
          // Удаляется из массива
          const idx = enemies.indexOf(this);
          if (idx !== -1) enemies.splice(idx, 1);
        }
      }
    };
    enemy.init();

    enemies.push(enemy);
  });

  // Обновление одной ячейки
  function updateCell(x, y) {
    const index = y * mapWidth + x;
    const $tile = $(cellElements[index]);
    $tile.css('background-image', 'none');

    if (x === heroX && y === heroY) {
      $tile.css('background-image', 'url(images/tile-P.png)');
    } else {
      switch (map[y][x]) {
        case 'W': $tile.css('background-image', 'url(images/tile-W.png)'); break;
        case 'SW': $tile.css('background-image', 'url(images/tile-SW.png)'); break;
        case 'P': $tile.css('background-image', 'url(images/tile-HP.png)'); break;
        case 'E': $tile.css('background-image', 'url(images/tile-E.png)'); break;
        default: $tile.css('background-image', 'url(images/tile-.png)'); break;
      }
    }
  }

  // Полная перерисовка карты
  function renderMap() {
    for (let y=0; y<mapHeight; y++) {
      for (let x=0; x<mapWidth; x++) {
        updateCell(x, y);
      }
    }
  }
  renderMap();
  
let heroAttackPower = 10;
  // Перемещение героя
function moveHero(newX, newY) {
  const cellType = map[newY][newX];

  if (cellType === 'W') {
    // Если стоит стена — через неё не двигаемся
    return;
  }

  if (cellType === 'E') {
    // Если стоит враг - он наносит урон герою и через него не можем пройти 
    heroHealth.takeDamage(10);
    return;
  }

  if (cellType === 'SW') {
    // Если проходим через меч — увеличиваем силу атаки и убираем меч с карты
    heroAttackPower += 10;
    map[newY][newX] = '.';
    updateCell(newX, newY);
  }

  if (cellType === 'P') {
    // Если проходим через зелье — восстанавливаем здоровье и убираем зелье с карты
    heroHealth.current = Math.min(heroHealth.max, heroHealth.current + 20);
    heroHealth.update();
    map[newY][newX] = '.';
    updateCell(newX, newY);
  }

  // Обновляем карту — освобождаем старую позицию героя
  map[heroY][heroX] = '.';
  updateCell(heroX, heroY);

  // Обновляем координаты героя
  heroX = newX;
  heroY = newY;

  // Ставим героя на новую позицию
  map[heroY][heroX] = 'H';
  updateCell(heroX, heroY);

  // Обновляем индикатор здоровья на новой клетке
  heroHealth.$indicator.detach();
  const $newTile = $(cellElements[heroY * mapWidth + heroX]);
  $newTile.append(heroHealth.$indicator);
  heroHealth.update();

  renderMap();
}

// Обработчик клавиш
$(document).on('keydown', function(e) {
  const key = e.key.toLowerCase();

  if (key === ' ') {
    attackAdjacentEnemies();
    e.preventDefault();
    return;
  }

  let newX = heroX;
  let newY = heroY;

  if (key === 'w' || key === 'ц') newY -= 1;
  else if (key === 's' || key === 'ы') newY += 1;
  else if (key === 'a' || key === 'ф') newX -= 1;
  else if (key === 'd' || key === 'в') newX += 1;
  else return;

  if (newX < 0 || newX >= mapWidth || newY < 0 || newY >= mapHeight) return;

  moveHero(newX, newY);
});

function attackAdjacentEnemies() {
  const directions = [
    {dx: -1, dy: -1},
    {dx:  0, dy: -1},
    {dx:  1, dy: -1},
    {dx: -1, dy:  0},
    {dx:  1, dy:  0},
    {dx: -1, dy:  1},
    {dx:  0, dy:  1},
    {dx:  1, dy:  1}
  ];

  directions.forEach(({dx, dy}) => {
    const x = heroX + dx;
    const y = heroY + dy;

    if (x < 0 || x >= mapWidth || y < 0 || y >= mapHeight) return;

    if (map[y][x] === 'E') {
      const enemy = enemies.find(en => en.x === x && en.y === y);
      if (enemy) attackEnemy(enemy);
    }
  });

  renderMap();
}

function attackEnemy(enemy) {
  enemy.takeDamage(heroAttackPower);
  if (enemy.health <= 0) {
    map[enemy.y][enemy.x] = '.'; 
    updateCell(enemy.x, enemy.y);

    const index = enemies.indexOf(enemy);
    if (index !== -1) enemies.splice(index, 1);
    }
  }
});

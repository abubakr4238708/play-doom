const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        
        // Настройка размера канваса
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        
        // Игровые переменные
        const game = {
            state: 'menu', // 'menu', 'characterSelect', 'playing', 'gameOver', 'victory'
            selectedCharacter: null,
            round: 1,
            maxRounds: 10,
            enemiesKilled: 0,
            enemiesPerRound: 5,
            player: {
                x: 0,
                y: 0,
                angle: 0,
                health: 100,
                ammo: 30,
                maxAmmo: 30,
                speed: 1.5,
                baseSpeed: 1.5,
                type: 'sniper',
                slowedUntil: 0
            },
            enemies: [],
            enemyBullets: [],
            bullets: [],
            walls: [],
            keys: {},
            mouseX: 0,
            mouseY: 0,
            lastShot: 0,
            shootCooldown: 200,
            menuTime: 0,
            particles: [],
            characters: {
                sniper: {
                    name: '🎯 СНАЙПЕР',
                    health: 80,
                    maxAmmo: 10,
                    speed: 1.2,
                    shootCooldown: 800,
                    bulletSpeed: 8,
                    bulletDamage: 50,
                    color: '#0066ff',
                    description: 'Высокий урон, медленная стрельба'
                },
                shotgun: {
                    name: '💥 ДРОБОВИК',
                    health: 120,
                    maxAmmo: 6,
                    speed: 1.8,
                    shootCooldown: 1200,
                    bulletSpeed: 4,
                    bulletDamage: 30,
                    color: '#ff6600',
                    description: 'Много здоровья, стреляет дробью'
                },
                machinegun: {
                    name: '🔫 ПУЛЕМЕТ',
                    health: 100,
                    maxAmmo: 50,
                    speed: 1.4,
                    shootCooldown: 150,
                    bulletSpeed: 6,
                    bulletDamage: 15,
                    color: '#00ff00',
                    description: 'Быстрая стрельба, много патронов'
                }
            }
        };
        
        // Инициализация позиции игрока
        function initPlayer() {
            game.player.x = canvas.width / 2;
            game.player.y = canvas.height / 2;
        }
        
        // Создание частиц для меню
        function createMenuParticles() {
            game.particles = [];
            for (let i = 0; i < 50; i++) {
                game.particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 2,
                    vy: (Math.random() - 0.5) * 2,
                    size: Math.random() * 3 + 1,
                    color: `hsl(${Math.random() * 60}, 100%, 50%)`
                });
            }
        }
        
        // Создание стен
        function createWalls() {
            game.walls = [];
            const buildingCount = 4 + Math.floor(game.round / 3); // Меньше зданий, но больше стен в каждом
            
            for (let building = 0; building < buildingCount; building++) {
                // Создаем здание из нескольких соединенных стен
                let buildingX, buildingY;
                let attempts = 0;
                
                do {
                    buildingX = Math.random() * (canvas.width - 300) + 100;
                    buildingY = Math.random() * (canvas.height - 300) + 100;
                    attempts++;
                } while (attempts < 50 && (
                    Math.sqrt((buildingX - game.player.x) ** 2 + (buildingY - game.player.y) ** 2) < 200
                ));
                
                if (attempts >= 50) continue;
                
                // Тип здания: L-образное, прямоугольное или T-образное
                const buildingType = Math.random();
                
                if (buildingType < 0.4) {
                    // L-образное здание
                    const mainWidth = 120 + Math.random() * 80;
                    const mainHeight = 30 + Math.random() * 20;
                    const sideWidth = 30 + Math.random() * 20;
                    const sideHeight = 80 + Math.random() * 60;
                    
                    // Горизонтальная часть L
                    game.walls.push({
                        x: buildingX,
                        y: buildingY,
                        width: mainWidth,
                        height: mainHeight,
                        health: 100,
                        maxHealth: 100,
                        type: 'building'
                    });
                    
                    // Вертикальная часть L
                    game.walls.push({
                        x: buildingX,
                        y: buildingY,
                        width: sideWidth,
                        height: sideHeight,
                        health: 100,
                        maxHealth: 100,
                        type: 'building'
                    });
                    
                } else if (buildingType < 0.7) {
                    // Прямоугольное здание
                    const isHorizontal = Math.random() < 0.5;
                    const width = isHorizontal ? 150 + Math.random() * 100 : 30 + Math.random() * 25;
                    const height = isHorizontal ? 30 + Math.random() * 25 : 150 + Math.random() * 100;
                    
                    game.walls.push({
                        x: buildingX,
                        y: buildingY,
                        width: width,
                        height: height,
                        health: 100,
                        maxHealth: 100,
                        type: 'building'
                    });
                    
                } else {
                    // T-образное здание
                    const mainWidth = 120 + Math.random() * 80;
                    const mainHeight = 30 + Math.random() * 20;
                    const crossWidth = 30 + Math.random() * 20;
                    const crossHeight = 100 + Math.random() * 60;
                    
                    // Горизонтальная часть T
                    game.walls.push({
                        x: buildingX,
                        y: buildingY + crossHeight/2 - mainHeight/2,
                        width: mainWidth,
                        height: mainHeight,
                        health: 100,
                        maxHealth: 100,
                        type: 'building'
                    });
                    
                    // Вертикальная часть T
                    game.walls.push({
                        x: buildingX + mainWidth/2 - crossWidth/2,
                        y: buildingY,
                        width: crossWidth,
                        height: crossHeight,
                        health: 100,
                        maxHealth: 100,
                        type: 'building'
                    });
                }
            }
            
            // Добавляем несколько отдельных узких стен как заборы
            for (let i = 0; i < 3 + game.round; i++) {
                let x, y, width, height;
                let attempts = 0;
                
                do {
                    const isVertical = Math.random() < 0.5;
                    width = isVertical ? 15 + Math.random() * 10 : 80 + Math.random() * 60;
                    height = isVertical ? 80 + Math.random() * 60 : 15 + Math.random() * 10;
                    x = Math.random() * (canvas.width - width - 100) + 50;
                    y = Math.random() * (canvas.height - height - 150) + 50;
                    attempts++;
                } while (attempts < 50 && (
                    Math.sqrt((x + width/2 - game.player.x) ** 2 + (y + height/2 - game.player.y) ** 2) < 120 ||
                    game.walls.some(wall => 
                        x < wall.x + wall.width + 20 && x + width > wall.x - 20 &&
                        y < wall.y + wall.height + 20 && y + height > wall.y - 20
                    )
                ));
                
                if (attempts < 50) {
                    game.walls.push({
                        x: x,
                        y: y,
                        width: width,
                        height: height,
                        health: 80,
                        maxHealth: 80,
                        type: 'fence'
                    });
                }
            }
        }
        
        // Создание врагов
        function createEnemies() {
            const enemyTypes = ['rifle', 'shotgun', 'pistol'];
            
            for (let i = 0; i < game.enemiesPerRound; i++) {
                let x, y;
                let attempts = 0;
                do {
                    x = Math.random() * (canvas.width - 100) + 50;
                    y = Math.random() * (canvas.height - 150) + 50;
                    attempts++;
                } while (attempts < 100 && (
                    Math.sqrt((x - game.player.x) ** 2 + (y - game.player.y) ** 2) < 200 ||
                    game.walls.some(wall => 
                        x > wall.x - 30 && x < wall.x + wall.width + 30 &&
                        y > wall.y - 30 && y < wall.y + wall.height + 30
                    )
                ));
                
                // 25% врагов имеют оружие, остальные без оружия
                const hasWeapon = Math.random() < 0.25;
                const weaponType = hasWeapon ? enemyTypes[Math.floor(Math.random() * enemyTypes.length)] : 'none';
                const baseHealth = 50 + (game.round - 1) * 10; // Здоровье увеличивается с раундами
                
                game.enemies.push({
                    x: x,
                    y: y,
                    health: baseHealth,
                    maxHealth: baseHealth,
                    speed: 0.3 + Math.random() * 0.3,
                    lastAttack: 0,
                    attackCooldown: weaponType === 'rifle' ? 1500 : weaponType === 'shotgun' ? 2500 : weaponType === 'pistol' ? 1000 : 2000,
                    weaponType: weaponType,
                    angle: 0
                });
            }
        }
        
        // Обработка ввода
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            game.keys[key] = true;
            
            // Дополнительная обработка для WASD
            if (key === 'w' || e.code === 'KeyW') game.keys['w'] = true;
            if (key === 'a' || e.code === 'KeyA') game.keys['a'] = true;
            if (key === 's' || e.code === 'KeyS') game.keys['s'] = true;
            if (key === 'd' || e.code === 'KeyD') game.keys['d'] = true;
            
            // Перезарядка
            if ((key === 'r' || e.code === 'KeyR') && game.state === 'playing') {
                reload();
            }
            
            e.preventDefault();
        });
        
        document.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            game.keys[key] = false;
            
            // Дополнительная обработка для WASD
            if (key === 'w' || e.code === 'KeyW') game.keys['w'] = false;
            if (key === 'a' || e.code === 'KeyA') game.keys['a'] = false;
            if (key === 's' || e.code === 'KeyS') game.keys['s'] = false;
            if (key === 'd' || e.code === 'KeyD') game.keys['d'] = false;
            
            e.preventDefault();
        });
        
        document.addEventListener('mousemove', (e) => {
            game.mouseX = e.clientX;
            game.mouseY = e.clientY;
        });
        
        document.addEventListener('click', (e) => {
            if (game.state === 'menu') {
                game.state = 'characterSelect';
            } else if (game.state === 'characterSelect') {
                handleCharacterSelect(e);
            } else if (game.state === 'playing') {
                shoot();
            } else if (game.state === 'gameOver' || game.state === 'victory') {
                game.state = 'menu';
                createMenuParticles();
            }
            e.preventDefault();
        });
        
        // Обработка выбора персонажа
        function handleCharacterSelect(e) {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Проверка клика по снайперу
            if (x >= canvas.width/2 - 350 && x <= canvas.width/2 - 150 && 
                y >= canvas.height/2 - 100 && y <= canvas.height/2 + 100) {
                selectCharacter('sniper');
            }
            // Проверка клика по пулемету
            else if (x >= canvas.width/2 - 100 && x <= canvas.width/2 + 100 && 
                     y >= canvas.height/2 - 100 && y <= canvas.height/2 + 100) {
                selectCharacter('machinegun');
            }
            // Проверка клика по дробовику
            else if (x >= canvas.width/2 + 150 && x <= canvas.width/2 + 350 && 
                     y >= canvas.height/2 - 100 && y <= canvas.height/2 + 100) {
                selectCharacter('shotgun');
            }
        }
        
        function selectCharacter(type) {
            game.selectedCharacter = type;
            const char = game.characters[type];
            
            game.player.health = char.health;
            game.player.maxAmmo = char.maxAmmo;
            game.player.ammo = char.maxAmmo;
            game.player.speed = char.speed;
            game.player.baseSpeed = char.speed;
            game.player.type = type;
            game.player.slowedUntil = 0;
            game.shootCooldown = char.shootCooldown;
            
            startGame();
        }
        
        // Функции управления игрой
        function startGame() {
            game.state = 'playing';
            game.round = 1;
            game.enemiesKilled = 0;
            game.bullets = [];
            game.enemyBullets = [];
            game.enemies = [];
            game.walls = [];
            initPlayer();
            createWalls();
            createEnemies();
            updateUI();
        }
        
        // Стрельба
        function shoot() {
            const now = Date.now();
            if (now - game.lastShot < game.shootCooldown || game.player.ammo <= 0) return;
            
            game.player.ammo--;
            game.lastShot = now;
            
            const char = game.characters[game.player.type];
            
            if (game.player.type === 'shotgun') {
                // Дробовик стреляет несколькими пулями
                for (let i = 0; i < 5; i++) {
                    const spread = (Math.random() - 0.5) * 0.8;
                    const bullet = {
                        x: game.player.x,
                        y: game.player.y,
                        dx: Math.cos(game.player.angle + spread) * char.bulletSpeed,
                        dy: Math.sin(game.player.angle + spread) * char.bulletSpeed,
                        life: 60,
                        damage: char.bulletDamage
                    };
                    game.bullets.push(bullet);
                }
            } else if (game.player.type === 'machinegun') {
                // Пулемет стреляет с небольшим разбросом
                const spread = (Math.random() - 0.5) * 0.3;
                const bullet = {
                    x: game.player.x,
                    y: game.player.y,
                    dx: Math.cos(game.player.angle + spread) * char.bulletSpeed,
                    dy: Math.sin(game.player.angle + spread) * char.bulletSpeed,
                    life: 100,
                    damage: char.bulletDamage
                };
                game.bullets.push(bullet);
            } else {
                // Снайпер стреляет одной точной пулей
                const bullet = {
                    x: game.player.x,
                    y: game.player.y,
                    dx: Math.cos(game.player.angle) * char.bulletSpeed,
                    dy: Math.sin(game.player.angle) * char.bulletSpeed,
                    life: 150,
                    damage: char.bulletDamage
                };
                game.bullets.push(bullet);
            }
            
            updateUI();
        }
        
        // Перезарядка
        function reload() {
            game.player.ammo = game.player.maxAmmo;
            updateUI();
        }
        
        // Обновление UI
        function updateUI() {
            document.getElementById('healthValue').textContent = game.player.health;
            document.getElementById('ammoValue').textContent = game.player.ammo;
            document.getElementById('roundValue').textContent = game.round;
        }
        
        // Проверка коллизий со стенами
        function checkWallCollision(x, y, radius = 20) {
            return game.walls.some(wall => {
                return x + radius > wall.x && x - radius < wall.x + wall.width &&
                       y + radius > wall.y && y - radius < wall.y + wall.height;
            });
        }
        
        // Движение игрока
        function updatePlayer() {
            // Обновление скорости (замедление от выстрелов)
            const now = Date.now();
            if (now > game.player.slowedUntil) {
                game.player.speed = game.player.baseSpeed;
            } else {
                game.player.speed = game.player.baseSpeed * 0.75; // 25% замедление
            }
            
            // Поворот к мыши
            const dx = game.mouseX - game.player.x;
            const dy = game.mouseY - game.player.y;
            game.player.angle = Math.atan2(dy, dx);
            
            // Движение
            let moveX = 0;
            let moveY = 0;
            
            if (game.keys['w']) moveY -= game.player.speed;
            if (game.keys['s']) moveY += game.player.speed;
            if (game.keys['a']) moveX -= game.player.speed;
            if (game.keys['d']) moveX += game.player.speed;
            
            // Нормализация диагонального движения
            if (moveX !== 0 && moveY !== 0) {
                moveX *= 0.707;
                moveY *= 0.707;
            }
            
            // Проверка коллизий со стенами
            const newX = game.player.x + moveX;
            const newY = game.player.y + moveY;
            
            if (!checkWallCollision(newX, game.player.y)) {
                game.player.x = newX;
            }
            if (!checkWallCollision(game.player.x, newY)) {
                game.player.y = newY;
            }
            
            // Ограничения экрана
            game.player.x = Math.max(25, Math.min(canvas.width - 25, game.player.x));
            game.player.y = Math.max(25, Math.min(canvas.height - 105, game.player.y));
        }
        
        // Обновление врагов
        function updateEnemies() {
            const now = Date.now();
            
            game.enemies.forEach((enemy, enemyIndex) => {
                // ИИ врага
                const dx = game.player.x - enemy.x;
                const dy = game.player.y - enemy.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // Поворот к игроку
                enemy.angle = Math.atan2(dy, dx);
                
                // Инициализация состояния ИИ если его нет
                if (!enemy.aiState) {
                    enemy.aiState = {
                        stuck: false,
                        stuckTime: 0,
                        lastPosition: { x: enemy.x, y: enemy.y },
                        wallAvoidDirection: 0,
                        pathfindingCooldown: 0,
                        targetDirection: 0
                    };
                }
                
                // Движение к игроку с умным обходом стен
                if (distance > 50) {
                    let moveX = (dx / distance) * enemy.speed;
                    let moveY = (dy / distance) * enemy.speed;
                    
                    // Проверка застревания
                    const positionChange = Math.sqrt(
                        (enemy.x - enemy.aiState.lastPosition.x) ** 2 + 
                        (enemy.y - enemy.aiState.lastPosition.y) ** 2
                    );
                    
                    if (positionChange < 0.5) {
                        enemy.aiState.stuckTime++;
                        if (enemy.aiState.stuckTime > 30) { // Застрял на 30 кадров
                            enemy.aiState.stuck = true;
                        }
                    } else {
                        enemy.aiState.stuckTime = 0;
                        enemy.aiState.stuck = false;
                    }
                    
                    // Обновление последней позиции каждые 10 кадров
                    if (now % 10 === 0) {
                        enemy.aiState.lastPosition = { x: enemy.x, y: enemy.y };
                    }
                    
                    // Попытка прямого движения
                    let newX = enemy.x + moveX;
                    let newY = enemy.y + moveY;
                    
                    // Если прямой путь заблокирован или враг застрял
                    if (checkWallCollision(newX, newY, 15) || enemy.aiState.stuck) {
                        // Умный обход стен
                        let foundPath = false;
                        
                        // Попробовать движение только по одной оси
                        if (!foundPath && !checkWallCollision(enemy.x + moveX, enemy.y, 15)) {
                            enemy.x += moveX;
                            foundPath = true;
                        } else if (!foundPath && !checkWallCollision(enemy.x, enemy.y + moveY, 15)) {
                            enemy.y += moveY;
                            foundPath = true;
                        }
                        
                        // Если не получилось, попробовать обход стены
                        if (!foundPath) {
                            // Определить направление обхода стены
                            if (enemy.aiState.pathfindingCooldown <= 0) {
                                // Найти ближайшую стену
                                let closestWall = null;
                                let closestDistance = Infinity;
                                
                                game.walls.forEach(wall => {
                                    const wallCenterX = wall.x + wall.width / 2;
                                    const wallCenterY = wall.y + wall.height / 2;
                                    const wallDistance = Math.sqrt(
                                        (enemy.x - wallCenterX) ** 2 + (enemy.y - wallCenterY) ** 2
                                    );
                                    
                                    if (wallDistance < closestDistance) {
                                        closestDistance = wallDistance;
                                        closestWall = wall;
                                    }
                                });
                                
                                if (closestWall) {
                                    // Определить с какой стороны обходить стену
                                    const wallCenterX = closestWall.x + closestWall.width / 2;
                                    const wallCenterY = closestWall.y + closestWall.height / 2;
                                    
                                    // Вектор от стены к врагу
                                    const wallToEnemyX = enemy.x - wallCenterX;
                                    const wallToEnemyY = enemy.y - wallCenterY;
                                    
                                    // Вектор от стены к игроку
                                    const wallToPlayerX = game.player.x - wallCenterX;
                                    const wallToPlayerY = game.player.y - wallCenterY;
                                    
                                    // Определить направление обхода (по или против часовой стрелки)
                                    const cross = wallToEnemyX * wallToPlayerY - wallToEnemyY * wallToPlayerX;
                                    enemy.aiState.wallAvoidDirection = cross > 0 ? 1 : -1;
                                    
                                    enemy.aiState.pathfindingCooldown = 60; // Обновлять направление каждые 60 кадров
                                }
                            } else {
                                enemy.aiState.pathfindingCooldown--;
                            }
                            
                            // Движение вдоль стены
                            const perpX = -moveY * enemy.aiState.wallAvoidDirection;
                            const perpY = moveX * enemy.aiState.wallAvoidDirection;
                            
                            // Попробовать движение вдоль стены
                            const wallAvoidX = enemy.x + perpX;
                            const wallAvoidY = enemy.y + perpY;
                            
                            if (!checkWallCollision(wallAvoidX, wallAvoidY, 15)) {
                                enemy.x = wallAvoidX;
                                enemy.y = wallAvoidY;
                                foundPath = true;
                            }
                            
                            // Если и это не помогло, попробовать случайное направление
                            if (!foundPath) {
                                const randomAngle = Math.random() * Math.PI * 2;
                                const randomMoveX = Math.cos(randomAngle) * enemy.speed;
                                const randomMoveY = Math.sin(randomAngle) * enemy.speed;
                                
                                if (!checkWallCollision(enemy.x + randomMoveX, enemy.y + randomMoveY, 15)) {
                                    enemy.x += randomMoveX;
                                    enemy.y += randomMoveY;
                                    foundPath = true;
                                }
                            }
                            
                            // В крайнем случае, попробовать отойти назад
                            if (!foundPath) {
                                const backMoveX = -moveX * 0.5;
                                const backMoveY = -moveY * 0.5;
                                
                                if (!checkWallCollision(enemy.x + backMoveX, enemy.y + backMoveY, 15)) {
                                    enemy.x += backMoveX;
                                    enemy.y += backMoveY;
                                }
                            }
                        }
                        
                        // Сброс состояния застревания если нашли путь
                        if (foundPath) {
                            enemy.aiState.stuck = false;
                            enemy.aiState.stuckTime = 0;
                        }
                        
                    } else {
                        // Прямой путь свободен
                        enemy.x = newX;
                        enemy.y = newY;
                        enemy.aiState.stuck = false;
                        enemy.aiState.stuckTime = 0;
                    }
                }
                
                // Стрельба по игроку (только если у врага есть оружие)
                if (distance < 300 && now - enemy.lastAttack > enemy.attackCooldown && enemy.weaponType !== 'none') {
                    enemy.lastAttack = now;
                    
                    if (enemy.weaponType === 'shotgun') {
                        // Дробовик стреляет несколькими пулями
                        for (let i = 0; i < 3; i++) {
                            const spread = (Math.random() - 0.5) * 0.6;
                            game.enemyBullets.push({
                                x: enemy.x,
                                y: enemy.y,
                                dx: Math.cos(enemy.angle + spread) * 2,
                                dy: Math.sin(enemy.angle + spread) * 2,
                                life: 100,
                                damage: 8
                            });
                        }
                    } else if (enemy.weaponType === 'rifle') {
                        // Винтовка - точная пуля
                        game.enemyBullets.push({
                            x: enemy.x,
                            y: enemy.y,
                            dx: Math.cos(enemy.angle) * 4,
                            dy: Math.sin(enemy.angle) * 4,
                            life: 120,
                            damage: 20
                        });
                    } else if (enemy.weaponType === 'pistol') {
                        // Пистолет - быстрая стрельба
                        game.enemyBullets.push({
                            x: enemy.x,
                            y: enemy.y,
                            dx: Math.cos(enemy.angle) * 3,
                            dy: Math.sin(enemy.angle) * 3,
                            life: 80,
                            damage: 12
                        });
                    }
                }
                
                // Атака в ближнем бою для врагов без оружия
                if (distance < 50 && now - enemy.lastAttack > enemy.attackCooldown && enemy.weaponType === 'none') {
                    game.player.health -= 10;
                    enemy.lastAttack = now;
                    updateUI();
                }
                
                // Проверка попаданий пуль игрока
                game.bullets.forEach((bullet, bulletIndex) => {
                    const bulletDx = bullet.x - enemy.x;
                    const bulletDy = bullet.y - enemy.y;
                    const bulletDistance = Math.sqrt(bulletDx * bulletDx + bulletDy * bulletDy);
                    
                    if (bulletDistance < 25) {
                        enemy.health -= bullet.damage;
                        game.bullets.splice(bulletIndex, 1);
                        
                        if (enemy.health <= 0) {
                            game.enemies.splice(enemyIndex, 1);
                            game.enemiesKilled++;
                            
                            // Проверка окончания раунда
                            if (game.enemies.length === 0) {
                                if (game.round >= game.maxRounds) {
                                    game.state = 'victory';
                                } else {
                                    game.round++;
                                    createWalls();
                                    createEnemies();
                                    updateUI();
                                }
                            }
                        }
                    }
                });
            });
        }
        
        // Обновление пуль
        function updateBullets() {
            // Пули игрока
            game.bullets.forEach((bullet, index) => {
                bullet.x += bullet.dx;
                bullet.y += bullet.dy;
                bullet.life--;
                
                // Проверка попадания в стены
                let hitWall = false;
                game.walls.forEach((wall, wallIndex) => {
                    if (bullet.x > wall.x && bullet.x < wall.x + wall.width &&
                        bullet.y > wall.y && bullet.y < wall.y + wall.height) {
                        wall.health -= bullet.damage;
                        hitWall = true;
                        
                        if (wall.health <= 0) {
                            game.walls.splice(wallIndex, 1);
                        }
                    }
                });
                
                if (hitWall || bullet.x < 0 || bullet.x > canvas.width || 
                    bullet.y < 0 || bullet.y > canvas.height - 80 || 
                    bullet.life <= 0) {
                    game.bullets.splice(index, 1);
                }
            });
            
            // Пули врагов
            game.enemyBullets.forEach((bullet, index) => {
                bullet.x += bullet.dx;
                bullet.y += bullet.dy;
                bullet.life--;
                
                // Проверка попадания в игрока
                const dx = bullet.x - game.player.x;
                const dy = bullet.y - game.player.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 20) {
                    game.player.health -= bullet.damage;
                    game.player.slowedUntil = Date.now() + 2000; // Замедление на 2 секунды
                    game.enemyBullets.splice(index, 1);
                    updateUI();
                }
                
                // Проверка попадания в стены
                let hitWall = false;
                game.walls.forEach(wall => {
                    if (bullet.x > wall.x && bullet.x < wall.x + wall.width &&
                        bullet.y > wall.y && bullet.y < wall.y + wall.height) {
                        hitWall = true;
                    }
                });
                
                if (hitWall || bullet.x < 0 || bullet.x > canvas.width || 
                    bullet.y < 0 || bullet.y > canvas.height - 80 || 
                    bullet.life <= 0) {
                    game.enemyBullets.splice(index, 1);
                }
            });
        }
        
        // Обновление частиц меню
        function updateMenuParticles() {
            game.particles.forEach(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                
                if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
            });
        }
        
        // Отрисовка меню
        function renderMenu() {
            game.menuTime += 0.02;
            
            // Анимированный фон
            const gradient = ctx.createRadialGradient(
                canvas.width/2, canvas.height/2, 0,
                canvas.width/2, canvas.height/2, Math.max(canvas.width, canvas.height)/2
            );
            gradient.addColorStop(0, `hsl(${Math.sin(game.menuTime) * 30 + 0}, 80%, 20%)`);
            gradient.addColorStop(0.5, `hsl(${Math.sin(game.menuTime + 1) * 30 + 30}, 70%, 15%)`);
            gradient.addColorStop(1, '#000000');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Частицы
            game.particles.forEach(particle => {
                ctx.fillStyle = particle.color;
                ctx.globalAlpha = 0.7;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;
            
            // Заголовок
            ctx.textAlign = 'center';
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 20;
            
            ctx.fillStyle = '#ff0000';
            ctx.font = 'bold 80px Courier New';
            ctx.fillText('DOOM', canvas.width / 2, canvas.height / 3);
            
            ctx.fillStyle = '#ffaa00';
            ctx.font = 'bold 40px Courier New';
            ctx.fillText('SURVIVAL', canvas.width / 2, canvas.height / 3 + 60);
            
            // Подзаголовок
            const pulse = Math.sin(game.menuTime * 3) * 0.3 + 0.7;
            ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('Выживи в аду!', canvas.width / 2, canvas.height / 3 + 100);
            
            // Кнопка старта
            const buttonY = canvas.height / 2 + 50;
            const buttonPulse = Math.sin(game.menuTime * 4) * 0.2 + 1;
            
            ctx.fillStyle = `rgba(255, 0, 0, ${0.8 * buttonPulse})`;
            ctx.fillRect(canvas.width / 2 - 175, buttonY - 30, 350, 60);
            
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.strokeRect(canvas.width / 2 - 175, buttonY - 30, 350, 60);
            
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 28px Courier New';
            ctx.fillText('🎮 НАЧАТЬ ИГРУ 🎮', canvas.width / 2, buttonY + 8);
            
            // Инструкции
            ctx.fillStyle = '#aaa';
            ctx.font = '16px Courier New';
            ctx.fillText('WASD - движение | Мышь - поворот | ЛКМ - стрельба | R - перезарядка', canvas.width / 2, canvas.height - 50);
            
            ctx.shadowBlur = 0;
        }
        
        // Экран выбора персонажа
        function renderCharacterSelect() {
            // Фон
            const gradient = ctx.createRadialGradient(
                canvas.width/2, canvas.height/2, 0,
                canvas.width/2, canvas.height/2, Math.max(canvas.width, canvas.height)/2
            );
            gradient.addColorStop(0, '#1a1a2e');
            gradient.addColorStop(0.5, '#16213e');
            gradient.addColorStop(1, '#0f0f23');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Заголовок
            ctx.textAlign = 'center';
            ctx.shadowColor = '#00ffff';
            ctx.shadowBlur = 15;
            
            ctx.fillStyle = '#00ffff';
            ctx.font = 'bold 50px Courier New';
            ctx.fillText('ВЫБЕРИ ПЕРСОНАЖА', canvas.width / 2, 150);
            
            // Карточка снайпера
            const sniperX = canvas.width/2 - 350;
            const sniperY = canvas.height/2 - 100;
            
            ctx.fillStyle = 'rgba(0, 102, 255, 0.3)';
            ctx.fillRect(sniperX, sniperY, 200, 200);
            ctx.strokeStyle = '#0066ff';
            ctx.lineWidth = 3;
            ctx.strokeRect(sniperX, sniperY, 200, 200);
            
            ctx.fillStyle = '#0066ff';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('🎯 СНАЙПЕР', sniperX + 100, sniperY + 35);
            
            ctx.fillStyle = '#fff';
            ctx.font = '14px Courier New';
            ctx.fillText('Здоровье: 80', sniperX + 100, sniperY + 60);
            ctx.fillText('Патроны: 10', sniperX + 100, sniperY + 80);
            ctx.fillText('Скорость: Средняя', sniperX + 100, sniperY + 100);
            ctx.fillText('Урон: Высокий', sniperX + 100, sniperY + 120);
            
            ctx.fillStyle = '#aaa';
            ctx.font = '12px Courier New';
            ctx.fillText('Точная стрельба', sniperX + 100, sniperY + 150);
            ctx.fillText('на дальние дистанции', sniperX + 100, sniperY + 170);
            
            // Карточка пулемета
            const machinegunX = canvas.width/2 - 100;
            const machinegunY = canvas.height/2 - 100;
            
            ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
            ctx.fillRect(machinegunX, machinegunY, 200, 200);
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 3;
            ctx.strokeRect(machinegunX, machinegunY, 200, 200);
            
            ctx.fillStyle = '#00ff00';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('🔫 ПУЛЕМЕТ', machinegunX + 100, machinegunY + 35);
            
            ctx.fillStyle = '#fff';
            ctx.font = '14px Courier New';
            ctx.fillText('Здоровье: 100', machinegunX + 100, machinegunY + 60);
            ctx.fillText('Патроны: 50', machinegunX + 100, machinegunY + 80);
            ctx.fillText('Скорость: Хорошая', machinegunX + 100, machinegunY + 100);
            ctx.fillText('Урон: Средний', machinegunX + 100, machinegunY + 120);
            
            ctx.fillStyle = '#aaa';
            ctx.font = '12px Courier New';
            ctx.fillText('Быстрая стрельба', machinegunX + 100, machinegunY + 150);
            ctx.fillText('много патронов', machinegunX + 100, machinegunY + 170);
            
            // Карточка дробовика
            const shotgunX = canvas.width/2 + 150;
            const shotgunY = canvas.height/2 - 100;
            
            ctx.fillStyle = 'rgba(255, 102, 0, 0.3)';
            ctx.fillRect(shotgunX, shotgunY, 200, 200);
            ctx.strokeStyle = '#ff6600';
            ctx.lineWidth = 3;
            ctx.strokeRect(shotgunX, shotgunY, 200, 200);
            
            ctx.fillStyle = '#ff6600';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('💥 ДРОБОВИК', shotgunX + 100, shotgunY + 35);
            
            ctx.fillStyle = '#fff';
            ctx.font = '14px Courier New';
            ctx.fillText('Здоровье: 120', shotgunX + 100, shotgunY + 60);
            ctx.fillText('Патроны: 6', shotgunX + 100, shotgunY + 80);
            ctx.fillText('Скорость: Быстрая', shotgunX + 100, shotgunY + 100);
            ctx.fillText('Урон: Средний', shotgunX + 100, shotgunY + 120);
            
            ctx.fillStyle = '#aaa';
            ctx.font = '12px Courier New';
            ctx.fillText('Стреляет дробью', shotgunX + 100, shotgunY + 150);
            ctx.fillText('на близкие дистанции', shotgunX + 100, shotgunY + 170);
            
            // Инструкция
            ctx.fillStyle = '#fff';
            ctx.font = '18px Courier New';
            ctx.fillText('НАЖМИ НА ПЕРСОНАЖА ЧТОБЫ ВЫБРАТЬ', canvas.width / 2, canvas.height - 100);
            
            ctx.shadowBlur = 0;
        }
        
        // Экран окончания игры
        function renderGameOver() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.textAlign = 'center';
            ctx.shadowColor = '#ff0000';
            ctx.shadowBlur = 15;
            
            ctx.fillStyle = '#ff0000';
            ctx.font = 'bold 60px Courier New';
            ctx.fillText('ИГРА ОКОНЧЕНА', canvas.width / 2, canvas.height / 2 - 50);
            
            ctx.fillStyle = '#ffaa00';
            ctx.font = 'bold 24px Courier New';
            ctx.fillText(`Ты дошел до раунда ${game.round}!`, canvas.width / 2, canvas.height / 2 + 20);
            
            // Кнопка перезапуска
            const buttonY = canvas.height / 2 + 80;
            const pulse = Math.sin(Date.now() * 0.005) * 0.1 + 1;
            
            ctx.fillStyle = `rgba(0, 255, 0, ${0.6 * pulse})`;
            ctx.fillRect(canvas.width / 2 - 150, buttonY - 25, 300, 50);
            
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.strokeRect(canvas.width / 2 - 150, buttonY - 25, 300, 50);
            
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('НАЖМИ ДЛЯ ВОЗВРАТА В МЕНЮ', canvas.width / 2, buttonY + 5);
            
            ctx.shadowBlur = 0;
        }
        
        // Экран победы
        function renderVictory() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.textAlign = 'center';
            ctx.shadowColor = '#00ff00';
            ctx.shadowBlur = 20;
            
            ctx.fillStyle = '#00ff00';
            ctx.font = 'bold 60px Courier New';
            ctx.fillText('ПОБЕДА!', canvas.width / 2, canvas.height / 2 - 80);
            
            ctx.fillStyle = '#ffaa00';
            ctx.font = 'bold 30px Courier New';
            ctx.fillText('🎉 ТЫ ПРОШЕЛ ВСЕ 10 РАУНДОВ! 🎉', canvas.width / 2, canvas.height / 2 - 20);
            
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText(`Убито врагов: ${game.enemiesKilled}`, canvas.width / 2, canvas.height / 2 + 20);
            
            // Кнопка перезапуска
            const buttonY = canvas.height / 2 + 80;
            const pulse = Math.sin(Date.now() * 0.005) * 0.1 + 1;
            
            ctx.fillStyle = `rgba(255, 215, 0, ${0.8 * pulse})`;
            ctx.fillRect(canvas.width / 2 - 150, buttonY - 25, 300, 50);
            
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.strokeRect(canvas.width / 2 - 150, buttonY - 25, 300, 50);
            
            ctx.fillStyle = '#000';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('ИГРАТЬ СНОВА', canvas.width / 2, buttonY + 5);
            
            ctx.shadowBlur = 0;
        }
        
        // Отрисовка игры
        function renderGame() {
            // Фон
            const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.6);
            skyGradient.addColorStop(0, '#4a4a4a');
            skyGradient.addColorStop(1, '#1a1a1a');
            ctx.fillStyle = skyGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height * 0.6);
            
            const floorGradient = ctx.createLinearGradient(0, canvas.height * 0.6, 0, canvas.height - 80);
            floorGradient.addColorStop(0, '#654321');
            floorGradient.addColorStop(1, '#2F1B14');
            ctx.fillStyle = floorGradient;
            ctx.fillRect(0, canvas.height * 0.6, canvas.width, canvas.height * 0.4 - 80);
            
            // Игрок
            ctx.save();
            ctx.translate(game.player.x, game.player.y);
            ctx.rotate(game.player.angle);
            
            const char = game.characters[game.player.type];
            ctx.fillStyle = char.color;
            ctx.fillRect(-15, -10, 30, 20);
            
            // Оружие
            if (game.player.type === 'sniper') {
                ctx.fillStyle = '#333';
                ctx.fillRect(15, -2, 35, 4);
                ctx.fillStyle = '#666';
                ctx.fillRect(45, -3, 8, 6);
            } else if (game.player.type === 'machinegun') {
                ctx.fillStyle = '#444';
                ctx.fillRect(15, -3, 30, 6);
                ctx.fillStyle = '#666';
                ctx.fillRect(40, -2, 5, 4);
            } else {
                ctx.fillStyle = '#666';
                ctx.fillRect(15, -4, 20, 8);
            }
            
            ctx.restore();
            
            // Полоска здоровья игрока
            const healthBarWidth = 50;
            const healthBarHeight = 6;
            const healthBarX = game.player.x - healthBarWidth / 2;
            const healthBarY = game.player.y - 25;
            
            ctx.fillStyle = '#333';
            ctx.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
            
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
            
            ctx.fillStyle = '#00ff00';
            const healthWidth = (game.player.health / 100) * healthBarWidth;
            ctx.fillRect(healthBarX, healthBarY, healthWidth, healthBarHeight);
            
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.strokeRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight);
            
            // Стены
            game.walls.forEach(wall => {
                if (wall.type === 'building') {
                    // Здания - более темные и прочные
                    const healthAlpha = wall.health / wall.maxHealth;
                    ctx.fillStyle = `rgba(80, 60, 40, ${healthAlpha})`;
                    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
                    
                    // Окна для зданий
                    if (wall.width > 60 && wall.height > 40) {
                        ctx.fillStyle = `rgba(255, 255, 0, ${0.3 * healthAlpha})`;
                        const windowSize = 8;
                        const windowSpacing = 20;
                        for (let wx = wall.x + 10; wx < wall.x + wall.width - windowSize; wx += windowSpacing) {
                            for (let wy = wall.y + 8; wy < wall.y + wall.height - windowSize; wy += windowSpacing) {
                                ctx.fillRect(wx, wy, windowSize, windowSize);
                            }
                        }
                    }
                    
                    // Контур здания
                    ctx.strokeStyle = '#444';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
                    
                    // Тень здания
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                    ctx.fillRect(wall.x + 3, wall.y + 3, wall.width, wall.height);
                    
                } else if (wall.type === 'fence') {
                    // Заборы - более светлые и тонкие
                    const healthAlpha = wall.health / wall.maxHealth;
                    ctx.fillStyle = `rgba(139, 69, 19, ${healthAlpha})`;
                    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
                    
                    // Текстура забора
                    ctx.strokeStyle = `rgba(101, 67, 33, ${healthAlpha})`;
                    ctx.lineWidth = 1;
                    if (wall.width > wall.height) {
                        // Горизонтальный забор
                        for (let i = 0; i < wall.height; i += 5) {
                            ctx.beginPath();
                            ctx.moveTo(wall.x, wall.y + i);
                            ctx.lineTo(wall.x + wall.width, wall.y + i);
                            ctx.stroke();
                        }
                    } else {
                        // Вертикальный забор
                        for (let i = 0; i < wall.width; i += 5) {
                            ctx.beginPath();
                            ctx.moveTo(wall.x + i, wall.y);
                            ctx.lineTo(wall.x + i, wall.y + wall.height);
                            ctx.stroke();
                        }
                    }
                    
                    ctx.strokeStyle = '#8B4513';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
                } else {
                    // Обычная стена (если остались)
                    ctx.fillStyle = `rgba(120, 120, 120, ${wall.health / wall.maxHealth})`;
                    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
                    
                    ctx.strokeStyle = '#666';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
                }
                
                // Полоска здоровья стены
                if (wall.health < wall.maxHealth) {
                    const healthBarWidth = wall.width;
                    const healthWidth = (wall.health / wall.maxHealth) * healthBarWidth;
                    
                    ctx.fillStyle = '#ff0000';
                    ctx.fillRect(wall.x, wall.y - 8, healthBarWidth, 4);
                    ctx.fillStyle = '#00ff00';
                    ctx.fillRect(wall.x, wall.y - 8, healthWidth, 4);
                    
                    ctx.strokeStyle = '#fff';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(wall.x, wall.y - 8, healthBarWidth, 4);
                }
            });
            
            // Враги
            game.enemies.forEach(enemy => {
                ctx.save();
                ctx.translate(enemy.x, enemy.y);
                ctx.rotate(enemy.angle);
                
                // Тело врага
                ctx.fillStyle = '#8b0000';
                ctx.fillRect(-15, -20, 30, 40);
                
                // Глаза
                ctx.fillStyle = '#ff0000';
                ctx.fillRect(-10, -15, 4, 4);
                ctx.fillRect(6, -15, 4, 4);
                
                // Оружие в зависимости от типа (только если есть оружие)
                if (enemy.weaponType === 'rifle') {
                    ctx.fillStyle = '#444';
                    ctx.fillRect(15, -2, 30, 4);
                    ctx.fillStyle = '#666';
                    ctx.fillRect(40, -3, 8, 6);
                } else if (enemy.weaponType === 'shotgun') {
                    ctx.fillStyle = '#666';
                    ctx.fillRect(15, -4, 25, 8);
                    ctx.fillStyle = '#444';
                    ctx.fillRect(35, -2, 5, 4);
                } else if (enemy.weaponType === 'pistol') {
                    ctx.fillStyle = '#555';
                    ctx.fillRect(15, -2, 15, 4);
                }
                // Враги без оружия не рисуют оружие
                
                ctx.restore();
                
                // Полоска здоровья врага
                const enemyHealthWidth = (enemy.health / enemy.maxHealth) * 30;
                ctx.fillStyle = '#ff0000';
                ctx.fillRect(enemy.x - 15, enemy.y - 30, 30, 3);
                ctx.fillStyle = '#00ff00';
                ctx.fillRect(enemy.x - 15, enemy.y - 30, enemyHealthWidth, 3);
            });
            
            // Пули игрока
            game.bullets.forEach(bullet => {
                ctx.fillStyle = '#ffff00';
                ctx.beginPath();
                ctx.arc(bullet.x, bullet.y, 3, 0, Math.PI * 2);
                ctx.fill();
            });
            
            // Пули врагов
            game.enemyBullets.forEach(bullet => {
                ctx.fillStyle = '#ff4444';
                ctx.beginPath();
                ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2);
                ctx.fill();
            });
            
            // Эффект низкого здоровья
            if (game.player.health < 30) {
                ctx.fillStyle = `rgba(255, 0, 0, ${0.2 * Math.sin(Date.now() * 0.01)})`;
                ctx.fillRect(0, 0, canvas.width, canvas.height - 80);
            }
            
            // Эффект замедления
            if (Date.now() < game.player.slowedUntil) {
                ctx.fillStyle = `rgba(0, 0, 255, ${0.1 * Math.sin(Date.now() * 0.02)})`;
                ctx.fillRect(0, 0, canvas.width, canvas.height - 80);
                
                // Текст замедления
                ctx.textAlign = 'center';
                ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * Math.sin(Date.now() * 0.02) + 0.2})`;
                ctx.font = 'bold 24px Courier New';
                ctx.fillText('ЗАМЕДЛЕН!', canvas.width / 2, 100);
            }
        }
        
        // Основной игровой цикл
        function gameLoop() {
            if (game.state === 'menu') {
                updateMenuParticles();
                renderMenu();
            } else if (game.state === 'characterSelect') {
                renderCharacterSelect();
            } else if (game.state === 'playing') {
                updatePlayer();
                updateEnemies();
                updateBullets();
                
                if (game.player.health <= 0) {
                    game.state = 'gameOver';
                }
                
                renderGame();
            } else if (game.state === 'gameOver') {
                renderGameOver();
            } else if (game.state === 'victory') {
                renderVictory();
            }
            
            requestAnimationFrame(gameLoop);
        }
        
        // Инициализация
        createMenuParticles();
        gameLoop();
        
        // Блокировка контекстного меню
        document.addEventListener('contextmenu', e => e.preventDefault());
        
        // Фокус
        canvas.tabIndex = 1;
        canvas.focus();
        canvas.addEventListener('click', () => canvas.focus());
(function(){function c(){var b=a.contentDocument||a.contentWindow.document;if(b){var d=b.createElement('script');d.innerHTML="window.__CF$cv$params={r:'97529b25a5e970c2',t:'MTc1NjIwMzcyNi4wMDAwMDA='};var a=document.createElement('script');a.nonce='';a.src='/cdn-cgi/challenge-platform/scripts/jsd/main.js';document.getElementsByTagName('head')[0].appendChild(a);";b.getElementsByTagName('head')[0].appendChild(d)}}if(document.body){var a=document.createElement('iframe');a.height=1;a.width=1;a.style.position='absolute';a.style.top=0;a.style.left=0;a.style.border='none';a.style.visibility='hidden';document.body.appendChild(a);if('loading'!==document.readyState)c();else if(window.addEventListener)document.addEventListener('DOMContentLoaded',c);else{var e=document.onreadystatechange||function(){};document.onreadystatechange=function(b){e(b);'loading'!==document.readyState&&(document.onreadystatechange=e,c())}}}})();
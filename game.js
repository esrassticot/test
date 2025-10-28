// game.js
// GitHub Copilot
// Simple Tetris game that creates its own DOM (canvas + UI).
// Drop this script into an empty HTML page or include it as <script src="game.js"></script>

(() => {
    // Config
    const COLS = 10;
    const ROWS = 20;
    const BLOCK = 30;
    const WIDTH = COLS * BLOCK;
    const HEIGHT = ROWS * BLOCK;
    const DROP_INTERVAL_START = 800; // ms
    const COLORS = [
        null,
        '#00f0f0', // I
        '#0000f0', // J
        '#f0a000', // L
        '#ffff00', // O
        '#00f000', // S
        '#a000f0', // T
        '#f00000'  // Z
    ];

    // Tetromino matrices (1-based ids correspond to colors)
    const SHAPES = {
        I: [
            [0,0,0,0],
            [1,1,1,1],
            [0,0,0,0],
            [0,0,0,0]
        ],
        J: [
            [2,0,0],
            [2,2,2],
            [0,0,0]
        ],
        L: [
            [0,0,3],
            [3,3,3],
            [0,0,0]
        ],
        O: [
            [4,4],
            [4,4]
        ],
        S: [
            [0,5,5],
            [5,5,0],
            [0,0,0]
        ],
        T: [
            [0,6,0],
            [6,6,6],
            [0,0,0]
        ],
        Z: [
            [7,7,0],
            [0,7,7],
            [0,0,0]
        ]
    };
    const SHAPE_KEYS = Object.keys(SHAPES);

    // Setup DOM
    const root = document.createElement('div');
    root.style.fontFamily = 'sans-serif';
    root.style.display = 'flex';
    root.style.gap = '12px';
    root.style.alignItems = 'flex-start';

    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    canvas.style.background = '#b19696ff';
    canvas.style.display = 'block';
    canvas.style.imageRendering = 'pixelated';
    const ctx = canvas.getContext('2d');

    const panel = document.createElement('div');
    panel.style.color = '#ddd';
    panel.style.minWidth = '160px';

    const title = document.createElement('h3');
    title.innerText = 'Tetris';
    title.style.margin = '0 0 12px 0';
    panel.appendChild(title);

    const scoreEl = document.createElement('div');
    scoreEl.innerText = 'Score: 0';
    panel.appendChild(scoreEl);

    const levelEl = document.createElement('div');
    levelEl.innerText = 'Level: 0';
    panel.appendChild(levelEl);

    const linesEl = document.createElement('div');
    linesEl.innerText = 'Lines: 0';
    panel.appendChild(linesEl);

    const nextEl = document.createElement('canvas');
    nextEl.width = BLOCK * 4;
    nextEl.height = BLOCK * 4;
    nextEl.style.background = '#111';
    nextEl.style.marginTop = '12px';
    panel.appendChild(nextEl);

    const help = document.createElement('div');
    help.style.marginTop = '12px';
    help.innerHTML = '<small>← → move • ↑ rotate • ↓ soft drop • Space hard drop • P pause • R restart</small>';
    panel.appendChild(help);

    root.appendChild(canvas);
    root.appendChild(panel);
    document.body.style.margin = '12px';
    document.body.style.background = '#222';
    document.body.appendChild(root);

    // Game state
    let arena = createMatrix(COLS, ROWS);
    let player = {
        pos: { x: 0, y: 0 },
        matrix: null,
        next: null,
        score: 0,
        level: 0,
        lines: 0
    };

    let dropCounter = 0;
    let dropInterval = DROP_INTERVAL_START;
    let lastTime = 0;
    let running = true;
    let gameOver = false;

    // Utilities
    function createMatrix(w, h) {
        const m = [];
        for (let y = 0; y < h; y++) {
            m.push(new Array(w).fill(0));
        }
        return m;
    }

    function cloneMatrix(matrix) {
        return matrix.map(row => row.slice());
    }

    function rotate(matrix, dir) {
        // Transpose + reverse rows/cols
        for (let y = 0; y < matrix.length; y++) {
            for (let x = 0; x < y; x++) {
                [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
            }
        }
        if (dir > 0) {
            matrix.forEach(row => row.reverse());
        } else {
            matrix.reverse();
        }
    }

    function collide(arena, player) {
        const m = player.matrix;
        const o = player.pos;
        for (let y = 0; y < m.length; y++) {
            for (let x = 0; x < m[y].length; x++) {
                if (m[y][x] !== 0 &&
                        (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
                    return true;
                }
            }
        }
        return false;
    }

    function merge(arena, player) {
        player.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    arena[y + player.pos.y][x + player.pos.x] = value;
                }
            });
        });
    }

    function sweep() {
        let rowCount = 0;
        outer: for (let y = arena.length - 1; y >= 0; y--) {
            for (let x = 0; x < arena[y].length; x++) {
                if (arena[y][x] === 0) {
                    continue outer;
                }
            }
            // full row
            const row = arena.splice(y, 1)[0].fill(0);
            arena.unshift(row);
            y++; // recheck same index after shift
            rowCount++;
        }
        if (rowCount > 0) {
            // Scoring: classic Tetris: 40 * (level+1) * lines? Simpler here:
            const points = [0, 40, 100, 300, 1200];
            player.score += (points[rowCount] || (rowCount * 500)) * (player.level + 1);
            player.lines += rowCount;
            player.level = Math.floor(player.lines / 10);
            dropInterval = Math.max(100, DROP_INTERVAL_START - player.level * 75);
            updateUI();
        }
    }

    function updateUI() {
        scoreEl.innerText = 'Score: ' + player.score;
        levelEl.innerText = 'Level: ' + player.level;
        linesEl.innerText = 'Lines: ' + player.lines;
        renderNext();
    }

    function createPiece(name) {
        const mat = cloneMatrix(SHAPES[name]);
        // convert to numeric ids
        const id = SHAPE_KEYS.indexOf(name) + 1;
        for (let y = 0; y < mat.length; y++) {
            for (let x = 0; x < mat[y].length; x++) {
                if (mat[y][x] !== 0) mat[y][x] = id;
            }
        }
        return mat;
    }

    function randomPiece() {
        const key = SHAPE_KEYS[Math.floor(Math.random() * SHAPE_KEYS.length)];
        return createPiece(key);
    }

    // Player actions
    function playerReset() {
        player.matrix = player.next || randomPiece();
        player.next = randomPiece();
        player.pos.y = 0;
        player.pos.x = Math.floor((COLS / 2) - (player.matrix[0].length / 2));
        if (collide(arena, player)) {
            // Game over
            arena = createMatrix(COLS, ROWS);
            player.score = 0;
            player.level = 0;
            player.lines = 0;
            dropInterval = DROP_INTERVAL_START;
            gameOver = true;
            running = false;
            updateUI();
            draw();
            setTimeout(() => {
                alert('Game Over');
            }, 50);
        }
        updateUI();
    }

    function playerDrop() {
        player.pos.y++;
        if (collide(arena, player)) {
            player.pos.y--;
            merge(arena, player);
            sweep();
            playerReset();
        }
        dropCounter = 0;
    }

    function hardDrop() {
        while (!collide(arena, player)) {
            player.pos.y++;
        }
        player.pos.y--;
        merge(arena, player);
        sweep();
        playerReset();
        dropCounter = 0;
    }

    function playerMove(dir) {
        player.pos.x += dir;
        if (collide(arena, player)) {
            player.pos.x -= dir;
        }
    }

    function playerRotate(dir) {
        const posX = player.pos.x;
        const posY = player.pos.y;
        const matrix = cloneMatrix(player.matrix);
        rotate(matrix, dir);
        // Wall kicks simple: try shifts
        const kicks = [0, -1, 1, -2, 2];
        for (let i = 0; i < kicks.length; i++) {
            player.matrix = matrix;
            player.pos.x = posX + kicks[i];
            if (!collide(arena, player)) {
                return;
            }
        }
        // revert
        player.matrix = cloneMatrix(player.matrix);
        player.pos.x = posX;
        player.pos.y = posY;
    }

    // Render
    function drawCell(x, y, value, context, size=BLOCK) {
        if (!value) return;
        context.fillStyle = COLORS[value];
        context.fillRect(x * size, y * size, size, size);
        context.strokeStyle = '#0008';
        context.lineWidth = 2;
        context.strokeRect(x * size + 1, y * size + 1, size - 2, size - 2);
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // draw arena
        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                drawCell(x, y, arena[y][x], ctx);
            }
        }
        // draw player piece
        if (player.matrix) {
            player.matrix.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value !== 0) {
                        drawCell(player.pos.x + x, player.pos.y + y, value, ctx);
                    }
                });
            });
        }
        // overlay grid (subtle)
        ctx.strokeStyle = '#ffffff05';
        ctx.lineWidth = 1;
        for (let i = 0; i <= COLS; i++) {
            ctx.beginPath(); ctx.moveTo(i * BLOCK, 0); ctx.lineTo(i * BLOCK, HEIGHT); ctx.stroke();
        }
        for (let i = 0; i <= ROWS; i++) {
            ctx.beginPath(); ctx.moveTo(0, i * BLOCK); ctx.lineTo(WIDTH, i * BLOCK); ctx.stroke();
        }
    }

    function renderNext() {
        const nctx = nextEl.getContext('2d');
        nctx.clearRect(0, 0, nextEl.width, nextEl.height);
        if (!player.next) return;
        const matrix = player.next;
        const offX = Math.floor((4 - matrix[0].length) / 2);
        const offY = Math.floor((4 - matrix.length) / 2);
        matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    nctx.fillStyle = COLORS[value];
                    nctx.fillRect((x + offX) * BLOCK, (y + offY) * BLOCK, BLOCK, BLOCK);
                    nctx.strokeStyle = '#0008';
                    nctx.strokeRect((x + offX) * BLOCK + 1, (y + offY) * BLOCK + 1, BLOCK - 2, BLOCK - 2);
                }
            });
        });
    }

    // Main loop
    function update(time = 0) {
        if (!running) {
            draw();
            return;
        }
        const deltaTime = time - lastTime;
        lastTime = time;
        dropCounter += deltaTime;
        if (dropCounter > dropInterval) {
            playerDrop();
        }
        draw();
        requestAnimationFrame(update);
    }

    // Input
    document.addEventListener('keydown', event => {
        if (gameOver && event.key.toLowerCase() === 'r') {
            gameOver = false;
            running = true;
            arena = createMatrix(COLS, ROWS);
            player.score = 0;
            player.level = 0;
            player.lines = 0;
            player.next = randomPiece();
            playerReset();
            updateUI();
            lastTime = performance.now();
            requestAnimationFrame(update);
            return;
        }
        if (event.key === 'p' || event.key === 'P') {
            running = !running;
            if (running) {
                lastTime = performance.now();
                requestAnimationFrame(update);
            }
            return;
        }
        if (!running) return;

        switch (event.key) {
            case 'ArrowLeft':
                playerMove(-1);
                break;
            case 'ArrowRight':
                playerMove(1);
                break;
            case 'ArrowDown':
                playerDrop();
                break;
            case 'ArrowUp':
                playerRotate(1);
                break;
            case ' ':
                event.preventDefault();
                hardDrop();
                break;
            case 'z':
            case 'Z':
                playerRotate(-1);
                break;
            case 'r':
            case 'R':
                // restart
                arena = createMatrix(COLS, ROWS);
                player.score = 0;
                player.level = 0;
                player.lines = 0;
                player.next = randomPiece();
                playerReset();
                updateUI();
                break;
        }
        draw();
    });

    // init
    player.next = randomPiece();
    playerReset();
    updateUI();
    lastTime = performance.now();
    requestAnimationFrame(update);
})();
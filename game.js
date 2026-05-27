// --- ESTADO DEL JUEGO ---
let gridSize = 4;
let uploadedImages = []; // Guardará las URLs de las imágenes cargadas
let board = [];          // Array lineal representando las casillas (-1: vacío, 0-N: índice imagen)
let fixedCells = [];     // Guarda booleanos de qué casillas son fijas de inicio

// --- ELEMENTOS DEL DOM ---
const screens = {
    welcome: document.getElementById('screen-welcome'),
    selection: document.getElementById('screen-selection'),
    game: document.getElementById('screen-game')
};

const inputsContainer = document.getElementById('image-inputs');
const gridContainer = document.getElementById('sudoku-grid');
const statusButton = document.getElementById('status-button');

// --- NAVEGACIÓN ---
function showScreen(screenKey) {
    Object.values(screens).forEach(screen => screen.classList.add('hidden'));
    screens[screenKey].classList.remove('hidden');
}

document.getElementById('btn-continue').addEventListener('click', () => {
    updateImageInputs();
    showScreen('selection');
});

document.getElementById('btn-back-welcome').addEventListener('click', () => showScreen('welcome'));
document.getElementById('btn-back-selection').addEventListener('click', () => showScreen('selection'));

// --- CAMBIO DE TAMAÑO E INPUTS DINÁMICOS ---
document.getElementsByName('grid-size').forEach(radio => {
    radio.addEventListener('change', (e) => {
        gridSize = parseInt(e.target.value);
        updateImageInputs();
    });
});

function updateImageInputs() {
    inputsContainer.innerHTML = '';
    for (let i = 0; i < gridSize; i++) {
        const div = document.createElement('div');
        div.innerHTML = `<label style="font-size:0.9rem; font-weight:normal;">Imagen ${i + 1}:</label>
                         <input type="file" class="img-file" accept="image/*" required>`;
        inputsContainer.appendChild(div);
    }
}

// --- LOGICA DE INICIO DE JUEGO ---
document.getElementById('btn-start-game').addEventListener('click', () => {
    const fileInputs = document.querySelectorAll('.img-file');
    uploadedImages = [];

    // Validar que se hayan subido todas las imágenes
    for (let input of fileInputs) {
        if (!input.files[0]) {
            alert('Por favor, sube todas las imágenes requeridas antes de iniciar.');
            return;
        }
        // Crea una URL temporal local para mostrar la imagen en el <img> nativo
        uploadedImages.push(URL.createObjectURL(input.files[0]));
    }

    initGame();
});

function initGame() {
    const totalCells = gridSize * gridSize;
    board = Array(totalCells).fill(-1);
    fixedCells = Array(totalCells).fill(false);

    // Seleccionar 2 casillas aleatorias diferentes para mostrar al inicio
    let pos1 = Math.floor(Math.random() * totalCells);
    let pos2 = Math.floor(Math.random() * totalCells);
    while (pos1 === pos2) {
        pos2 = Math.floor(Math.random() * totalCells);
    }

    // Seleccionar 2 imágenes aleatorias diferentes para evitar problemas iniciales
    let img1 = Math.floor(Math.random() * gridSize);
    let img2 = Math.floor(Math.random() * gridSize);
    while (img1 === img2) {
        img2 = Math.floor(Math.random() * gridSize);
    }

    board[pos1] = img1;
    fixedCells[pos1] = true;
    board[pos2] = img2;
    fixedCells[pos2] = true;

    renderGrid();
    checkSudokuResult();
    showScreen('game');
}

// --- RENDERIZADO DEL TABLERO ---
function renderGrid() {
    gridContainer.innerHTML = '';
    // Pasamos el tamaño al CSS Grid para que auto-ajuste las columnas
    gridContainer.style.setProperty('--grid-size', gridSize);

    for (let i = 0; i < gridSize * gridSize; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        if (fixedCells[i]) cell.classList.add('fixed');

        // Renderizar imagen si la casilla no está vacía (-1)
        if (board[i] !== -1) {
            const img = document.createElement('img');
            img.src = uploadedImages[board[i]];
            cell.appendChild(img);
        }

        // Evento click para cambiar de imagen en bucle (solo si no es fija)
        if (!fixedCells[i]) {
            cell.addEventListener('click', () => {
                // Secuencia cíclica: -1 (vacío) -> 0 -> 1 -> 2 -> ... -> Tamaño-1 -> -1
                board[i] = (board[i] + 2) % (gridSize + 1) - 1;
                renderGrid();
                checkSudokuResult();
            });
        }

        gridContainer.appendChild(cell);
    }
}

// --- COMPROBACIÓN REGLAS SUDOKU ---
function checkSudokuResult() {
    let isValid = true;

    // 1. Comprobar que no haya casillas vacías
    if (board.includes(-1)) {
        isValid = false;
    } else {
        // 2. Validar Filas
        for (let row = 0; row < gridSize; row++) {
            let rowSet = new Set();
            for (let col = 0; col < gridSize; col++) {
                let val = board[row * gridSize + col];
                if (rowSet.has(val)) isValid = false;
                rowSet.add(val);
            }
        }

        // 3. Validar Columnas
        for (let col = 0; col < gridSize; col++) {
            let colSet = new Set();
            for (let row = 0; row < gridSize; row++) {
                let val = board[row * gridSize + col];
                if (colSet.has(val)) isValid = false;
                colSet.add(val);
            }
        }
    }

    // Actualizar UI del botón de estado
    if (isValid) {
        statusButton.textContent = "BIEN HECHO";
        statusButton.classList.add('success');
    } else {
        statusButton.textContent = "SIGUE PROBANDO";
        statusButton.classList.remove('success');
    }
}
const stages = [
    {
        pieces: [
            { shape: 'triangle', target: [23, 30, 0], start: [18, 78, 45] },
            { shape: 'square', target: [49, 25, 45], start: [42, 82, 0] },
            { shape: 'diamond', target: [75, 30, 0], start: [67, 78, 90] },
            { shape: 'parallelogram', target: [35, 66, 0], start: [82, 78, 135] },
            { shape: 'hexagon', target: [65, 66, 0], start: [55, 82, 180] }
        ]
    },
    {
        pieces: [
            { shape: 'triangle', target: [22, 26, 45], start: [76, 82, 180] },
            { shape: 'square', target: [50, 25, 0], start: [19, 82, 90] },
            { shape: 'diamond', target: [78, 29, 45], start: [48, 82, 225] },
            { shape: 'parallelogram', target: [29, 66, 90], start: [82, 80, 270] },
            { shape: 'hexagon', target: [65, 67, 45], start: [58, 80, 315] }
        ]
    },
    {
        pieces: [
            { shape: 'triangle', target: [25, 29, 90], start: [45, 82, 225] },
            { shape: 'square', target: [51, 25, 45], start: [80, 80, 180] },
            { shape: 'diamond', target: [76, 30, 90], start: [20, 80, 270] },
            { shape: 'parallelogram', target: [35, 68, 45], start: [67, 82, 0] },
            { shape: 'hexagon', target: [66, 66, 90], start: [32, 82, 135] }
        ]
    }
];

const board = document.getElementById('board');
const targetArea = document.getElementById('target-area');
const pieceArea = document.getElementById('piece-area');
const stageElement = document.getElementById('stage');
const piecesElement = document.getElementById('pieces');
const messageElement = document.getElementById('message');
const rotateButton = document.getElementById('rotate-button');
const nextButton = document.getElementById('next-button');
const resetButton = document.getElementById('reset-button');
let stageIndex = 0;
let pieces = [];
let selectedPiece = null;
let placedCount = 0;
let completed = false;
let draggingPiece = null;
let activePointerId = null;

function createPieces() {
    pieces = stages[stageIndex].pieces.map((piece, index) => ({ ...piece, index, position: [...piece.start], rotation: piece.start[2], placed: false }));
    placedCount = 0;
    selectedPiece = null;
    completed = false;
}

function renderTargets() {
    targetArea.innerHTML = '';
    stages[stageIndex].pieces.forEach((piece) => {
        const target = document.createElement('div');
        target.className = `target ${piece.shape}`;
        target.style.left = `${piece.target[0]}%`;
        target.style.top = `${piece.target[1]}%`;
        target.style.transform = `translate(-50%, -50%) rotate(${piece.target[2]}deg)`;
        target.setAttribute('aria-hidden', 'true');
        targetArea.appendChild(target);
    });
}

function renderPieces() {
    pieceArea.innerHTML = '';
    pieces.forEach((piece) => {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = `piece ${piece.shape}${piece.placed ? ' placed' : ''}${selectedPiece === piece.index ? ' selected' : ''}`;
        element.style.left = `${piece.position[0]}%`;
        element.style.top = `${piece.position[1]}%`;
        element.style.transform = `translate(-50%, -50%) rotate(${piece.rotation}deg)`;
        element.setAttribute('aria-label', `${piece.shape}のピース`);
        if (!piece.placed) {
            element.addEventListener('pointerdown', (event) => startDrag(event, piece.index));
            element.addEventListener('dblclick', () => rotatePiece(piece.index));
        }
        pieceArea.appendChild(element);
    });
}

function render() {
    renderTargets();
    renderPieces();
    stageElement.textContent = `${stageIndex + 1} / ${stages.length}`;
    piecesElement.textContent = `${placedCount} / ${pieces.length}`;
    rotateButton.disabled = selectedPiece === null || pieces[selectedPiece]?.placed || completed;
}

function getBoardPosition(event) {
    const bounds = board.getBoundingClientRect();
    return [((event.clientX - bounds.left) / bounds.width) * 100, ((event.clientY - bounds.top) / bounds.height) * 100];
}

function startDrag(event, index) {
    if (completed || pieces[index].placed) return;
    selectedPiece = index;
    draggingPiece = index;
    activePointerId = event.pointerId;
    board.setPointerCapture(event.pointerId);
    event.preventDefault();
    render();
}

function movePiece(event) {
    if (event.pointerId !== activePointerId || draggingPiece === null) return;
    pieces[draggingPiece].position = getBoardPosition(event);
    renderPieces();
}

function endDrag(event) {
    if (event.pointerId !== activePointerId || draggingPiece === null) return;
    const index = draggingPiece;
    board.releasePointerCapture?.(event.pointerId);
    draggingPiece = null;
    activePointerId = null;
    checkPlacement(index);
}

function isRotationMatch(piece, target) {
    const rotationalSymmetry = {
        triangle: 120,
        square: 90,
        diamond: 90,
        parallelogram: 180,
        hexagon: 60
    }[piece.shape];
    const normalized = ((piece.rotation - target[2]) % rotationalSymmetry + rotationalSymmetry) % rotationalSymmetry;
    const nearestEquivalent = Math.min(normalized, rotationalSymmetry - normalized);
    return nearestEquivalent <= 18;
}

function checkPlacement(index) {
    const piece = pieces[index];
    const target = piece.target;
    const closeEnough = Math.hypot(piece.position[0] - target[0], piece.position[1] - target[1]) < 14;
    const correctAngle = isRotationMatch(piece, target);
    if (closeEnough && correctAngle) {
        piece.position = [...target];
        piece.rotation = target[2];
        piece.placed = true;
        placedCount += 1;
        selectedPiece = null;
        messageElement.textContent = placedCount === pieces.length ? '完成！次の形を組み立てよう。' : 'ぴったりです。残りの影も埋めましょう。';
        if (placedCount === pieces.length) {
            completed = true;
            nextButton.hidden = stageIndex === stages.length - 1;
            if (stageIndex === stages.length - 1) messageElement.textContent = '全ステージクリア！形の記憶が完成しました。';
        }
    } else {
        messageElement.textContent = correctAngle ? 'もう少し影の中心へ。' : '位置は近いです。向きをもう少し合わせてください。';
    }
    render();
}

function rotatePiece(index) {
    if (pieces[index].placed || completed) return;
    selectedPiece = index;
    pieces[index].rotation = (pieces[index].rotation + 45) % 360;
    messageElement.textContent = '向きを変えました。影に合わせてみましょう。';
    render();
}

function resetStage() {
    createPieces();
    nextButton.hidden = true;
    messageElement.textContent = 'ピースをドラッグして影に合わせてください。';
    render();
}

rotateButton.addEventListener('click', () => {
    if (selectedPiece !== null) rotatePiece(selectedPiece);
});
board.addEventListener('pointermove', movePiece);
board.addEventListener('pointerup', endDrag);
board.addEventListener('pointercancel', endDrag);
resetButton.addEventListener('click', resetStage);
nextButton.addEventListener('click', () => {
    if (stageIndex < stages.length - 1) {
        stageIndex += 1;
        resetStage();
    }
});

resetStage();

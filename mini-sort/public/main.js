const CAPACITY = 4;
const COLORS = [
    { name: 'coral', label: '珊瑚' },
    { name: 'sky', label: '空' },
    { name: 'mint', label: 'ミント' },
    { name: 'sun', label: '陽' },
    { name: 'violet', label: '菫' }
];

const board = document.getElementById('board');
const movesElement = document.getElementById('moves');
const bestElement = document.getElementById('best');
const messageElement = document.getElementById('message');
const undoButton = document.getElementById('undo-button');
let tubes = [];
let selectedTube = null;
let moveCount = 0;
let history = [];
let bestScore = Number(localStorage.getItem('mini-sort-best')) || null;

function shuffled(values) {
    return [...values].sort(() => Math.random() - 0.5);
}

function createPuzzle() {
    const colors = COLORS.flatMap((color) => Array(CAPACITY).fill(color.name));
    let nextPuzzle = [];
    do {
        nextPuzzle = [];
        const mixed = shuffled(colors);
        for (let index = 0; index < COLORS.length; index += 1) {
            nextPuzzle.push(mixed.slice(index * CAPACITY, (index + 1) * CAPACITY));
        }
        nextPuzzle.push([], []);
    } while (nextPuzzle.some((tube) => tube.length === CAPACITY && tube.every((color) => color === tube[0])));
    return nextPuzzle;
}

function getTopRun(tube) {
    if (!tube.length) return 0;
    const topColor = tube[tube.length - 1];
    let count = 0;
    for (let index = tube.length - 1; index >= 0 && tube[index] === topColor; index -= 1) count += 1;
    return count;
}

function canPour(from, to) {
    if (!tubes[from].length || from === to || tubes[to].length === CAPACITY) return false;
    return !tubes[to].length || tubes[to][tubes[to].length - 1] === tubes[from][tubes[from].length - 1];
}

function isSolved() {
    return tubes.every((tube) => tube.length === 0 || (tube.length === CAPACITY && tube.every((color) => color === tube[0])));
}

function saveHistory() {
    history.push(tubes.map((tube) => [...tube]));
    if (history.length > 50) history.shift();
}

function render() {
    board.innerHTML = '';
    tubes.forEach((tube, tubeIndex) => {
        const tubeButton = document.createElement('button');
        tubeButton.type = 'button';
        tubeButton.className = `tube${selectedTube === tubeIndex ? ' selected' : ''}`;
        tubeButton.setAttribute('aria-label', `試験管 ${tubeIndex + 1}`);
        tubeButton.addEventListener('click', () => selectTube(tubeIndex));

        for (let slot = 0; slot < CAPACITY; slot += 1) {
            const liquid = document.createElement('span');
            const color = tube[slot];
            liquid.className = `liquid${color ? ` ${color}` : ''}`;
            liquid.style.setProperty('--level', slot + 1);
            if (color) liquid.title = COLORS.find((item) => item.name === color).label;
            tubeButton.appendChild(liquid);
        }

        const tubeLabel = document.createElement('small');
        tubeLabel.textContent = String(tubeIndex + 1).padStart(2, '0');
        tubeButton.appendChild(tubeLabel);
        board.appendChild(tubeButton);
    });

    movesElement.textContent = moveCount;
    bestElement.textContent = bestScore || '--';
    undoButton.disabled = history.length === 0;
}

function selectTube(index) {
    if (selectedTube === null) {
        if (!tubes[index].length) {
            messageElement.textContent = '色水の入った試験管を選んでください。';
            return;
        }
        selectedTube = index;
        messageElement.textContent = '注ぎ先の試験管を選んでください。';
        render();
        return;
    }

    if (selectedTube === index) {
        selectedTube = null;
        messageElement.textContent = '試験管を選んで、色水を注ごう。';
        render();
        return;
    }

    if (!canPour(selectedTube, index)) {
        messageElement.textContent = '同じ色の上か、空の試験管にだけ注げます。';
        return;
    }

    const from = selectedTube;
    const amount = Math.min(getTopRun(tubes[from]), CAPACITY - tubes[index].length);
    saveHistory();
    for (let count = 0; count < amount; count += 1) tubes[index].push(tubes[from].pop());
    moveCount += 1;
    selectedTube = null;

    if (isSolved()) {
        if (!bestScore || moveCount < bestScore) {
            bestScore = moveCount;
            localStorage.setItem('mini-sort-best', String(bestScore));
        }
        messageElement.textContent = `完成！ ${moveCount}手で色が揃いました。`;
    } else {
        messageElement.textContent = 'いい一手。次の色を整理しよう。';
    }
    render();
}

function resetPuzzle() {
    tubes = createPuzzle();
    selectedTube = null;
    moveCount = 0;
    history = [];
    messageElement.textContent = '試験管を選んで、色水を注ごう。';
    render();
}

undoButton.addEventListener('click', () => {
    if (!history.length) return;
    tubes = history.pop();
    moveCount = Math.max(0, moveCount - 1);
    selectedTube = null;
    messageElement.textContent = '一手戻しました。';
    render();
});
document.getElementById('reset-button').addEventListener('click', resetPuzzle);
document.getElementById('new-button').addEventListener('click', resetPuzzle);

resetPuzzle();

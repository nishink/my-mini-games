const stages = [
    {
        nodes: [{ x: 18, y: 25 }, { x: 50, y: 14 }, { x: 82, y: 27 }, { x: 70, y: 70 }, { x: 30, y: 78 }],
        edges: [[0, 2], [2, 4], [4, 1], [1, 3], [0, 1], [2, 3]]
    },
    {
        nodes: [{ x: 15, y: 20 }, { x: 44, y: 12 }, { x: 79, y: 22 }, { x: 88, y: 58 }, { x: 63, y: 84 }, { x: 30, y: 79 }, { x: 12, y: 52 }],
        edges: [[0, 3], [3, 1], [1, 5], [5, 2], [2, 6], [6, 4], [0, 1], [3, 5], [1, 2], [5, 6], [2, 4]]
    },
    {
        nodes: [{ x: 12, y: 18 }, { x: 35, y: 10 }, { x: 64, y: 16 }, { x: 88, y: 30 }, { x: 80, y: 65 }, { x: 60, y: 88 }, { x: 33, y: 82 }, { x: 12, y: 65 }, { x: 47, y: 48 }],
        edges: [[0, 4], [4, 1], [1, 6], [6, 2], [2, 7], [7, 3], [3, 8], [8, 5], [0, 1], [4, 6], [1, 2], [6, 7], [2, 3], [7, 8]]
    }
];

const board = document.getElementById('board');
const edgeLayer = document.getElementById('edges');
const nodeLayer = document.getElementById('nodes');
const stageElement = document.getElementById('stage');
const pointsElement = document.getElementById('points');
const messageElement = document.getElementById('message');
const undoButton = document.getElementById('undo-button');
const nextButton = document.getElementById('next-button');
const resetButton = document.getElementById('reset-button');
let stageIndex = 0;
let route = [];
let completed = false;

function hasEdge(from, to) {
    return stages[stageIndex].edges.some(([left, right]) => (left === from && right === to) || (left === to && right === from));
}

function drawLine(from, to, className) {
    const source = stages[stageIndex].nodes[from];
    const target = stages[stageIndex].nodes[to];
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', `${source.x}%`);
    line.setAttribute('y1', `${source.y}%`);
    line.setAttribute('x2', `${target.x}%`);
    line.setAttribute('y2', `${target.y}%`);
    line.setAttribute('class', className);
    edgeLayer.appendChild(line);
}

function render() {
    const stage = stages[stageIndex];
    edgeLayer.innerHTML = '';
    nodeLayer.innerHTML = '';
    stage.edges.forEach(([from, to]) => drawLine(from, to, 'available-edge'));
    for (let index = 1; index < route.length; index += 1) drawLine(route[index - 1], route[index], 'route-edge');

    stage.nodes.forEach((node, index) => {
        const point = document.createElement('button');
        point.type = 'button';
        point.className = `point${route.includes(index) ? ' visited' : ''}${route[route.length - 1] === index ? ' current' : ''}`;
        point.style.left = `${node.x}%`;
        point.style.top = `${node.y}%`;
        point.setAttribute('aria-label', '接続ポイント');
        point.addEventListener('click', () => choosePoint(index));
        nodeLayer.appendChild(point);
    });

    stageElement.textContent = `${stageIndex + 1} / ${stages.length}`;
    pointsElement.textContent = `${route.length} / ${stage.nodes.length}`;
    undoButton.disabled = route.length === 0 || completed;
}

function choosePoint(index) {
    if (completed) return;
    if (route.length === 0) {
        route = [index];
        messageElement.textContent = '次は線で繋がった点を選んでください。';
        render();
        return;
    }
    const current = route[route.length - 1];
    if (route.includes(index)) {
        messageElement.textContent = 'その点はもう通過しています。';
        return;
    }
    if (!hasEdge(current, index)) {
        messageElement.textContent = 'その点へは線が繋がっていません。';
        return;
    }

    route.push(index);
    if (route.length === stages[stageIndex].nodes.length) {
        completed = true;
        messageElement.textContent = stageIndex === stages.length - 1 ? '全ステージクリア！見事な一筆です。' : 'クリア！次の形も一筆で繋ごう。';
        nextButton.hidden = stageIndex === stages.length - 1;
    } else {
        messageElement.textContent = '順調です。そのまま全ての点を巡りましょう。';
    }
    render();
}

function resetStage() {
    route = [];
    completed = false;
    nextButton.hidden = true;
    messageElement.textContent = '好きな点から始めてください。';
    render();
}

undoButton.addEventListener('click', () => {
    if (route.length === 0 || completed) return;
    route.pop();
    messageElement.textContent = '一つ前の点に戻りました。';
    render();
});
resetButton.addEventListener('click', resetStage);
nextButton.addEventListener('click', () => {
    if (stageIndex >= stages.length - 1) return;
    stageIndex += 1;
    resetStage();
});

resetStage();

type Tile = '#' | '.' | 'F' | '7' | 'J' | 'L' | '|' | '-';
type TilesMap = Tile[][];

type Direction = [-1 |0 | 1, -1 | 0 | 1];

export const processData = (data: Buffer): TilesMap => {
    return data.toString().split('\n').map((line: string) => line.split('') as Tile[]);
};

const PIPE_DIRECTIONS: Partial<Record<Tile, Direction[]>> = {
    '|': [[-1, 0], [1, 0]],
    '-': [[0, -1], [0, 1]],
    'F': [[0, 1], [1, 0]],
    '7': [[0, -1], [1, 0]],
    'L': [[-1, 0], [0, 1]],
    'J': [[-1, 0], [0, -1]],
};

const findChainEnd = (from: [number, number], pipe: [number, number], deductedTilesMap: TilesMap): [number, number] => {
    let previous = from;
    let current = pipe;

    while (deductedTilesMap[current[0]][current[1]] !== '.') {
        const [a, b] = PIPE_DIRECTIONS[deductedTilesMap[current[0]][current[1]]]!.map(([dx, dy]): [number, number] => [current[0] + dx, current[1] + dy]);
        const next = a[0] === previous[0] && a[1] === previous[1] ? b : a;

        previous = current;
        current = next;
    }

    return current;
};

const getTile = (t: [number,number], a: [number, number], b: [number,number], deductedTilesMap: TilesMap): Tile => {
    const isTop = (t[0] === a[0] + 1 && t[1] === a[1]) || (t[0] === b[0] + 1 && t[1] === b[1]);
    const isRight = (t[0] === a[0] && t[1] === a[1] - 1) || (t[0] === b[0] && t[1] === b[1] - 1);
    const isBottom = (t[0] === a[0] - 1 && t[1] === a[1]) || (t[0] === b[0] - 1 && t[1] === b[1]);
    const isLeft = (t[0] === a[0] && t[1] === a[1] + 1) || (t[0] === b[0] && t[1] === b[1] + 1);

    if (isTop && isBottom) {
        return '|';
    }

    if (isLeft && isRight) {
        return '-';
    }

    if (isTop && isRight) {
        return 'L';
    }

    if (isRight && isBottom) {
        return 'F';
    }

    if (isBottom && isLeft) {
        return '7';
    }

    if (isLeft && isTop) {
        return 'J';
    }

    return '.';
}

const deductTile = (x: number, y: number, deductedTilesMap: TilesMap, damagedLeft: number): Tile | null => {
    const directions: Direction[] = [[-1, 0], [0, 1], [1, 0], [0, -1]]
    const damagedNeighbors: [number,number][] = [];
    const otherNeighbors: [number,number][] = [];
    for (const d of directions) {
        const neighbor: [number, number] = [x + d[0], y + d[1]];

        // Neighbor in not in the map
        if (neighbor[0] < 0 || neighbor[0] >= deductedTilesMap.length || neighbor[1] < 0 || neighbor[1] >= deductedTilesMap[0].length) {
            continue;
        }

        // path cannot go throught obstruction
        if (deductedTilesMap[neighbor[0]][neighbor[1]] === '#') {
            continue;
        }

        // when left / right neighbor is | pipe, it cannot be connected
        if (d[0] === 0 && deductedTilesMap[neighbor[0]][neighbor[1]] === '|') {
            continue;
        }

        // when top / bottom neighbor is - pipe, it cannot be connected
        if (d[1] === 0 && deductedTilesMap[neighbor[0]][neighbor[1]] === '-') {
            continue;
        }

        // when top neighbor is L or J, it cannot be connected
        if (d[0] === -1 && d[1] === 0 && (deductedTilesMap[neighbor[0]][neighbor[1]] === 'L' || deductedTilesMap[neighbor[0]][neighbor[1]] === 'J')) {
            continue;
        }

        // when right neighbor is L or F, it cannot be connected
        if (d[0] === 0 && d[1] === 1 && (deductedTilesMap[neighbor[0]][neighbor[1]] === 'L' || deductedTilesMap[neighbor[0]][neighbor[1]] === 'F')) {
            continue;
        }

        // when bottom neighbor is 7 or F, it cannot be connected
        if (d[0] === 1 && d[1] === 0 && (deductedTilesMap[neighbor[0]][neighbor[1]] === '7' || deductedTilesMap[neighbor[0]][neighbor[1]] === 'F')) {
            continue;
        }

        // when left neighbor is 7 or J, it cannot be connected
        if (d[0] === 0 && d[1] === -1 && (deductedTilesMap[neighbor[0]][neighbor[1]] === '7' || deductedTilesMap[neighbor[0]][neighbor[1]] === 'J')) {
            continue;
        }

        
        if (deductedTilesMap[neighbor[0]][neighbor[1]] === '.') {
            damagedNeighbors.push(neighbor);
        } else {
            otherNeighbors.push(neighbor);
        }
    }

    if (otherNeighbors.length === 1 && damagedLeft > 2) {
        const [endX, endY] = findChainEnd([x, y], otherNeighbors[0], deductedTilesMap);
        const endIndex = damagedNeighbors.findIndex(([nx, ny]) => nx === endX && ny === endY);

        if (endIndex !== -1) {
            damagedNeighbors.splice(endIndex, 1);
        }
    }

    if (otherNeighbors.length === 1 && damagedNeighbors.length === 1) {
        return getTile([x, y], otherNeighbors[0], damagedNeighbors[0], deductedTilesMap);
    }

    if (otherNeighbors.length === 2) {
        return getTile([x, y], otherNeighbors[0], otherNeighbors[1], deductedTilesMap);
    }

    if (otherNeighbors.length === 0 && damagedNeighbors.length === 2) {
        return getTile([x, y], damagedNeighbors[0], damagedNeighbors[1], deductedTilesMap);
    }

    return '.'
}

const deductTiles = (map: TilesMap): TilesMap => {
    const deductedTilesMap: TilesMap = [];
    const queue: [number, number][] = [];
    for(let i=0; i < map.length; i++) {
        deductedTilesMap.push([]);
        for(let j=0; j < map[0].length; j++) {
            if (map[i][j] === '.') {
                queue.push([i, j]);
            }
            deductedTilesMap[i].push(map[i][j]);
        }
    }

    let damagedLeft = queue.length;
    let backToQueueCounter = 0;
    while(queue.length > 0 && backToQueueCounter < queue.length) {
        const currentDamagedTile = queue.shift();

        if (currentDamagedTile === undefined) {
            continue;
        }

        const [x, y] =  currentDamagedTile;
        const tile = deductTile(x, y, deductedTilesMap, damagedLeft);

        if (tile === null) {
            continue;
        }

        deductedTilesMap[x][y] = tile;

        if (tile === '.') {
            backToQueueCounter += 1;
            queue.push(currentDamagedTile);
        } else {
            backToQueueCounter = 0;
            damagedLeft -= 1;
        }
    }

    return deductedTilesMap;
}

const getTileMicroseconds = (tile: Tile): number => {
    switch(tile) {
        case '|': return 2;
        case '-': return 3;
        case 'F': return 5;
        case '7': return 7;
        case 'L': return 11;
        case 'J': return 13;
        default: return 0;
    }
}

const countTime = (map: TilesMap): number => {
    let time = 0;

    for(let i = 0; i < map.length; i += 1) {
        for(let j = 0; j < map[0].length; j += 1) {
            const positionCoeficient = 1 + i + (1000 * j);

            time += getTileMicroseconds(map[i][j]) * positionCoeficient
        }
    }

    return time;
}

export const solution = (map: TilesMap): number => {
    return countTime(deductTiles(map));
};

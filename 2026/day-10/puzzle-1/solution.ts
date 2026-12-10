type Tile = '#' | '.' | '@' | 'S';
type Region = Tile[][];
type Input = Region[];
type Coordinates = [number, number];
type Direction = [-1 | 0 | 1, -1 | 0 | 1 ];

export const processData = (data: Buffer): Input => {
    return data.toString().split('\n\n').map((region: string) => {
        return region.split('\n').map((line) => line.split('') as Tile[])
    });
};

type QueueItem = { tile: Coordinates; path: Coordinates[] };

const ALL_DIRECTIONS: Direction[] = [[-1, 0], [0, 1], [1, 0], [0, -1]];

const findNearestShelter = (start: Coordinates, region: Region): number => {
    const queue: QueueItem[] = [{ tile: start, path: [start] }];

    let minPathLength = Infinity;
    const visited: Set<string> = new Set();
    while (queue.length > 0) {
        const currentItem = queue.shift();

        if (currentItem === undefined) {
            continue;
        }

        const { tile: currentTile, path } = currentItem;
        const currentTileString = `${currentTile[0]},${currentTile[1]}}`;

        if (visited.has(currentTileString)) {
            continue;
        }

        if (path.length >= minPathLength) {
            continue;
        }

        if (region[currentTile[0]][currentTile[1]] === 'S') {
            // Substract start tile
            minPathLength = path.length - 1;

            continue;
        }

        visited.add(currentTileString);

        for (const d of ALL_DIRECTIONS) {
            const neighbor: Coordinates = [currentTile[0] + d[0], currentTile[1] + d[1]];
            
            if (neighbor[0] < 0 || neighbor[0] >= region.length || neighbor[1] < 0 || neighbor[1] >= region[0].length) {
                continue;
            }

            if (region[neighbor[0]][neighbor[1]] === '#') {
                continue;
            }

            const nextPath = [...path, neighbor ];

            queue.push({ tile: neighbor, path: nextPath });
        }
    }

    return minPathLength;
}

const findRobots = (region: Region): Coordinates[] => {
    const robots: Coordinates[] = [];

    for (let i = 0; i < region.length; i += 1) {
        for (let j = 0; j < region[0].length; j += 1) {
            if (region[i][j] === '@') {
                robots.push([i, j]);
            }
        }
    }

    return robots;
}

const processRegion = (region: Region): number => {
    const robots = findRobots(region);

    let instructionCounter = 0;

    for(let i = 0; i < robots.length; i += 1) {
        instructionCounter += findNearestShelter(robots[i], region);
    }

    return instructionCounter;
}

export const solution = (input: Input): number => {
    let result = 1;

    for (let i = 0; i < input.length; i += 1) {        
        result *= processRegion(input[i]);
    }

    return result;
};

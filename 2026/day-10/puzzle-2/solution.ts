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

const ALL_DIRECTIONS: Direction[] = [[-1, 0], [0, 1], [1, 0], [0, -1]];

type QueueItemShelter = { tile: Coordinates; pathLength: number };

const findShelters = (region: Region): Coordinates[] => {
    const shelters: Coordinates[] = [];

    for (let i = 0; i < region.length; i += 1) {
        for (let j = 0; j < region[0].length; j += 1) {
            if (region[i][j] === 'S') {
                shelters.push([i, j]);
            }
        }
    }

    return shelters;
}

const getDistancesFromShelters = (shelters: Coordinates[], region: Region): number[][] => {
    const distances: number[][] = region.map((row) => row.map(() => Infinity));
    const queue: QueueItemShelter[] = shelters.map((shelter) => ({ tile: shelter, pathLength: 0 }));

    for (const shelter of shelters) {
        distances[shelter[0]][shelter[1]] = 0;
    }

    while (queue.length > 0) {
        const currentItem = queue.shift();

        if (currentItem === undefined) {
            continue;
        }

        const { tile: currentTile, pathLength } = currentItem;

        for (const d of ALL_DIRECTIONS) {
            const neighbor: Coordinates = [currentTile[0] + d[0], currentTile[1] + d[1]];

            if (neighbor[0] < 0 || neighbor[0] >= region.length || neighbor[1] < 0 || neighbor[1] >= region[0].length) {
                continue;
            }

            if (region[neighbor[0]][neighbor[1]] === '#') {
                continue;
            }

            if (distances[neighbor[0]][neighbor[1]] !== Infinity) {
                continue;
            }

            distances[neighbor[0]][neighbor[1]] = pathLength + 1;
            queue.push({ tile: neighbor, pathLength: pathLength + 1 });
        }
    }

    return distances;
}

const getEstimate = (tiles: Coordinates[], distances: number[][]): number => {
    return Math.max(...tiles.map((tile) => distances[tile[0]][tile[1]]));
}

type QueueItem = { tiles: Coordinates[]; pathLength: number };

const getQueueItemString = (tiles: Coordinates[]): string => {
    return tiles.map((t) => `${t[0]},${t[1]}`).join(';');
}

const allAreInShelter = (tiles: Coordinates[], region: Region): boolean => {
    return tiles.every((tile) => region[tile[0]][tile[1]] === 'S');
}

const findSheltersByBroadcasting = (starts: Coordinates[], region: Region): number => {
    const shelters = findShelters(region);
    const distances = getDistancesFromShelters(shelters, region);

    let limit = getEstimate(starts, distances);

    while (true) {
        const queue: QueueItem[] = [{ tiles: starts.map((s) => s), pathLength: 0 }];

        const visited: Set<string> = new Set();
        while (queue.length > 0) {
            const currentItem = queue.shift();

            if (currentItem === undefined) {
                continue;
            }

            const { tiles: currentTiles, pathLength } = currentItem;
            const currentTilesString = getQueueItemString(currentTiles);

            if (visited.has(currentTilesString)) {
                continue;
            }

            if (allAreInShelter(currentTiles, region)) {
                return pathLength;
            }

            visited.add(currentTilesString);

            for (const d of ALL_DIRECTIONS) {
                const neighbors: Coordinates[] = currentTiles.map((t) => [t[0] + d[0], t[1] + d[1]]);

                const checkedNeighbors = neighbors.map((n, index) => {
                    if (n[0] < 0 || n[0] >= region.length || n[1] < 0 || n[1] >= region[0].length) {
                        return currentTiles[index];
                    }

                    if (region[n[0]][n[1]] === '#') {
                        return currentTiles[index];
                    }

                    return n;
                });

                if (
                    (currentTilesString !== getQueueItemString(checkedNeighbors)) && 
                    (pathLength + 1 + getEstimate(checkedNeighbors, distances) <= limit)
                ) {
                    queue.push({ tiles: checkedNeighbors, pathLength: pathLength + 1 });
                }
            }
        }

        limit += 1;
    }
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

    const instructionCounter = findSheltersByBroadcasting(robots, region);;

    return instructionCounter;
}

export const solution = (input: Input): number => {
    let result = 1;

    for (let i = 0; i < input.length; i += 1) {      
        result *= processRegion(input[i]);
    }

    return result;
};

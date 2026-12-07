export const processData = (data: Buffer): Map<number, number[]> => {
    const graph: Map<number, number[]> = new Map<number, number[]>;

    data.toString().split('\n').forEach((line: string) => {
        const [from, to] = line.split('-');

        graph.set(Number(from), to.split(',').map((n: string) => Number(n)));
    });

    return graph;
};

const getGraphWithAllEdges = (graph: Map<number, number[]>): Map<number, Set<number>> => {
    const enhancedChart = new Map<number, Set<number>>();

     graph.forEach((value, key) => {
        const keyEdges = enhancedChart.get(key) || new Set();
        value.forEach((v) => keyEdges.add(v));
        enhancedChart.set(key, keyEdges);

        value.forEach((e) => {
            const edges = enhancedChart.get(e) || new Set();
            edges.add(key);
            enhancedChart.set(e, edges);
        });
     });

    return enhancedChart;
}

const getDistancefromPotinToPoint = (from: number, to: number, enhancedGraph: Map<number, Set<number>>): number => {
    const distances = new Map([[from, 0]]);
    const queue = [from];

    while(queue.length > 0) {
        const currentNode = queue.shift();

        if (currentNode === undefined) {
            continue;
        }

        if (currentNode === to) {
            return (distances.get(currentNode) || 0);
        }

        const edges = enhancedGraph.get(currentNode)
        edges?.forEach((edge) => {
            if (!distances.has(edge)) {
                distances.set(edge, (distances.get(currentNode) || 0) + 1);
                queue.push(edge);
            }
        })
    }

    return -1;
}

const getAllDistanceNodes = ([x, y]: [number, number], distance: number): [number, number][] => {
    if (distance === 0) {
        return [[x, y]];
    }

    const nodes: [number, number][] = [];

    for (let distanceX = -distance; distanceX <= distance; distanceX++) {
        const restY = distance - Math.abs(distanceX);

        if (restY === 0) {
            nodes.push([x + distanceX, y]);
        } else {
            nodes.push([x + distanceX, y + restY]);
            nodes.push([x + distanceX, y - restY]);
        }
    }

    return nodes;
}

const getDistancesFromPoint = (from: number, enhancedGraph: Map<number, Set<number>>): Map<number, number> => {
    const distances = new Map([[from, 0]]);
    const queue = [from];

    while (queue.length > 0) {
        const currentNode = queue.shift();

        if (currentNode === undefined) {
            continue;
        }

        const currentDistance = distances.get(currentNode) || 0;

        enhancedGraph.get(currentNode)?.forEach((edge) => {
            if (!distances.has(edge)) {
                distances.set(edge, currentDistance + 1);
                queue.push(edge);
            }
        });
    }

    return distances;
};


const ID_1_COORDINATES: [number, number] = [47,30];
const ID_2_COORDINATES: [number, number] = [29,59];
const ID_3_COORDINATES: [number, number] = [56,35];
// const ID_1_COORDINATES: [number, number] = [11,20];
// const ID_2_COORDINATES: [number, number] = [10,22];
// const ID_3_COORDINATES: [number, number] = [12,20];

const TARGET_ID = 2026;
// const TARGET_ID = 7;

const getCrossing = (targetNode: number, enhancedGraph: Map<number, Set<number>>): string[] => {
    const distance_ID1 = getDistancefromPotinToPoint(1, targetNode, enhancedGraph);
    const distance_ID2 = getDistancefromPotinToPoint(2, targetNode, enhancedGraph);
    const distance_ID3 = getDistancefromPotinToPoint(3, targetNode, enhancedGraph);

    const nodes_ID1 = new Set(getAllDistanceNodes(ID_1_COORDINATES, distance_ID1).map(String));
    const nodes_ID2 = new Set(getAllDistanceNodes(ID_2_COORDINATES, distance_ID2).map(String));
    const nodes_ID3 = new Set(getAllDistanceNodes(ID_3_COORDINATES, distance_ID3).map(String));

    const union = [...nodes_ID1].filter((node) => nodes_ID2.has(node) && nodes_ID3.has(node));

    return union;
}

export const solution = (graph: Map<number, number[]>): string => {
    const enhancedGraph = getGraphWithAllEdges(graph);

    const allTargetDistances = getDistancesFromPoint(TARGET_ID, enhancedGraph);

    let candidates = getCrossing(TARGET_ID, enhancedGraph);

    for (const node of enhancedGraph.keys()) {
        if (candidates.length <= 1) {
            break;
        }

        const nodeCrossing = getCrossing(node, enhancedGraph);

        if (nodeCrossing.length !== 1) {
            continue;
        }

        const [cx, cy] = nodeCrossing[0].split(',').map(Number)
        const distanceToTarget = allTargetDistances.get(node);

        candidates = candidates.filter(
            (candidate) => {
                const [x, y] = candidate.split(',').map(Number);
                
                return (Math.abs(x - cx) + Math.abs(y - cy)) === distanceToTarget;
            }
        );
    }

    if (candidates.length !== 1) {
        return '-1,-1';
    }

    return candidates[0];
};

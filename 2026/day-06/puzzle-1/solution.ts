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

const findCorners = (enhancedChart: Map<number, Set<number>>): number[] => {
    const corners: number[] = [];
    
    enhancedChart.forEach((edges, key) => {
        if (edges.size === 2) {
            corners.push(key);
        }
    })

    return corners;
}

const getDistancesfromCorner = (corner: number, enhancedGraph: Map<number, Set<number>>): Map<number, number> => {
    const distances = new Map([[corner, 0]]);
    const queue = [corner];

    while(queue.length > 0) {
        const currentNode = queue.shift();

        if (currentNode === undefined) {
            continue;
        }

        const edges = enhancedGraph.get(currentNode)
        edges?.forEach((edge) => {
            if (!distances.has(edge)) {
                distances.set(edge, (distances.get(currentNode) || 0) + 1);
                queue.push(edge);
            }
        })
    }

    return distances;
}

export const solution = (graph: Map<number, number[]>): number => {
    const enhancedGraph = getGraphWithAllEdges(graph);
    const corners = findCorners(enhancedGraph);

    const cornersDistances: Map<number, number>[] = [];
    corners.forEach((corner) => {
        cornersDistances.push(getDistancesfromCorner(corner, enhancedGraph));
    })

    let centerNode = -1;
    enhancedGraph.keys().forEach((node) => {
        const distance = cornersDistances[0].get(node);
        const isSame = cornersDistances.every((cornerDistances) => cornerDistances.get(node) === distance);

        if (isSame) {
            centerNode = node;
        }
    });
    
    return centerNode;
};

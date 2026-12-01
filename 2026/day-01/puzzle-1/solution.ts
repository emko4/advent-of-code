export const processData = (data: Buffer): any => {
    return data.toString().split('\n')
        .map((line) => {
            return Number(line);
        });;
};

export const solution = (input: number[]): number => {
    const map = new Map<number, number>();

    input.forEach((value, index) => {
        if (map.has(value)) {
            const valueCount = map.get(value) || 1;
            map.set(value, valueCount + 1);
        } else {
            map.set(value, 1);
        }
    });

    const sortedMap = [...map.entries()].sort((a, b) => b[1] - a[1]);

    return sortedMap[0][0] * sortedMap[1][0] * sortedMap[2][0];
};

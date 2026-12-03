export const processData = (data: Buffer): string[][] => {
    return data.toString().split('\n').map((line: string) => line.split(''));
};

export const solution = (input: string[][]): number => {
    const hashes: Set<string> = new Set();
    input.forEach((line: string[], x: number) => {
        line.forEach((char: string, y: number) => {
            if (char === '#') {
                hashes.add(`${x},${y}`);
            }
        });
    });

    let count = 0;
    hashes.forEach((hash: string) => {
        const [x, y] = hash.split(',').map(Number);

        for (let k = 0; k < input.length - x; k++) {
            for (let l = 1; l < input[0].length - y; l++) {
                if (k === 0 && l === 0) {
                    continue;
                }

                if ((k + l) % 2 === 1) {
                    continue;
                }

                const xk = x + k;
                const yl = y + l;

                if (input[xk][yl] === '#') {
                    const firstCorner = `${(x + xk - l) / 2},${(y + yl + k) / 2}`;
                    const secondCorner = `${(x + xk + l) / 2},${(y + yl - k) / 2}`;

                    if (hashes.has(firstCorner) && hashes.has(secondCorner)) {
                        count += 1;
                    }
                }
            }   
        }
    });

    return count;
};

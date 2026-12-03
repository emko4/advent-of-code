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
        const length = Math.min(input.length - x, input[0].length - y);

        for (let k = 1; k < length; k++) {   
            const xk = x + k;
            const yk = y + k;

            if (input[xk][yk] === '#') {
                if (hashes.has(`${x},${yk}`) && hashes.has(`${xk},${y}`)) {
                    count += 1;
                }
            }
           
        }
    });

    return count;
};

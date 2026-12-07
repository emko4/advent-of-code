type Input = {
    seed: string;
    position: number;
    length: number;
}

export const processData = (data: Buffer): Input => {
    const lines = data.toString().split('\n');

    return {
        seed: lines[0].split(': ')[1],
        position: Number(lines[1].split(': ')[1]),
        length: Number(lines[2].split(': ')[1]),
    }
};

export const solution = (input: Input): string => {
    let seed = input.seed;
    let currrentPositon = 0;
    while (seed.length < input.position + input.length) {
        const currentLength = currrentPositon + 1;

        let suffix = '';
        for(let i = currrentPositon + currentLength - 1; i >= currrentPositon; i -= 1) {
            suffix += seed[i];
        }

        seed += suffix;
        currrentPositon += 1;
    }

    return seed.substring(input.position - 1, input.position + input.length - 1);
};

type Input = {
    seed: string;
    position: number;
    length: number;
}

export const processData = (data: Buffer): Input => {
    const lines = data.toString().split('\n');

    return {
        seed: lines[0].split(': ')[1],
        position: 100000000000000 + Number(lines[1].split(': ')[1]),
        length: Number(lines[2].split(': ')[1]),
    }
};

const getBlockStart = (seedLength: number, step: number): number => seedLength + (step * (step - 1)) / 2;

const getSourceIndex = (seedLength: number, index: number): number => {
    let step = Math.floor((1 + Math.sqrt(1 + 8 * (index - seedLength))) / 2);
    while (getBlockStart(seedLength, step + 1) <= index) step += 1;
    while (getBlockStart(seedLength, step) > index) step -= 1;

    const offset = index - getBlockStart(seedLength, step);

    return 2 * step - 2 - offset;
};

const getLetter = (seed: string, index: number): string => {
    let currentIndex = index;

    while (currentIndex >= seed.length) {
        currentIndex = getSourceIndex(seed.length, currentIndex);
    }

    return seed[currentIndex];
};

export const solution = (input: Input): string => {
    let password = '';

    for (let i = 0; i < input.length; i += 1) {
        password += getLetter(input.seed, input.position - 1 + i);
    }

    return password;
};
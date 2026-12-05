export const processData = (data: Buffer): string[] => {
    return data.toString().split(' ').map((instruction: string) => instruction.replaceAll(/\[|\]/g, ''));
};

const doInstruction = (inputNumber: number, instruction: string): number => {
    if (instruction === 'bksp') {
        const inputString = inputNumber.toString();
        return parseInt(inputString.substring(0, inputString.length - 1)) || 0;
    }

    if (instruction === 'oct') {
        return  parseInt(inputNumber.toString(8));
    }

    if (instruction[0] === '*') {
        const multiplier = parseInt(instruction.substring(1));
        return inputNumber * multiplier;
    }

    if (instruction[0] === '/') {
        const divisor = parseInt(instruction.substring(1));
        return Math.floor(inputNumber / divisor);
    }

    if (instruction.substring(1, 3) === '->') {
        const from = instruction.substring(0, 1);
        const to = instruction.substring(3);

        return parseInt(inputNumber.toString().replaceAll(from, to));
    }

    return parseInt(inputNumber.toString() + instruction);
}

const MAX_DEPTH = 3;

export const solution = (instructions: string []): number => {
    const start: string = '0;0';
    const visited = new Set([start]);
    const queue = [start];
    
    while (queue.length > 0) {
        const [currentNumber, currentDepth] = queue.shift()?.split(';').map((value: string) => parseInt(value));

        for (let i = 0; i < instructions.length; i++) {
            const nextNumber = doInstruction(currentNumber, instructions[i]);
            const nextDepth = currentDepth + 1;
            const next = `${nextNumber};${nextDepth}`;

            if (!visited.has(next) && nextDepth <= MAX_DEPTH) {
                visited.add(next);
                queue.push(next);
            }
        }
    }

    const uniqueNumbers = new Set<number>();
    visited.forEach((value: string) => (
        uniqueNumbers.add(parseInt(value.split(';')[0]))
    ));

    let count = 0;
    uniqueNumbers.forEach((value) => count += value);
    
    return count;
};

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

const MAX_LENGTH = 4;

export const solution = (instructions: string []): number => {
    const start: number = 0;
    const visited = new Set([start]);
    const queue = [start];
    
    while (queue.length > 0) {
        const currentNumber = queue.shift();

        if (currentNumber === undefined) {
            continue;
        }

        for (let i = 0; i < instructions.length; i++) {
            const nextNumber = doInstruction(currentNumber, instructions[i]);

            if (!visited.has(nextNumber) && nextNumber.toString().length <= MAX_LENGTH) {
                visited.add(nextNumber);
                queue.push(nextNumber);
            }
        }
    }
 
    let count = 0;
    visited.forEach((value) => count += value);
    
    return count;
};

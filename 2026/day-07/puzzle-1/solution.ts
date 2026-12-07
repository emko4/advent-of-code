type INSTRICTION_TYPE = 'MOVE' | 'POSITION' | 'BETWEEN';
type INSTRUCTION = { type: INSTRICTION_TYPE, key: string, x: number, y: number, A: string | undefined, B: string | undefined };

export const processData = (data: Buffer): Map<string, INSTRUCTION> => {
    const instructions = new Map<string, INSTRUCTION>();

    data.toString().split('\n').map((line : string) => {
        const parts = line.split(' ');
        const key = parts[0];

        if (parts[2] === 'at') {
            const [x, y] = parts[3].split(',').map(Number);
            instructions.set(key, { type: 'POSITION', key, x, y, A: undefined, B: undefined });
        }

        if (parts[3] === 'from') {
            const [x, y] = parts[2].split(',').map(Number);
            instructions.set(key, { type: 'MOVE', key, x, y, A: parts[4], B: undefined });
        }

        if (parts[2] === 'between') {
            instructions.set(key, { type: 'BETWEEN', key, x: -1, y: -1, A: parts[3], B: parts[5] });
        }
    });

    return instructions;
};

const TARGET = 'SHOVEL';

const getPositions = (instructions: Map<string, INSTRUCTION>): Map<string, [number, number]> => {
    const positions: Map<string, [number, number]> = new Map();
    const queue: INSTRUCTION[] = [];

    instructions.forEach((instruction, key) => {
        if (instruction.type === 'POSITION' && instruction.x && instruction.y) {
            positions.set(key, [instruction.x, instruction.y])
        } else {
            queue.push(instruction);
        }
    });

    while (queue.length > 0) {
        const currentInstruction = queue.shift();

        if (positions.has(TARGET)) {
            return positions;
        }

        if (currentInstruction === undefined) {
            continue;
        }

        if (currentInstruction.type === 'MOVE' && currentInstruction.A && !instructions.has(currentInstruction.A)) {
            continue;
        }

        if (currentInstruction.type === 'BETWEEN' && ((currentInstruction.A && !instructions.has(currentInstruction.A)) || (currentInstruction.B && !instructions.has(currentInstruction.B)))) {
            continue;
        }

        if (currentInstruction.type === 'MOVE' && currentInstruction.A && positions.has(currentInstruction.A)) {
            const from = positions.get(currentInstruction.A) || [0, 0];

            positions.set(currentInstruction.key, [from[0] + currentInstruction.x, from[1] + currentInstruction.y]);

            continue;
        }

        if (currentInstruction.type === 'BETWEEN' && currentInstruction.A && positions.has(currentInstruction.A)  && currentInstruction.B && positions.has(currentInstruction.B)) {
            const from = positions.get(currentInstruction.A) || [0, 0];
            const to = positions.get(currentInstruction.B) || [0, 0];

            positions.set(currentInstruction.key, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]);

            continue;
        }

        queue.push(currentInstruction);
    }

    return positions;
}

export const solution = (instructions: Map<string, INSTRUCTION>): string => {
    return getPositions(instructions).get(TARGET)?.map(String).join(',') || '-1,-1';
};

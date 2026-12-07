import Solver from 'javascript-lp-solver';

type INSTRICTION_TYPE = 'MOVE' | 'POSITION' | 'BETWEEN' | 'SAME';
type INSTRUCTION = { type: INSTRICTION_TYPE, key: string, x: number, y: number, A: string | undefined, B: string | undefined };

export const processData = (data: Buffer): INSTRUCTION[] => {
    const instructions: INSTRUCTION[] = [];

    data.toString().split('\n').map((line : string) => {
        const parts = line.split(' ');
        const key = parts[0];

        if (parts[2] === 'at') {
            const [x, y] = parts[3].split(',').map(Number);
            instructions.push({ type: 'POSITION', key, x, y, A: undefined, B: undefined });
        }

        if (parts[3] === 'from') {
            const [x, y] = parts[2].split(',').map(Number);
            instructions.push({ type: 'MOVE', key, x, y, A: parts[4], B: undefined });
        }

        if (parts[2] === 'between') {
            instructions.push({ type: 'BETWEEN', key, x: -1, y: -1, A: parts[3], B: parts[5] });
        }
    });

    return instructions;
};

const solveAxis = (instructions: INSTRUCTION[], axis: 'x' | 'y'): Record<string, number> => {
    const constraints: Record<string, { equal: number }> = {};
    const variables: Record<string, Record<string, number>> = {};

    const addCoeficient = (location: string, rule: string, coeficient: number) => {
        variables[location] ??= {};
        variables[location][rule] = (variables[location][rule] ?? 0) + coeficient;
    };

    instructions.forEach((instruction, index) => {
        const { type, key, A, B } = instruction;
        const rule = `rule${index}`;

        if (type === 'POSITION') {
            addCoeficient(key, rule, 1);
            constraints[rule] = { equal: instruction[axis] };
        }

        if (type === 'MOVE') {
            addCoeficient(key, rule, 1);
            addCoeficient(A!, rule, -1);
            constraints[rule] = { equal: instruction[axis] };
        }

        if (type === 'BETWEEN') {
            addCoeficient(key, rule, 2);
            addCoeficient(A!, rule, -1);
            addCoeficient(B!, rule, -1);
            constraints[rule] = { equal: 0 };
        }
    });

    return Solver.Solve({ optimize: 'nothing', opType: 'min', constraints, variables });
};

export const solution = (instructions: INSTRUCTION[]): string => {
    const xs = solveAxis(instructions, 'x');
    const ys = solveAxis(instructions, 'y');

    return `${Math.round(xs.X)},${Math.round(ys.X)}`;
};
type Condition = {
    operator: '>' | '<';
    value: number;
}
type Instruction = {
    left: number | 'acc';
    operator: '+' | '-';
    right: number | 'acc';
    condition?: Condition;
}

export const processData = (data: Buffer): Instruction[] => {
    return data.toString().split('\n').map((line: string) => {
        const [equation, condition] = line.split(' if ');
        const [acc, rightPart] = equation.split(' = ');
        const [left, operator, right] = rightPart.split(' ');
        const [accCondition, operatorCondition, value] = condition ? condition.split(' ') : [];
        
        return {
            left: left === 'acc' ? left : Number(left),
            operator: operator === '+' ? '+' : '-',
            right: right === 'acc' ? right : Number(right),
            condition: condition ? {
                operator: operatorCondition === '>' ? '>' : '<',
                value: Number(value),
            } : undefined,
        }
    });
};

const isConditionMet = (acc: number, condition?: Condition): boolean => {
    if (!condition) {
        return true;
    }

    if (condition.operator === '>') {
        return acc > condition.value;
    }

    return acc < condition.value;
}

const processInstructionBackward = (result: number, instruction: Instruction): number => {
    const { left, operator, right } = instruction;

    if (left === 'acc' && right !== 'acc' && operator === '+') {
        return result - right;
    }

    if (left === 'acc' && right !== 'acc' && operator === '-') {
        return result + right;
    }

    if (left !== 'acc' && right === 'acc' && operator === '+') {
        return result - left;
    } 

    if (left !== 'acc' && right === 'acc' && operator === '-') {
        return -(result - left);
    } 

    return result;
}

type Range = [number, number];

const clipRange = ([from, to]: Range, met: boolean, condition?: Condition): Range | null => {
    if (!condition) {
        return met ? [from, to] : null;
    }

    let newFrom = from;
    let newTo = to;

    if (condition.operator === '>') {
        if (met) {
            newFrom = Math.max(newFrom, condition.value + 1);
        } else {
            newTo = Math.min(newTo, condition.value);
        }
    } else {
        if (met) {
            newTo = Math.min(newTo, condition.value - 1);
        } else {
            newFrom = Math.max(newFrom, condition.value);
        }
    }

    return newFrom <= newTo ? [newFrom, newTo] : null;
}

// Both ends go backward; `c - acc` flips the range, so sort the ends again
const processRangeBackward = ([from, to]: Range, instruction: Instruction): Range => {
    const a = processInstructionBackward(from, instruction);
    const b = processInstructionBackward(to, instruction);

    return [Math.min(a, b), Math.max(a, b)];
}

const mergeRanges = (ranges: Range[]): Range[] => {
    const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
    const merged: Range[] = [];

    for (const range of sorted) {
        const last = merged[merged.length - 1];

        if (last && range[0] <= last[1] + 1) {
            last[1] = Math.max(last[1], range[1]);
        } else {
            merged.push([range[0], range[1]]);
        }
    }

    return merged;
}

export const solution = (input: Instruction[]): number => {
    let ranges: Range[] = [[2026, 2026]];

    for (let instructionIndex = input.length - 1; instructionIndex >= 0; instructionIndex -= 1) {
        const currentInstruction = input[instructionIndex];
        const previousRanges: Range[] = [];

        for (const range of ranges) {
            const notExecuted = clipRange(range, false, currentInstruction.condition);

            if (notExecuted) {
                previousRanges.push(notExecuted);
            }

            const executed = clipRange(processRangeBackward(range, currentInstruction), true, currentInstruction.condition);

            if (executed) {
                previousRanges.push(executed);
            }
        }

        ranges = mergeRanges(previousRanges);
    }

    return ranges.reduce((sum, [from, to]) => sum + (to - from + 1), 0);
};

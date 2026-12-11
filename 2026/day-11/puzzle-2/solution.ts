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

type QueueItem = { value: number, instructionIndex: number };

export const solution = (input: Instruction[]): number => {
    const start: QueueItem = { value: 2026, instructionIndex: input.length - 1 };
    const queue: QueueItem[] = [start];

    let solutions: Set<number> = new Set();
    while (queue.length > 0) {
        const currentItem = queue.shift()

        if (currentItem === undefined) {
            continue;
        }

        const { value, instructionIndex } = currentItem;
        
        if (instructionIndex === -1) {
            solutions.add(value);
            continue;
        }

        const currentInstruction = input[instructionIndex];
        
        const previousValue = processInstructionBackward(value, currentInstruction);

        if (currentInstruction.condition && !isConditionMet(value, currentInstruction.condition)) {
            queue.push({ value, instructionIndex: instructionIndex - 1 });
        }

        if (isConditionMet(previousValue, currentInstruction.condition)) {
            queue.push({ value: previousValue, instructionIndex: instructionIndex - 1 });
        }
    }

    return solutions.size;
};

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

const processInstruction = (acc: number, instruction: Instruction): number => {
    const { left, operator, right, condition } = instruction;

    if (isConditionMet(acc, condition)) {
        const l = left === 'acc' ? acc : left;
        const r = right === 'acc' ? acc : right;
        
        if (operator === '+') {
            return l + r;
        }

        if (operator === '-') {
            return l - r;
        }
    }

    return acc;
}

export const solution = (input: Instruction[]): number => {
    let start = 500;

    for(let i = 0; i < input.length; i += 1) {
        start = processInstruction(start, input[i]);
    }

    return start;
};

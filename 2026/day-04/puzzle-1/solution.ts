export const processData = (data: Buffer): any => {
    return data.toString().split('\n').map((line: string) => line.split(''));
};

const arePartsEqual = (barcodePart: string, path: string): boolean => {
    if (barcodePart.length !== path.length) {
        return false;
    }

    for (let i = 0; i < barcodePart.length; i++) {
        if (barcodePart[i] !== '?' &&  barcodePart[i] !== path[i]) {
            return false;
        }
    }

    return true;
}

const areInstructionsPossible = (barcode: string, path: string): boolean => {
    if (path.length === 0) {
        return false;
    }

    const isFirstPartEqual = arePartsEqual(barcode.substring(0, path.length), path); 
    let currentIndex = isFirstPartEqual ? path.length : 0;

    if (!isFirstPartEqual) {
        for(let i = path.length - 2; i >= 0; i--) {
            if (arePartsEqual(barcode.substring(0, i + 1), path.substring(path.length - i - 1))) {
                currentIndex = i + 1;
                break;
            }
        }
    }

    if (currentIndex === 0) {
        return false;
    }


    while (currentIndex < barcode.length) {
        const currentPartOfBarcode = barcode.substring(currentIndex, path.length + currentIndex);
        const currentPartOfPath = path.substring(0, Math.min(path.length, currentPartOfBarcode.length));

        if (!arePartsEqual(currentPartOfBarcode, currentPartOfPath)) {
            return false;
        }

        currentIndex += currentPartOfPath.length;
    }

    return true;
}

const processBarcode = (barcode: string): number => {
    const uniqueColors = new Set(barcode);
    uniqueColors.delete('?');

    if (uniqueColors.size === 0) {
        uniqueColors.add('r');
    }

    const uniqueColorsArray = Array.from(uniqueColors);


    for(let i = 1; i <= barcode.length; i++) {
        for (let j = 0; j < barcode.length; j++) {
            const instructions = barcode.substring(j, j + i);

            const start = '';
            const visited = new Set([start]);
            const queue = [start];
            
            while (queue.length > 0) {
                const path = queue.shift();

                if (path === undefined) {
                    break;
                }

                if (areInstructionsPossible(barcode, path)) {
                    return instructions.length;
                }
                
                for (let i = 0; i < uniqueColorsArray.length; i++) {
                    const next = path + (barcode[path.length] === '?' ? uniqueColorsArray[i] : barcode[path.length]);

                    if (!visited.has(next) && next.length <= instructions.length) {
                        visited.add(next);
                        queue.push(next);
                    }
                }
            }
        }
    }

    return 0;
}

export const solution = (input: string[][]): number => {
    let count = 0;
    for (let i = 0; i < input.length; i++) {
        count += processBarcode(input[i].join(''));
    }

    return count;
};

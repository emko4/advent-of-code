export const processData = (data: Buffer): any => {
    return data.toString().replace(/\n/g, '');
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

const createPattern = (barcode: string, instructionsLength: number,): string | null => {
    const pattern = new Array(instructionsLength).fill(null)

    for (let position = 0; position < barcode.length; position++) {
        const currentColor = barcode[position];

        if (currentColor === '?') {
            continue;
        }

        const slotIndex = position % instructionsLength;
        const existingColor = pattern[slotIndex];

        if (existingColor === null) {
            pattern[slotIndex] = currentColor;
            continue;
        }
        
        if (existingColor !== currentColor) {
            return null;
        }
    }

    return pattern.map((color): string => color || 'r').join('');
}

const processBarcode = (barcode: string): number => {
    for(let instructionsLength = 1; instructionsLength <= barcode.length; instructionsLength++) {
        const pattern = createPattern(barcode, instructionsLength);
        if (pattern !== null && areInstructionsPossible(barcode, pattern)) {
            return instructionsLength;
        }
    }

    return 0;
}

export const solution = (input: string): number => {
    return processBarcode(input);
};

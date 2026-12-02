export const processData = (data: Buffer): any => {
    return data.toString();
};

export const solution = (input: string): number => {
    const positions = 'roygbv';

    const colorOrder = 'oygbvr';
    const sortedInput = input.split('').sort((a, b) => colorOrder.indexOf(b) - colorOrder.indexOf(a)).join('');

    let distance = 0;
    let currentPosition = positions.indexOf('r');

    for (let i = 0; i < sortedInput.length; i++) {
        const toPosition = positions.indexOf(sortedInput[i]);


        const delta = toPosition - currentPosition;
        const addDistance =  delta <= 0 ? delta + positions.length : delta;

        distance += addDistance;
        currentPosition = toPosition;
    }

    return distance;
};

/**
 * Numbers of decimal digits to round to
 */
const scale = 3;

/**
 * Calculate the score awarded when having a certain percentage on a list level
 * @param {Number} rank Position on the list (1-based)
 * @param {Number} percent Percentage of completion
 * @param {Number} _minPercent Unused (only 100% awards points)
 * @param {Number} totalLevels Total number of levels on the list
 * @returns {Number}
 */
export function score(rank, percent, _minPercent, totalLevels = 35) {
    const count = Number(totalLevels);
    if (!Number.isFinite(count) || count <= 0) {
        return 0;
    }

    if (percent !== 100 || rank < 1 || rank > count) {
        return 0;
    }

    return round((count + 1 - rank) * 5);
}

export function round(num) {
    if (!('' + num).includes('e')) {
        return +(Math.round(num + 'e+' + scale) + 'e-' + scale);
    } else {
        var arr = ('' + num).split('e');
        var sig = '';
        if (+arr[1] + scale > 0) {
            sig = '+';
        }
        return +(
            Math.round(+arr[0] + 'e' + sig + (+arr[1] + scale)) +
            'e-' +
            scale
        );
    }
}

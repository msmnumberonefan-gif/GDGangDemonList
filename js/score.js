/**
 * Numbers of decimal digits to round to
 */
const scale = 3;

/**
 * Calculate the score awarded when having a certain percentage on a list level
 * @param {Number} rank Position on the list
 * @param {Number} percent Percentage of completion
 * @param {Number} _minPercent Unused (only 100% awards points)
 * @param {Number} totalLevels Number of levels in the points scale (default 34)
 * @returns {Number}
 */
export function score(rank, percent, _minPercent, totalLevels = 34) {
    if (percent !== 100 || rank < 1 || rank > totalLevels) {
        return 0;
    }

    return round((totalLevels + 1 - rank) * 5);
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

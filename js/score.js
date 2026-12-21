/**
 * Numbers of decimal digits to round to
 */
const scale = 3;

/**
 * Calculate the score awarded when having a certain percentage on a list level
 * @param {Number} rank Position on the list
 * @param {Number} percent Percentage of completion
 * @param {Number} minPercent Minimum percentage required
 * @param {Number} totalLevels Number of levels in the points scale (default 20)
 * @returns {Number}
 */
export function score(rank, percent, minPercent, totalLevels = 20) {
    if (rank < 1 || rank > totalLevels) {
        return 0;
    }

    const baseScore = (totalLevels + 1 - rank) * 5;

    if (percent === 100) {
        return round(baseScore);
    }

    if (percent < minPercent || percent > 100) {
        return 0;
    }

    const scaled = baseScore * ((percent - (minPercent - 1)) / (100 - (minPercent - 1)));
    const clamped = Math.max(0, scaled);

    return round(clamped - clamped / 3);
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

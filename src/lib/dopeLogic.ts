import { DOPEType } from '../data/questions';

export interface DOPEScore {
    Dove: number;
    Owl: number;
    Peacock: number;
    Eagle: number;
}

export function calculateDOPE(answers: Record<number, DOPEType>): DOPEScore {
    const scores: DOPEScore = { Dove: 0, Owl: 0, Peacock: 0, Eagle: 0 };
    Object.values(answers).forEach(type => {
        if (scores[type] !== undefined) {
            scores[type]++;
        }
    });
    return scores;
}

export function getDominantType(scores: DOPEScore): { primary: DOPEType, secondary: DOPEType } {
    // Sort by score descending
    const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a);

    // If there's a tie, the order in the array matters (stable sort). 
    // But Object.entries order is not guaranteed to be consistent with insertion for string keys in all envs, 
    // though for these keys it usually is. 
    // For now, we take the first one as primary.

    return {
        primary: sorted[0][0] as DOPEType,
        secondary: sorted[1][0] as DOPEType
    };
}

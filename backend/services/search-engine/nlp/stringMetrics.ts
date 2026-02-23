// number of common elements between sets
// divided by
// the total number of unique elements in both sets.



export class StringMetrics{

  public jaccardSimilarity(tokenSet1: Set<string>, tokenSet2: Set<string>): number {
    if (tokenSet1.size === 0 && tokenSet2.size === 0) return 1;
    if (tokenSet1.size === 0 || tokenSet2.size === 0) return 0;

    const union = new Set<string>([...tokenSet1, ...tokenSet2]);
    const intersection = new Set<string>([...tokenSet1].filter(x => tokenSet2.has(x)));

    return intersection.size/union.size;
  }
}

// number of common elements between sets
// divided by
// the total number of unique elements in both sets.



export class StringMetrics {

  public static jaccardSimilarity(tokenSet1: Set<string>, tokenSet2: Set<string>): number {
    if (tokenSet1.size === 0 && tokenSet2.size === 0) return 1;
    if (tokenSet1.size === 0 || tokenSet2.size === 0) return 0;

    const union = new Set<string>([...tokenSet1, ...tokenSet2]);
    const intersection = new Set<string>([...tokenSet1].filter(x => tokenSet2.has(x)));

    return intersection.size / union.size;
  }

  // Function to calculate Levenshtein distance using two matrix rows
  public static levenshteinSimilarity(str1: string, str2: string) {
    const m = str1.length;
    const n = str2.length;

    // Initialize two arrays to represent the matrix rows
    let prevRow = new Array(n + 1).fill(0);
    let currRow = new Array(n + 1).fill(0);

    // Initialize the first row with consecutive numbers
    for (let j = 0; j <= n; j++) {
      prevRow[j] = j;
    }

    // Dynamic programming to fill the matrix
    for (let i = 1; i <= m; i++) {
      currRow[0] = i;

      for (let j = 1; j <= n; j++) {
        // Check if characters at the current positions are equal
        if (str1[i - 1] === str2[j - 1]) {
          currRow[j] = prevRow[j - 1]; // No operation required
        } else {
          // Choose the minimum of three possible operations (insert, remove, replace)
          currRow[j] = 1 + Math.min(
            currRow[j - 1],   // Insert
            prevRow[j],       // Remove
            prevRow[j - 1]    // Replace
          );
        }
      }

      // Update the previous row with the current row for the next iteration
      prevRow = [...currRow];
    }

    // The result is the value at the bottom-right corner of the matrix
    return currRow[n];
  }

}

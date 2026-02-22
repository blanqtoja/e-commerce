// BoW opiera się o częstotliwość występowania jakiegośwyrazu w tekście.
// potrzebuję zrobić funkcję, która przechodzi po wszystkich wyrazach i zlicza je w dict - obj js
// na wiki pisali tez cos o hashowaniu zeby oszczedzic pamiec

export class BoW {
    public count(tokens: string[]): Map<string, number> {
        let counts = new Map<string, number>();

        for(const token of tokens){
            // get val of key, otherwise take 1
            counts.set(token, (counts.get(token) || 0) + 1);
        }

        return counts; 
    }

    public createVocabulary(...allTokens: string[][]): string[]{
        const mergedTokens = allTokens.flat();
        const uniqueTokens = new Set<string>(mergedTokens);

        return Array.from(uniqueTokens).sort();
    }

    public vectorize(countedTokens: Map<string, number>, vocabulary: string[]): number[] {
        return vocabulary.map(word => countedTokens.get(word) || 0);
    }
}
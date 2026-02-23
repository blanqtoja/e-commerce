import { Tokenizer } from "./tokenizer.ts";

export abstract class Extractor {
  public abstract fit(dataset: TrainingItem[]): void;
  public abstract transform(dataset: TrainingItem[]): { vector: number[], label: string }[];
  public abstract transformSingle(text: string): number[];
}

export interface TrainingItem {
  text: string;
  label: string;
}

export class BoW extends Extractor{
  private vocabulary: string[] = [];

  private tokenizer: Tokenizer;

  constructor(tokenizer: Tokenizer){
    super();
    this.tokenizer = tokenizer;
  }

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

  private tokenizeItems(dataset: TrainingItem[]) {
    return dataset.map( item => {
        return {
            label: item.label,
            tokens: this.tokenizer.tokenize(item.text)
        };
    })
  }

  public fit(dataset: TrainingItem[]){
    const tokenizedItems = this.tokenizeItems(dataset)

    //build vocab
    const allTokensArrays = tokenizedItems.map(item => item.tokens)
    this.vocabulary = this.createVocabulary(...allTokensArrays);
  }

  public transform(dataset: TrainingItem[]){
    const tokenizedItems = this.tokenizeItems(dataset)

    // vectorization - change tokens to vector
    const labeledVectors = tokenizedItems.map(item => {
      const countered = this.count(item.tokens);
      const featureVector = this.vectorize(countered, this.vocabulary);

      return {
          vector: featureVector,
          label: item.label
      };
    });

    return labeledVectors;
  }

  public transformSingle(text: string){
    if (this.vocabulary.length === 0) {
        throw new Error("Vocabulary is empty. Call fit() first");
    }

    if (!text) {
        throw new Error("Text is empty");
    }

    const tokens = this.tokenizer.tokenize(text);
    const countered = this.count(tokens);
    return this.vectorize(countered, this.vocabulary);
  }
}

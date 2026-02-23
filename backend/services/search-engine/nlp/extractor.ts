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


export class TfIdf extends Extractor{
  private tokenizer: Tokenizer;

  private vocabulary: string[] = [];
  private idfMap: Map<string, number> = new Map();

  constructor(tokenizer: Tokenizer){
    super();
    this.tokenizer = tokenizer;
  }

  private tokenizeItems(dataset: TrainingItem[]) {
    return dataset.map( item => {
        return {
            label: item.label,
            tokens: this.tokenizer.tokenize(item.text)
        };
    })
  }

  public countAppearence(term:string, documents: string[][]): number {
    let cnt = 0;

    for(const doc of documents){
      if(doc.includes(term)) {
        cnt++;
      }
    }

    return cnt; 
  }

  public createVocabulary(...allTokens: string[][]): string[]{
    const mergedTokens = allTokens.flat();
    const uniqueTokens = new Set<string>(mergedTokens);

    return Array.from(uniqueTokens).sort();
  }
  
  public calcIDF(dataset: TrainingItem[]): Map<string, number>{
    const tokenizedItems = this.tokenizeItems(dataset)
    const allTokensArrays = tokenizedItems.map(item => item.tokens)
    this.vocabulary = this.createVocabulary(...allTokensArrays);
    
    const dfMap = new Map<string, number>();
    for( const docTokens in allTokensArrays){
        const uniqueTokensInDoc = new Set(docTokens);

        // if doesnt exist yet, it creates a new key in dfMap. If exists, iterate number
        for (const term of uniqueTokensInDoc){
          dfMap.set(term, (dfMap.get(term) || 0) + 1);
        }
    }
    
    const totalNoDocs = allTokensArrays.length;
    const IDFMap = new Map<string, number>();
    for (const term of this.vocabulary){
      // calc idf for each term
      IDFMap.set(term, Math.log10( totalNoDocs / (dfMap.get(term) || 1) ));
    }

    this.idfMap = IDFMap;
    return IDFMap;
  }


  public fit(dataset: TrainingItem[]): void {
    throw new Error("Method not implemented.");
  }
  public transform(dataset: TrainingItem[]): { vector: number[]; label: string; }[] {
    throw new Error("Method not implemented.");
  }
  public transformSingle(text: string): number[] {
    throw new Error("Method not implemented.");
  }
}
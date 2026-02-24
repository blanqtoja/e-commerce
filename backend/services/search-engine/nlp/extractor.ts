import { StringMetrics } from "./stringMetrics.js";
import { Tokenizer } from "./tokenizer.js";

export abstract class Extractor {
  public abstract fit(dataset: TrainingItem[]): void;
  public abstract transform(dataset: TrainingItem[]): { vector: number[], label: string }[];
  public abstract transformSingle(text: string): number[];
}

export interface TrainingItem {
  text: string;
  label: string;
}

export abstract class ExtractorWithTokenizer {
  protected vocabulary: string[] = [];
  protected tokenizer: Tokenizer;
  protected readonly WORD_CORRECTION_THRESHOLD = 2;

  constructor(tokenizer: Tokenizer){
    this.tokenizer = tokenizer;
  }


  protected correctTypo(rawTokens: string[]) {
    if (this.vocabulary.length === 0) {
      return rawTokens; 
    }

    return rawTokens.map( token => {
      if(this.vocabulary.includes(token)){
        return token;
      }
        
      let bestMatch = token;
      let minDistance = Infinity;

      for(const word of this.vocabulary){
        const distance = StringMetrics.levenshteinSimilarity(token, word)
        
        if (distance < minDistance && distance <= this.WORD_CORRECTION_THRESHOLD) {
          minDistance = distance;
          bestMatch = word;
          
          if (minDistance === 1) {
            break; 
          }
        }
      }

      return bestMatch;
    });
  }
  
  public abstract fit(dataset: TrainingItem[]): void;
  public abstract transform(dataset: TrainingItem[]): { vector: number[], label: string }[];
  public abstract transformSingle(text: string): number[];
}

export class BoW extends ExtractorWithTokenizer{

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

    const rawTokens = this.tokenizer.tokenize(text);
    const correctedTokens = this.correctTypo(rawTokens);

    const countered = this.count(correctedTokens);
    return this.vectorize(countered, this.vocabulary);
  }
}


export class TfIdf extends ExtractorWithTokenizer{
  private idfMap: Map<string, number> = new Map();

  private tokenizeItems(dataset: TrainingItem[]) {
    return dataset.map( item => {
        return {
            label: item.label,
            tokens: this.tokenizer.tokenize(item.text)
        };
    })
  }

  public createVocabulary(...allTokens: string[][]): string[]{
    const mergedTokens = allTokens.flat();
    const uniqueTokens = new Set<string>(mergedTokens);

    return Array.from(uniqueTokens).sort();
  }
  
  public fit(dataset: TrainingItem[]): void{
    const tokenizedItems = this.tokenizeItems(dataset)
    const allTokensArrays = tokenizedItems.map(item => item.tokens)
    this.vocabulary = this.createVocabulary(...allTokensArrays);
    
    const dfMap = new Map<string, number>();
    for( const docTokens of allTokensArrays){
        const uniqueTokensInDoc = new Set(docTokens);

        // if doesnt exist yet, it creates a new key in dfMap. If exists, iterate number
        for (const term of uniqueTokensInDoc){
          dfMap.set(term, (dfMap.get(term) || 0) + 1);
        }
    }
    
    const totalNoDocs = allTokensArrays.length;
    for (const term of this.vocabulary){
      // calc idf for each term
      const df = dfMap.get(term) || 1;
      const idf = Math.log10( totalNoDocs / df );
      this.idfMap.set(term, idf);
    }
  }


  public count(tokens: string[]): Map<string, number> {
    let counts = new Map<string, number>();

    for(const token of tokens){
      // get val of key, otherwise take 1
      counts.set(token, (counts.get(token) || 0) + 1);
    }

    return counts; 
  }

  public vectorize(tokens: string[]): number[] {
    const textMap = this.count(tokens);

      const totalNoTokens = tokens.length;

      const vector: number[] = [];

      for (const term of this.vocabulary){
        let tf = textMap.get(term) || 0;

        if (tf != 0) {
          tf /= totalNoTokens; // frequency

          const idf = this.idfMap.get(term) || 0;
          
          tf *= idf;
        }

        vector.push(tf);
      } 
      return vector;
  }

  public transform(dataset: TrainingItem[]): { vector: number[]; label: string; }[] {
    const tokenizedItems = this.tokenizeItems(dataset);

    return tokenizedItems.map(item => {
      return {
          vector: this.vectorize(item.tokens),
          label: item.label
      };
    });
  }

  public transformSingle(text: string): number[] {
    if (this.vocabulary.length === 0) {
        throw new Error("Vocabulary is empty. Call fit() first");
    }

    if (!text) {
        throw new Error("Text is empty");
    }

    const rawTokens = this.tokenizer.tokenize(text);
    const correctedTokens = this.correctTypo(rawTokens);

    return this.vectorize(correctedTokens);
  }
}
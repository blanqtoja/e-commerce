import { BoW } from "../nlp/bow";
import { Tokenizer } from "../nlp/tokenizer";

export class KNNClassifier {
  private k: number;
  private vocabulary: string[];
  private vectors: number[][];
  private tokenizer: Tokenizer;
  private extractionAlg: BoW;

  constructor (k: number, tokenizer: Tokenizer, extractionAlg: BoW){
    this.k = k;
    this.tokenizer = tokenizer;
    this.extractionAlg = extractionAlg;
  }

  public train(...trainingTexts: string[][]){
    // tokenization
    const allTokens = new Array<string[]>

    const texts = trainingTexts.flat();
    for(const text of texts){
      allTokens.push( this.tokenizer.tokenize(text));
    }

    //build vocab
    const vocab = this.extractionAlg.createVocabulary(...allTokens)

    // vectorization of all training texts
    const vectors = new Array<number[]>;

    for ( const tokens of allTokens) {
      const countered = this.extractionAlg.count(tokens);
      vectors.push(this.extractionAlg.vectorize(countered, vocab))
    }
    

    // save vocab and vectors with labels
    this.vocabulary = vocab;
    this.vectors = vectors; // there is no labels
  }


}
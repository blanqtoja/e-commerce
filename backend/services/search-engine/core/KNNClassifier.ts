import { BoW } from "../nlp/bow";
import { Tokenizer } from "../nlp/tokenizer";

// we expect text with a label eg. electronics
export interface TrainingItem {
  text: string;
  label: string;
}

// stores vector and label (vector and class)
export interface LabeledVector {
  vector: number[];
  label: string;
}

export class KNNClassifier {
  private k: number;
  private vocabulary: string[] = [];
  private trainingData: LabeledVector[] = [];

  private tokenizer: Tokenizer;
  private extractionAlg: BoW;

  constructor (k: number, tokenizer: Tokenizer, extractionAlg: BoW){
    this.k = k;
    this.tokenizer = tokenizer;
    this.extractionAlg = extractionAlg;
  }

  public train(dataset: TrainingItem[]): void{
    // tokenization
    const tokenizedItems = dataset.map( item => {
      return {
        label: item.label,
        tokens: this.tokenizer.tokenize(item.text)
      };
    })

    //build vocab
    const allTokensArrays = tokenizedItems.map(item => item.tokens)
    this.vocabulary = this.extractionAlg.createVocabulary(...allTokensArrays);

    // vectorization - change tokens to vector
    this.trainingData = tokenizedItems.map(item => {
      const countered = this.extractionAlg.count(item.tokens);
      const featureVector = this.extractionAlg.vectorize(countered, this.vocabulary);

      return {
        vector: featureVector,
        label: item.label
      };
    });
  }
}
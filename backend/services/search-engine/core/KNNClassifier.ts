import { BoW } from "../nlp/bow";
import { DistanceMetric } from "../nlp/distanceMetrics";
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
  private metric: DistanceMetric;

  constructor (k: number, tokenizer: Tokenizer, extractionAlg: BoW, metric: DistanceMetric){
    this.k = k;
    this.tokenizer = tokenizer;
    this.extractionAlg = extractionAlg;
    this.metric = metric;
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

  public predict(queryText: string): string{
    if (!queryText) {
      throw new Error ('Empty query text');
    }

    const tokenizedText = this.tokenizer.tokenize(queryText);

    const countered = this.extractionAlg.count(tokenizedText);
    // vector represents query text
    const vector = this.extractionAlg.vectorize(countered, this.vocabulary)
  
    // calculating all distances
    const sortedDistances = this.trainingData.map( item => {
      return{
        distance: this.metric.calcDistance(vector, item.vector),
        label: item.label
      };
    }).sort((a, b) => a.distance - b.distance);

    const firstKNeighbour = sortedDistances.slice(0, this.k);

    let countsLabel = new Map<string, number>();
    for(const neigh of firstKNeighbour){
        // get val of key, otherwise take 1
        countsLabel.set(neigh.label, (countsLabel.get(neigh.label) || 0) + 1);
    }

    
    let predictedLabel = '';
    let maxVotes = -1;

    for (const [label, count] of countsLabel.entries()) {
        if (count > maxVotes) {
            maxVotes = count;
            predictedLabel = label;
        }
    }
    
    return predictedLabel;
  }
}
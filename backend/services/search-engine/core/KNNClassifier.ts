import { DistanceMetric } from "../nlp/distanceMetrics.js";

// stores vector and label (vector and class)
export interface LabeledVector {
  vector: number[];
  label: string;
}

export abstract class Classifier{
  public abstract train(dataset: LabeledVector[]): void;
  public abstract predict(targetVector: number[]): string;
}

export class KNNClassifier {
  private k: number;
  private trainingData: LabeledVector[] = [];

  private metric: DistanceMetric;

  constructor (k: number, metric: DistanceMetric){
    this.k = k;
    this.metric = metric;
  }

  public train(dataset: LabeledVector[]): void{
    this.trainingData = dataset;
  }

  public predict(targetVector: number[]): string{

    // calculating all distances
    const sortedDistances = this.trainingData.map( item => {
      return{
        distance: this.metric.calcDistance(targetVector, item.vector),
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
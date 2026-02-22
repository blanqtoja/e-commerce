import { KNNClassifier } from "./core/KNNClassifier.ts";
import { BoW, type TrainingItem } from "./nlp/bow.ts";
import { EuclideanMetric } from "./nlp/distanceMetrics.ts";
import { Tokenizer } from "./nlp/tokenizer.ts";

export class SearchEngine{
  private tokenizer = new Tokenizer();
  private textExtractor = new BoW(this.tokenizer);
  
  private knn: KNNClassifier;
  
  constructor(k: number = 3) {
    this.knn = new KNNClassifier(k, new EuclideanMetric());
  }
  
  public initEngine(trainingData: TrainingItem[]){
    this.textExtractor.fit(trainingData);
    const vectorizedTrainingData = this.textExtractor.transform(trainingData);

    this.knn.train(vectorizedTrainingData);
  }

  public search(text: string){
    const queryVector = this.textExtractor.transformSingle(text);
    const result = this.knn.predict(queryVector);

    return result;
  }
}
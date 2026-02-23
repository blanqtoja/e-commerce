import { Classifier } from "./core/KNNClassifier.ts";
import { DistanceMetric } from "./nlp/distanceMetrics.ts";
import { ExtractorWithTokenizer, type TrainingItem  } from "./nlp/extractor.ts";

export class SearchEngine{
  private textExtractor: ExtractorWithTokenizer;
  private metric: DistanceMetric;
  private classifier: Classifier;
  
  constructor(metric: DistanceMetric, textExtractor: ExtractorWithTokenizer,, classifier: Classifier) {
    this.metric = metric;
    this.textExtractor = textExtractor;
    this.classifier = classifier;
  }
  
  public initEngine(trainingData: TrainingItem[]){
    this.textExtractor.fit(trainingData);
    const vectorizedTrainingData = this.textExtractor.transform(trainingData);

    this.classifier.train(vectorizedTrainingData);
  }

  public search(text: string){
    const queryVector = this.textExtractor.transformSingle(text);
    const result = this.classifier.predict(queryVector);

    return result;
  }
}
import { Classifier } from "./core/KNNClassifier.js";
import { ExtractorWithTokenizer, type TrainingItem  } from "./nlp/extractor.js";

export class SearchEngine{
  private textExtractor: ExtractorWithTokenizer;
  private classifier: Classifier;
  
  constructor(textExtractor: ExtractorWithTokenizer, classifier: Classifier) {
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
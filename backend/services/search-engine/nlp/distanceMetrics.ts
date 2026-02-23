export abstract class DistanceMetric {
  constructor() {}

  public abstract calcDistance(vector1: number[], vector2: number[]): number;
}

export class EuclideanMetric extends DistanceMetric {
  public override calcDistance(vector1: number[], vector2: number[]): number {
    if (vector1.length != vector2.length) {
      throw new Error("Vectors have different lengths");
    }

    let sum = 0.0;
    for (let i = 0; i < vector1.length; i++) {
      const difference = vector1[i] - vector2[i];
      sum += difference * difference;
    }
    return Math.sqrt(sum);
  }
}

export class ManhattanMetric extends DistanceMetric {
  public override calcDistance(vector1: number[], vector2: number[]): number {
    if (vector1.length != vector2.length) {
      throw new Error("Vectors have different lengths");
    }

    let sum = 0.0;
    for (let i = 0; i < vector1.length; i++) {
        sum += Math.abs(vector1[i] - vector2[i]);
    }
    return sum; 
  }
}


export class CzebyszewMetric extends DistanceMetric {
  public override calcDistance(vector1: number[], vector2: number[]): number {
    if (vector1.length != vector2.length) {
      throw new Error("Vectors have different lengths");
    }

    let max = 0;
    for (let i = 0; i < vector1.length; i++) {
      max = Math.max(max, Math.abs(vector1[i] - vector2[i]));
    }
    return max; 
  }
}
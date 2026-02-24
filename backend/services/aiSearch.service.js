import { SearchEngine } from "./search-engine";
import { listProducts } from "./productService.js";
import { EuclideanMetric, ManhattanMetric, CzebyszewMetric } from "./search-engine/nlp/distanceMetrics.js";
import { BoW, TfIdf } from "./search-engine/nlp/extractor.js";
import { Tokenizer } from "./search-engine/nlp/tokenizer.js";
import { KNNClassifier } from "./search-engine/core/KNNClassifier.js";

// search engine has to be singleton

const K_NEIGHBOURS = parseInt(process.env.K_NEIGHBOURS) || 3;

const tokenizer = new Tokenizer("en");

let METRIC;
switch (process.env.METRIC) {
  case "euklidean":
    METRIC = new EuclideanMetric();
    break;
  case 'czebyszew':
    METRIC = new CzebyszewMetric();
    break;
  case 'manhattan':
    METRIC = new ManhattanMetric();
    break;
  default:
    METRIC = new EuclideanMetric();
    break;
}

let EXTRACTOR;
switch (process.env.EXTRACTOR) {
  case "bow":
    EXTRACTOR = new BoW(tokenizer);
    break;
  case "tfidf":
  default:
    EXTRACTOR = new TfIdf(tokenizer);
    break;
}

const searchEngine = new SearchEngine(
  EXTRACTOR,
  new KNNClassifier(K_NEIGHBOURS, METRIC),
);

let isReady = false;

export const initializeSearchEngine = async () => {
  try {
    const products = await listProducts();

    if (!products || products.length === 0) {
      console.warn("Search engine initialized with empty database");
      return; 
    }

    // transform products to TrainingItem
    const traingData = products.map((product) => ({
      text: `${product.name} ${product.description || ""}`,
      label: Array.isArray(product.categories)
        ? product.categories[0]
        : product.categories || "Other",
    }));

    searchEngine.initEngine(traingData);
    isReady = true;
  } catch (e) {
    // throw new Error(e);
    console.error("Search engine init failed:", e);
  }
};

export const performSearch = (query) => {
  if (!isReady) throw Error("Engine is not ready");
  return searchEngine.search(query);
};

export const reinitializeSearchEngine = async () => {
  isReady = false;
  await initializeSearchEngine();
};
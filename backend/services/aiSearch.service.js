import { SearchEngine } from "./search-engine";
import { listProducts } from "./productService.js";

// search engine has to be singleton

const searchEngine = new SearchEngine(3);
let isReady = false;

export const initializeSearchEngine = async() => {
  try {
    const products = listProducts();

    // transform products to TrainingItem
    const traingData = products.map((product) => {
      return {
        text: product.name + product.description,
        label: product.categories
      }
    });

    searchEngine.initializeSearchEngine(traingData);
    isReady = true;
  }
  catch (e){
    throw new Error(e)
  }
};

export const performSearch = (query) => {
  if(!isReady) throw Error('Engine is not ready');
  return searchEngine.predict(query);
}

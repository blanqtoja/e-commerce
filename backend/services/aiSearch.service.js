import { SearchEngine } from "./search-engine";
import { listProducts } from "./productService.js";

// search engine has to be singleton

const searchEngine = new SearchEngine(process.env.Kneighbour || 3); //todo: remove magicnumber
let isReady = false;

export const initializeSearchEngine = async() => {
  try {
    const products = await listProducts();

    // transform products to TrainingItem
    const traingData = products.map(product => ({
        text: `${product.name} ${product.description || ''}`,
        label: Array.isArray(product.categories) ? product.categories[0] : (product.categories || 'Other')
    }));

    searchEngine.initEngine(traingData);
    isReady = true;
  }
  catch (e){
    throw new Error(e)
  }
};

export const performSearch = (query) => {
  if(!isReady) throw Error('Engine is not ready');
  return searchEngine.search(query);
}

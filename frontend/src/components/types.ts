export interface Product {
  id: string;
  name: string;
  price: string;
  description: string;
  imageUrl?: string;
  categories: string[];
}

// TODO:
// change Category interface for more advanced search and filtering
export interface Category {
  _id: string;
  name: string;
  description: string;
}

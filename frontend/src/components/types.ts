export interface Product {
    _id: string;
    name: string;
    price: number;
    description: string;
    imageUrl?: string; 
}


export interface Category {
  _id: string;
  name: string;
  description: string;
}

export interface Opinion {
  _id: string;
  text: string;
  stars: string;
  createdAt: string;
}

export interface Order {
  _id: string;
  status: string;
  username: string;
  email: string;
  phone: string;
  products: Product[];
  opinions: Opinion[];

}
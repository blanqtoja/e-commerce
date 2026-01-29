export interface Product {
  _id: string;
  name: string;
  price: string;
  description: string;
  imageUrl?: string;
  categories: string[];
}

// TODO:
// change Category interface for more advanced search and filtering
export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface CartItem {
  _id: string
  amount: number
  product: {
    _id: string
    name: string
    price: number
  }
}

export interface Order {
  email: string;
  phone: string;
  _id: string
  status: 'NOT_APPROVED' | 'APPROVED'
  products: CartItem[]
}

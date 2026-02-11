import { registerSchema } from "@/utils/schemas";
import z from "zod";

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

export interface Opinion {
  text: string;
  stars: number;
  createdAt: string;
  _id?: string;
}

export interface Order {
  opinions: Opinion[];
  ack_date?: string;
  email: string;
  phone: string;
  _id: string;
  status: 'NEW' | 'APPROVED' | 'NOT_APPROVED' | 'COMPLETED' | 'CANCELED';
  products: CartItem[];
}

export type RegisterInput = z.infer<typeof registerSchema>
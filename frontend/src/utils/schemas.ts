import { z } from 'zod'
import validator from 'validator'

export const seedFileSchema = z.object({
  users: z.array(z.object({
    email: z.email(),
    username: z.string().min(1),
    password: z.string().min(1),
    role: z.enum(['ADMIN', 'CLIENT']).optional()
  })).optional(),
  
  categories: z.array(z.object({
    name: z.string().min(1)
  })).optional(),
  
  products: z.array(z.object({
    name: z.string().min(1),
    price: z.number().positive(),
    description: z.string().optional(),
    weight: z.number().positive().optional(),
    category: z.union([z.string(), z.object({ name: z.string() })]).optional(),
    categories: z.array(z.string()).optional()
  })).optional(),
  
  orders: z.array(z.any()).optional()
}).refine(data => {
    return data.users?.length || data.categories?.length || data.products?.length || data.orders?.length;
}, {
    message: "The JSON file must contain at least one non-empty array: users, categories, products, or orders"
});


export const registerSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters long")
    .max(20, "Username can be up to 20 characters long"),
  email: z.email("Incorrect email address format"),
  password: z.string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/[A-Z]/, "The password must contain at least one uppercase letter")
    .regex(/[0-9]/, "The password must contain at least one number"),
})

export const approveOrderSchema = z.object({
  orderId: z.string().min(1),
  email: z.email("Invalid email format"),
  phone: z.string()
    .min(9, "The phone number is too short")
    .refine((val) => validator.isMobilePhone(val, 'any'), "Invalid phone number format"),  // todo: add localization
})


export const addToCartSchema = z.object({
  productId: z.string(),
  amount: z.number().min(1).default(1)
})

export const updateCartItemQuantitySchema = z.object({
    productId: z.string(),
    newAmount: z.number().min(1)
})

export const removeCartItemSchema = z.object({
    productId: z.string()
})

export const updateOrderStatusSchema = z.object({
    orderId: z.string(),
    newStatus: z.enum(['APPROVED', 'COMPLETED', 'CANCELED', 'NOT_APPROVED', 'NEW'])
})

export const addOpinionSchema = z.object({
  orderId: z.string(),
  text: z.string().min(1, "The content of the opinion is required"),
  stars: z.number().min(1).max(5)
})

export const getProductByIdSchema = z.object({ 
    productId: z.string()
})

export const updateProductSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  price: z.number().positive("The price must be positive"),
  description: z.string().optional(),
  categories: z.array(z.string()).optional()
})


export const addProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().positive("The price must be positive"),
  weight: z.number().positive("The weight must be positive"),
  categories: z.array(z.string()).optional()
})

export const generateDescriptionSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.number().positive("The price must be positive").optional(),
  weight: z.number().positive("The weight must be positive").optional(),
  categories: z.string().optional()
})
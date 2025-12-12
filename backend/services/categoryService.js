import Category from '../models/category.js';

export async function listCategories() {
    return Category.find();
}
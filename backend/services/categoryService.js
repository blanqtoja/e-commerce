import Category from '../models/category.js';

export async function listCategories() {
    return Category.find();
}

export async function createCategory(payload) {
    const category = new Category(payload);
    return category.save();
}

export async function getCategoriesByNames(searchNames) {
    return Category.find({ name: { $in: searchNames } });
}
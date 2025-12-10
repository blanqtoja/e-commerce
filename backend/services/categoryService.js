export async function listCategories() {
    return Category.find();
}
import { performSmartSearch } from '../services/aiSearch.service';

export const searchProducts = async (req, res) => {
    try {
        const searchQuery = req.query.q;

        if (!searchQuery) {
            return res.status(400).json({ message: "There is no query 'q'" });
        }

        const predictedCategory = performSmartSearch(searchQuery);

        //todo: return all products in predicted category. Product model needs a refactoring

        res.status(200).json({
            query: searchQuery,
            aiCategory: predictedCategory,
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
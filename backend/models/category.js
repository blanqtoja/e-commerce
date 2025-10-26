// Kategoria: 
// nazwa (typu tekst) - Kategorie można uznać za predefiniowane, tzn. nie potrzeba API dla ich dodawania/usuwania ale zestaw dopuszczanych kategorii powinien znajdować się w bazie danych. 
// Kategorie mają strukturę płaską, czyli nie ma "podkategorii"
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    name:
    {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 100
    }
})

export default mongoose.model("Category", categorySchema);

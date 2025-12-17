// do przechowywania danych użytkowników
//  i ich ról (klient, pracownik)
import mongoose from 'mongoose';
import PasswordValidator from 'password-validator';
import pkg from 'validator';

const { isEmail } = pkg;

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        minlength: 1,
        validate: {
            validator: isEmail,
            message: 'invalid email'
        }
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
        validate: {
            validator: function(value) {
                const schema = new PasswordValidator();
                return schema
                    .is().min(8)
                    .is().max(100)
                    .has().uppercase()
                    .has().lowercase()
                    .has().digits(2)
                    .has().not().spaces()
                    .validate(value);
            },
            message: 'Password must be 8-100 chars with uppercase, lowercase, and 2+ digits'
        }
    },

    username: {
        type: String,
        required: true,
        minlength: 1,

    },

    role: {
        type: String,
        enum: ['CLIENT', 'WORKER', 'ADMIN'],
        required: true,
        default: 'CLIENT',
    },
    
    refreshTokens: [{
        token: {
            type: String,
            required: true
        },
        createdAt: {
            type: Date,
            default: Date.now,
            expires: 604800 //7 days
        }
    }]
})

export default mongoose.model("User", userSchema);

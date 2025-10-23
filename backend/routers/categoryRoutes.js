import express from 'express';

const categoryRouter = express.Router();


// get all categories
categoryRouter.get('/categories', (req, res) => {
    res.send('all categories');
})

export default categoryRouter;

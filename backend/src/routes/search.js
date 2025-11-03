import express from 'express';
import * as searchController from '../controllers/searchController.js';

const router = express.Router();

router.get('/exchanges', searchController.listExchanges);
router.get('/exchanges/:exchangeId/stocks', searchController.getExchangeStocks);
router.get('/ticker/:ticker', searchController.searchTicker);
router.get('/country/:country', searchController.searchByCountry);
router.get('/sector/:sector', searchController.searchBySector);
router.get('/suggestions', searchController.getSuggestions);

export default router;

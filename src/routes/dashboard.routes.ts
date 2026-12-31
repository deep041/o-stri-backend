import { Router } from 'express';
import { getCategorySales, getSalesTrend, getSummary } from '../controllers/dashboard.controller';

const router = Router();

router.get('/summary', getSummary);
router.get('/sales-trend', getSalesTrend);
router.get('/category-sales', getCategorySales);

export default router;

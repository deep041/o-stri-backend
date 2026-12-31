import { Router } from 'express';
import { createBill, deleteBill, getBill, listBills, updateBill } from '../controllers/bill.controller';
import { validate } from '../middlewares/validate.middleware';
import { createBillSchema } from '../validators/bill.validator';

const router = Router();

router.get('/', listBills);
router.get('/:id', getBill);
router.post('/', validate(createBillSchema), createBill);
router.put('/:id', validate(createBillSchema), updateBill);
router.delete('/:id', deleteBill);

export default router;

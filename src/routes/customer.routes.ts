import { Router } from 'express';
import { createCustomer, deleteCustomer, findCustomer, listCustomers, updateCustomer } from '../controllers/customer.controller';

const router = Router();

router.get('/list', listCustomers);
router.get('/find', findCustomer);
router.get('/', listCustomers);
router.post('/', createCustomer);
router.put('/:id', updateCustomer);
router.delete('/:id', deleteCustomer);

export default router;

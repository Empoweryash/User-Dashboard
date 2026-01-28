import express from 'express';
import { 
  getCountries, 
  getStates, 
  getStatesByCountryId,
  getCities, 
  getAllCitiesHandler, 
  getGenders, 
  getSortOptionsHandler 
} from '../controllers/locationController.js';

const router = express.Router();

// Public endpoints - NO authentication required
router.get('/countries', getCountries);
router.get('/states', getStates);
router.get('/states/:countryId', getStatesByCountryId);
router.get('/cities/:stateId', getCities);
router.get('/all-cities', getAllCitiesHandler);
router.get('/genders', getGenders);
router.get('/sort-options', getSortOptionsHandler);

export default router;

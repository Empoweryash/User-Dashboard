import { 
  getAllCountries, 
  getAllStates, 
  getStatesByCountry,
  getAllCities, 
  getCitiesByState, 
  getGenderOptions, 
  getSortOptions 
} from '../models/locationModel.js';

// Get all countries
export const getCountries = async (req, res) => {
  try {
    const countries = await getAllCountries();
    res.json(countries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all states
export const getStates = async (req, res) => {
  try {
    const states = await getAllStates();
    res.json(states);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get states by country
export const getStatesByCountryId = async (req, res) => {
  try {
    const { countryId } = req.params;
    const states = await getStatesByCountry(countryId);
    res.json(states);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get cities by state
export const getCities = async (req, res) => {
  try {
    const { stateId } = req.params;
    const cities = await getCitiesByState(stateId);
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all cities
export const getAllCitiesHandler = async (req, res) => {
  try {
    const cities = await getAllCities();
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get gender options
export const getGenders = async (req, res) => {
  try {
    const genders = getGenderOptions();
    res.json(genders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get sort options
export const getSortOptionsHandler = async (req, res) => {
  try {
    const sortOptions = getSortOptions();
    res.json(sortOptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

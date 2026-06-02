// Configuración de distribuidora Fuxion
const FUXION_CONFIG = {
  // Web alias en iFuxion (tu URL: ifuxion.com/MAYERLYPARDO)
  webAlias: 'MAYERLYPARDO',
  
  // URLs de iFuxion
  urls: {
    store: 'https://ifuxion.com/MAYERLYPARDO',
    products: 'https://ifuxion.com/MAYERLYPARDO/enrollment/products',
    packs: 'https://ifuxion.com/MAYERLYPARDO/enrollment/packs',
    // Para deep-link a un producto específico (si aplica)
    product: (itemCode) => `https://ifuxion.com/MAYERLYPARDO/enrollment/products`,
  },
  
  // Información del distribuidor
  distributor: {
    name: 'Mayerly Pardo',
    title: 'Empresaria Fuxion',
    phone: '+573123058825',
    email: '',
  },
  
  // Configuración por defecto para API Fuxion
  api: {
    country: 'CO',
    currency: 'COP',
    warehouse: 1,
    priceType: 1,
    customerType: 1,
    language: 1,
  }
};

export default FUXION_CONFIG;

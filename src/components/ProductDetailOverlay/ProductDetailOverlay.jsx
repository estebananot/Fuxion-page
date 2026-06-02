import { useState, useEffect } from 'react';
import { X, ShoppingCart, Star, Truck, Shield, ChevronLeft, ChevronRight, ExternalLink, MessageCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { productService } from '../../api/products';
import FUXION_CONFIG from '../../config/fuxion';
import './ProductDetailOverlay.css';

const ProductDetailOverlay = ({ product, isOpen, onClose }) => {
  const { t } = useLanguage();
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [productDetails, setProductDetails] = useState(null);

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (product?.itemCode && isOpen) {
        setLoadingDetails(true);
        try {
          const details = await productService.getById(product.itemCode);
          setProductDetails(details);
        } catch (err) {
          console.error('Error fetching product details:', err);
        } finally {
          setLoadingDetails(false);
        }
      }
    };

    fetchProductDetails();
  }, [product?.itemCode, isOpen]);

  useEffect(() => {
    setSelectedImage(0);
    setProductDetails(null);
  }, [product]);

  if (!isOpen || !product) return null;

  const productImages = productDetails?.listImages?.length > 0 
    ? productDetails.listImages.map(img => img.imagenGrande || img.imagenMediana || img.imagenPequena)
    : product.images || [
        product.image || 'https://images.unsplash.com/photo-1565958011703-44f9829ba187',
      ];

  const productFeatures = productDetails?.listDetailItem?.[0] 
    ? [
        productDetails.listDetailItem[0].beneficioLng || productDetails.listDetailItem[0].beneficios,
        productDetails.listDetailItem[0].principalesIngrLng || productDetails.listDetailItem[0].principalesIngredientesLng,
        productDetails.listDetailItem[0].preparacionLng || productDetails.listDetailItem[0].preparacion,
        productDetails.listDetailItem[0].recomendacionLng || productDetails.listDetailItem[0].recomendacion,
        productDetails.listDetailItem[0].restriccionesLng || productDetails.listDetailItem[0].restricciones
      ].filter(Boolean)
    : product.features || [];

  const productData = {
    id: product.id || 1,
    name: product.name || product.itemDescriptionNew || product.itemDescription || "Product Name",
    price: product.price || productDetails?.price || 0,
    points: product.points || product.bv || 0,
    description: product.description || product.shortDescription || productDetails?.listDetailItem?.[0]?.descripcionLng || "",
    fullDescription: product.longDescription || productDetails?.listDetailItem?.[0]?.longDetail1 || "",
    images: productImages,
    features: productFeatures,
    rating: product.rating || 0,
    reviews: product.reviews || 0,
    inStock: product.inStock !== undefined ? product.inStock : (product.stockLevel > 0),
    category: product.subcategory || "",
    sku: product.itemCode || "",
    format: product.format || productDetails?.empaque || "",
    ingredients: product.ingredients || "",
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const goToStore = () => {
    window.open(FUXION_CONFIG.urls.products, '_blank');
  };

  const goToWhatsApp = () => {
    const phone = FUXION_CONFIG.distributor.phone?.replace(/[^0-9]/g, '');
    if (phone) {
      const text = encodeURIComponent(`Hola, me interesa "${productData.name}" (${productData.sku}). ¿Me das más información?`);
      window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
    }
  };

  if (loadingDetails) {
    return (
      <div className={`product-detail-overlay ${isOpen ? 'open' : ''}`}>
        <div className="overlay-backdrop" onClick={onClose}></div>
        <div className="product-detail-modal">
          <div className="loading-details">
            <p>Cargando detalles del producto...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`product-detail-overlay ${isOpen ? 'open' : ''}`}>
      <div 
        className="overlay-backdrop" 
        onClick={(e) => {
          e.stopPropagation();
          onClose(e);
        }}
      ></div>
        
      <div className="product-detail-modal">
        <button 
          className="close-button" 
          onClick={(e) => {
            e.stopPropagation();
            onClose(e);
          }}
        >
          <X size={24} />
        </button>

        <div className="modal-content">
          <div className="image-section">
            <div className="main-image-container">
              <img 
                src={productData.images[selectedImage]} 
                alt={productData.name}
                className="main-image"
              />
              {productData.images.length > 1 && (
                <>
                  <button className="nav-button prev" onClick={() => setSelectedImage(p => (p - 1 + productData.images.length) % productData.images.length)}>
                    <ChevronLeft size={24} />
                  </button>
                  <button className="nav-button next" onClick={() => setSelectedImage(p => (p + 1) % productData.images.length)}>
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </div>
            
            {productData.images.length > 1 && (
              <div className="thumbnail-list">
                {productData.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                  >
                    <img src={img} alt={`${productData.name} view ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="info-section">
            <div className="product-header">
              {productData.category && (
                <span className="product-category">{productData.category}</span>
              )}
              <h2 className="product-name">{productData.name}</h2>
              {productData.format && (
                <div className="product-format">{productData.format}</div>
              )}
            </div>

            {productData.rating > 0 && (
              <div className="product-rating">
                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i}
                      size={18}
                      className={i < Math.floor(productData.rating) ? 'filled' : ''}
                    />
                  ))}
                </div>
                <span className="rating-value">{productData.rating.toFixed(1)}</span>
                {productData.reviews > 0 && (
                  <span className="reviews">({productData.reviews} reseñas)</span>
                )}
              </div>
            )}

            <div className="price-section">
              <div className="price-main">
                <span className="price">{formatPrice(productData.price)}</span>
                {productData.points > 0 && (
                  <div className="points-badge">
                    <span className="points-label">{t.points}:</span>
                    <span className="points-value">{productData.points}</span>
                  </div>
                )}
              </div>
              <div className={`stock-status ${productData.inStock ? 'in-stock' : 'out-of-stock'}`}>
                {productData.inStock ? t.inStock : t.outOfStock}
              </div>
            </div>

            {productData.description && (
              <div className="description-section">
                <h3>{t.description}</h3>
                <p className="short-description">{productData.description}</p>
                {productData.fullDescription && (
                  <p className="full-description">{productData.fullDescription}</p>
                )}
              </div>
            )}

            {productData.features.length > 0 && (
              <div className="features-section">
                <h3>{t.keyFeatures}</h3>
                <ul className="features-list">
                  {productData.features.map((feature, index) => (
                    <li key={index} className="feature-item">
                      <div className="feature-dot"></div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {productData.ingredients && (
              <div className="ingredients-section">
                <h3>Ingredientes</h3>
                <p className="ingredients-text">{productData.ingredients}</p>
              </div>
            )}

            {/* Botones de acción */}
            <div className="overlay-actions">
              <button 
                className="buy-now-btn"
                onClick={goToStore}
              >
                <ExternalLink size={20} />
                Comprar en iFuxion
              </button>

              <button 
                className="whatsapp-btn"
                onClick={goToWhatsApp}
              >
                <MessageCircle size={20} />
                Consultar por WhatsApp
              </button>
            </div>

            <div className="info-cards">
              <div className="info-card">
                <Shield size={22} />
                <div>
                  <h4>Producto Original</h4>
                  <p>Garantía Fuxion</p>
                </div>
              </div>
              <div className="info-card">
                <Truck size={22} />
                <div>
                  <h4>Envío a todo Colombia</h4>
                  <p>Por iFuxion</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailOverlay;

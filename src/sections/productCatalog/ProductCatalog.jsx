import { useState, useEffect, useCallback } from 'react';
import { Search, ShoppingCart, Menu, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductDetailOverlay from '../../components/ProductDetailOverlay/ProductDetailOverlay';
import { useLanguage } from '../../context/LanguageContext';
import FUXION_PRODUCTS, { getCategories } from '../../data/products';
import FUXION_CONFIG from '../../config/fuxion';
import './ProductCatalog.css';

const ProductCatalog = () => {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [products] = useState(FUXION_PRODUCTS);
  const [loading] = useState(false);

  const categories = getCategories();

  const filteredProducts =
    selectedCategory === 'ALL'
      ? products
          .filter(
            (product) =>
              (product.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
              (product.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
              (product.shortDescription?.toLowerCase() || '').includes(searchTerm.toLowerCase())
          )
      : products
          .filter(p => p.category === selectedCategory)
          .filter(
            (product) =>
              (product.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
              (product.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
              (product.shortDescription?.toLowerCase() || '').includes(searchTerm.toLowerCase())
          );

  // Abrir detalle en overlay
  const openProductDetail = (product) => {
    const normalizedProduct = {
      ...product,
      images: product.images?.length > 0 ? product.images : [product.image],
    };
    setSelectedProduct(normalizedProduct);
    setIsOverlayOpen(true);
  };

  const closeProductDetail = (e) => {
    if (e) e.stopPropagation();
    setIsOverlayOpen(false);
    setTimeout(() => setSelectedProduct(null), 300);
  };

  const handleAddToCart = (product) => {
    closeProductDetail();
    // Redirigir a iFuxion para completar la compra
    window.open(FUXION_CONFIG.urls.products, '_blank');
  };

  // Ir a iFuxion para comprar
  const goToStore = (e, product) => {
    if (e) e.stopPropagation();
    window.open(FUXION_CONFIG.urls.products, '_blank');
  };

  const flyers = [
    `${import.meta.env.BASE_URL}FLYER1.png`,
    `${import.meta.env.BASE_URL}FLYER2.png`,
    `${import.meta.env.BASE_URL}FLYER3.png`,
  ];
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % flyers.length);
  }, [flyers.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + flyers.length) % flyers.length);
  }, [flyers.length]);

  useEffect(() => {
    const interval = setInterval(nextSlide, 12000);
    return () => clearInterval(interval);
  }, [flyers.length, nextSlide]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="product-page">
      <div className="page-content">
        <main className="main-content">
          {/* HEADER */}
          <header className="page-header">
            <div className="header-left">
              {/* Dropdown de categorías */}
              <div className="category-dropdown">
                <button 
                  className="category-dropdown-btn"
                  onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                >
                  <Menu size={20} />
                  {selectedCategory === 'ALL' 
                    ? t.categories
                    : categories.find(c => c.id === selectedCategory)?.name}
                </button>
                {isCategoryOpen && (
                  <div className="category-dropdown-menu">
                    {categories.map((category) => (
                      <div
                        key={category.id}
                        className={`category-dropdown-item ${
                          selectedCategory === category.id ? 'active' : ''
                        }`}
                        onClick={() => {
                          setSelectedCategory(category.id);
                          setIsCategoryOpen(false);
                        }}
                      >
                        {category.name}
                        <span className="category-count">{category.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Search bar */}
              <div className="search-box">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder={t.search}
                  className="search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Carrusel de flyers */}
            <div className="header-right">
              <div className="news-header">
                <div className="page-carrusel-viewport">
                  <div
                    className="page-carrusel"
                    style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                  >
                    {flyers.map((src, i) => (
                      <img
                        key={src + i}
                        src={src}
                        alt={`Flyer ${i + 1}`}
                        className="image-header"
                      />
                    ))}
                  </div>
                  <button className="carrusel-btn left" onClick={prevSlide}>‹</button>
                  <button className="carrusel-btn right" onClick={nextSlide}>›</button>
                </div>
              </div>
            </div>
          </header>

          {/* Header del contenido */}
          <div className="content-header">
            <div className="content-title">
              <h3>
                {selectedCategory === 'ALL'
                  ? t.all
                  : categories.find((c) => c.id === selectedCategory)?.name}
              </h3>
              <p>
                {t.showing} 1 - {filteredProducts.length} {t.of}{' '}
                {products.length} {t.products}
              </p>
            </div>
          </div>

          {/* Banner de tienda iFuxion */}
          <div className="store-banner">
            <span>🛒 Las compras se realizan en nuestra tienda iFuxion</span>
            <a 
              href={FUXION_CONFIG.urls.products}
              target="_blank"
              rel="noopener noreferrer"
              className="store-banner-link"
            >
              Ir a la Tienda <ExternalLink size={14} />
            </a>
          </div>

          {/* Grid de productos */}
          <div className="products-grid">
            {loading ? (
              <div className="loading-message">
                <p>Cargando productos...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="no-products-message">
                <p>No se encontraron productos</p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product.itemCode || product.id}
                  className="product-item"
                  onClick={() => openProductDetail(product)}
                >
                  <div className="product-card">
                    {/* IMAGEN */}
                    <div className="product-image-container">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="product-image"
                        loading="lazy"
                      />
                      {product.new && (
                        <span className="product-badge new">Nuevo</span>
                      )}
                      {product.featured && !product.new && (
                        <span className="product-badge featured">Destacado</span>
                      )}
                    </div>

                    <div className="product-header">
                      <h4 className="product-name">{product.name}</h4>
                      {product.shortDescription && (
                        <p className="product-description">{product.shortDescription}</p>
                      )}
                      <p className="product-category-label">{product.subcategory}</p>
                    </div>

                    <div className="product-details">
                      <div className="price-section">
                        <div className="price">{formatPrice(product.price)}</div>
                        {product.points > 0 && (
                          <div className="points">PUNTOS: {product.points}</div>
                        )}
                      </div>

                      <div className="product-actions">
                        <button
                          className="add-to-cart-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            openProductDetail(product);
                          }}
                        >
                          <ShoppingCart size={16} />
                          {t.addToCart}
                        </button>
                        
                        <button
                          className="buy-now-btn"
                          onClick={(e) => goToStore(e, product)}
                          title="Comprar en iFuxion"
                        >
                          <ExternalLink size={16} />
                          Comprar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      {/* Overlay del detalle del producto */}
      <ProductDetailOverlay
        product={selectedProduct}
        isOpen={isOverlayOpen}
        onClose={closeProductDetail}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
};

export default ProductCatalog;

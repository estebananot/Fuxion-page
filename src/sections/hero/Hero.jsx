import { motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, Shield, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';
import FUXION_CONFIG from '../../config/fuxion';

const Hero = () => {
  const benefits = [
    { icon: <Leaf size={20} />, text: 'Productos 100% Naturales' },
    { icon: <Shield size={20} />, text: 'Respaldo Científico' },
    { icon: <ShoppingBag size={20} />, text: 'Compra por iFuxion' },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand to-brand-dark text-white">
      {/* Fondo decorativo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-yellow-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 py-20 md:py-28 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-2 bg-white/15 rounded-full text-sm font-semibold mb-6 backdrop-blur-sm">
              {FUXION_CONFIG.distributor.name} — {FUXION_CONFIG.distributor.title}
            </span>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Salud Verdadera para{' '}
              <span className="text-yellow-300">toda tu Familia</span>
            </h1>
            
            <p className="text-lg md:text-xl mb-8 opacity-90 leading-relaxed max-w-xl">
              Descubre los productos premium de Fuxion: limpieza, regeneración y revitalización 
              con ingredientes naturales y respaldo científico. ¡Tu bienestar comienza aquí!
            </p>

            {/* Beneficios */}
            <div className="flex flex-wrap gap-6 mb-10">
              {benefits.map((b, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="text-yellow-300">{b.icon}</span>
                  <span>{b.text}</span>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                href={FUXION_CONFIG.urls.products}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-brand font-bold px-8 py-4 rounded-full text-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
              >
                Ver Productos <ArrowRight size={20} />
              </motion.a>
              
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                href={`https://wa.me/${FUXION_CONFIG.distributor.phone?.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="border-2 border-white/80 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
              >
                Quiero Asesoría
              </motion.a>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative z-10">
              <img 
                src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800"
                alt="Productos Fuxion - Salud y Bienestar"
                className="rounded-3xl shadow-2xl"
              />
            </div>
            {/* Elementos decorativos */}
            <div className="absolute -top-4 -left-4 w-64 h-64 bg-yellow-400/20 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
            <div className="absolute -bottom-4 -right-4 w-64 h-64 bg-white/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          </motion.div>
        </div>
      </div>
      
      {/* Onda decorativa inferior */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" className="w-full h-auto">
          <path fill="#ffffff" fillOpacity="1" d="M0,64L48,58.7C96,53,192,43,288,48C384,53,480,75,576,80C672,85,768,75,864,64C960,53,1056,43,1152,48C1248,53,1344,75,1392,85.3L1440,96L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"></path>
        </svg>
      </div>
    </section>
  );
};

export default Hero;

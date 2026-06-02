import { MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import FUXION_CONFIG from '../../config/fuxion';
import './WhatsAppButton.css';

const WhatsAppButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const phone = FUXION_CONFIG.distributor.phone;
  
  // Si no hay número configurado, no mostrar el botón
  if (!phone) return null;

  const whatsappUrl = `https://wa.me/${phone.replace(/[^0-9]/g, '')}`;

  return (
    <div className={`whatsapp-float ${isOpen ? 'open' : ''}`}>
      {isOpen && (
        <div className="whatsapp-card">
          <div className="whatsapp-card-header">
            <MessageCircle size={20} />
            <span>¿Necesitas ayuda?</span>
          </div>
          <div className="whatsapp-card-body">
            <p>¡Hola! Soy {FUXION_CONFIG.distributor.name}. Escríbeme y te asesoro sobre nuestros productos.</p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-card-btn"
            onClick={() => setIsOpen(false)}
          >
            <MessageCircle size={18} />
            <span>Escríbeme por WhatsApp</span>
          </a>
        </div>
      )}
      
      <button
        className="whatsapp-float-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Chat por WhatsApp"
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
      </button>
    </div>
  );
};

export default WhatsAppButton;

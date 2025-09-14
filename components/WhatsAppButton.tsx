import React from 'react';
import { WhatsAppIcon } from './IconComponents.tsx';

const WhatsAppButton: React.FC = () => {
  const SUPPORT_URL = "https://wa.me/553897319702?text=%F0%9F%91%8B%20Oi!%20Vi%20sobre%20o%20SureBet%20Pro%20no%20site%2FInstagram%0AEstou%20interessado(a)%20em%20conhecer%20melhor%20a%20ferramenta!%0AAtualmente%20uso%20%5BEXCEL%2FOUTRA%20FERRAMENTA%2FNADA%5D%20para%20gerenciar%20minhas%20apostas.%0AMinhas%20principais%20d%C3%BAvidas%20s%C3%A3o%3A%0A%0AComo%20funciona%20o%20Term%C3%B4metro%20Anti-Limita%C3%A7%C3%A3o%3F%0AQual%20o%20investimento%20mensal%3F%0ATem%20teste%20gr%C3%A1tis%20mesmo%3F%0A%0AMeu%20perfil%3A%0A%0AOpero%20com%20surebets%20h%C3%A1%20%5BTEMPO%5D%0ABankroll%20atual%3A%20aproximadamente%20R%24%20%5BVALOR%5D%0AJ%C3%A1%20tive%20%5BSIM%2FN%C3%83O%5D%20contas%20limitadas%0A%0APode%20me%20passar%20mais%20detalhes%3F%20%F0%9F%9A%80";

  return (
    <a
      href={SUPPORT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-40 bg-green-500 text-white p-3 rounded-full shadow-lg hover:bg-green-600 hover:scale-110 transition-transform transform"
      title="Suporte via WhatsApp"
      aria-label="Fale conosco no WhatsApp"
    >
      <WhatsAppIcon className="w-7 h-7" />
    </a>
  );
};

export default WhatsAppButton;
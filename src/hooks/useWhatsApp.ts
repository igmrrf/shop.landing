'use client';

import { useCallback } from 'react';
import { Product, WhatsAppMessage } from '@/lib/types';
import { 
  openWhatsApp, 
  createProductWhatsAppMessage, 
  createGeneralWhatsAppMessage 
} from '@/lib/utils';
import { WHATSAPP_CONFIG } from '@/lib/constants';

interface UseWhatsAppOptions {
  phoneNumber?: string;
  onFallback?: (phoneNumber: string) => void;
}

export function useWhatsApp({ 
  phoneNumber = WHATSAPP_CONFIG.PHONE_NUMBER,
  onFallback 
}: UseWhatsAppOptions = {}) {
  
  const contactForProduct = useCallback((product: Product) => {
    const message = createProductWhatsAppMessage(product);
    openWhatsApp(phoneNumber, message, onFallback);
  }, [phoneNumber, onFallback]);

  const contactGeneral = useCallback(() => {
    const message = createGeneralWhatsAppMessage();
    openWhatsApp(phoneNumber, message, onFallback);
  }, [phoneNumber, onFallback]);

  const contactWithCustomMessage = useCallback((message: WhatsAppMessage) => {
    openWhatsApp(phoneNumber, message, onFallback);
  }, [phoneNumber, onFallback]);

  return {
    contactForProduct,
    contactGeneral,
    contactWithCustomMessage,
    phoneNumber
  };
}
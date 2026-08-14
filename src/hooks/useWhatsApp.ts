'use client';

import { useCallback } from 'react';
import { WHATSAPP_CONFIG } from '@/lib/constants';
import type { Address, Product, WhatsAppMessage } from '@/lib/types';
import {
  createCartWhatsAppMessage,
  createGeneralWhatsAppMessage,
  createProductWhatsAppMessage,
  formatPrice,
  generateWhatsAppMessage,
  openWhatsApp,
} from '@/lib/utils';

interface UseWhatsAppOptions {
  phoneNumber?: string;
  onFallback?: (phoneNumber: string) => void;
}

export function useWhatsApp({
  phoneNumber = WHATSAPP_CONFIG.PHONE_NUMBER,
  onFallback,
}: UseWhatsAppOptions = {}) {
  const contactForProduct = useCallback(
    (product: Product) => {
      const message = createProductWhatsAppMessage(product);
      openWhatsApp(phoneNumber, message, onFallback);
    },
    [phoneNumber, onFallback],
  );

  const contactGeneral = useCallback(() => {
    const message = createGeneralWhatsAppMessage();
    openWhatsApp(phoneNumber, message, onFallback);
  }, [phoneNumber, onFallback]);

  const contactWithCart = useCallback(
    (
      cartItems: Array<{
        product: Product;
        quantity: number;
      }>,
      totalPrice: number,
      totalItems: number,
    ) => {
      const message = createCartWhatsAppMessage(cartItems, totalPrice, totalItems);
      openWhatsApp(phoneNumber, message, onFallback);
    },
    [phoneNumber, onFallback],
  );

  const contactWithCustomMessage = useCallback(
    (message: WhatsAppMessage) => {
      openWhatsApp(phoneNumber, message, onFallback);
    },
    [phoneNumber, onFallback],
  );

  const contactForCheckoutSupport = useCallback(
    (
      cartItems: Array<{
        product: Product;
        quantity: number;
      }>,
      totalPrice: number,
      totalItems: number,
      issue?: string,
    ) => {
      let messageText = 'Hi! I need help with my checkout process.\n\n';

      if (issue) {
        messageText += `*Issue:* ${issue}\n\n`;
      }

      messageText += '📱 *CART DETAILS*\n';
      messageText += '━━━━━━━━━━━━━━━━━━━━\n\n';

      cartItems.forEach((item, index) => {
        const subtotal = item.product.price * item.quantity;
        messageText += `${index + 1}. *${item.product.name}*\n`;
        messageText += `   • Brand: ${item.product.brand}\n`;
        messageText += `   • Condition: ${item.product.condition}\n`;
        messageText += `   • Quantity: ${item.quantity}x\n`;
        messageText += `   • Price: ${formatPrice(subtotal)}\n\n`;
      });

      messageText += '━━━━━━━━━━━━━━━━━━━━\n';
      messageText += `💰 *Total: ${formatPrice(totalPrice)}*\n\n`;
      messageText += 'Can you help me complete this order?';

      const message: WhatsAppMessage = {
        messageType: 'cart',
        cartItems,
        totalPrice,
        totalItems,
      };

      // Override the generated message with our custom checkout message
      const originalGenerateMessage = generateWhatsAppMessage;
      (window as any).tempGenerateMessage = originalGenerateMessage;
      (window as any).generateWhatsAppMessage = () => messageText;

      openWhatsApp(phoneNumber, message, onFallback);

      // Restore original function
      setTimeout(() => {
        (window as any).generateWhatsAppMessage = originalGenerateMessage;
      }, 100);
    },
    [phoneNumber, onFallback],
  );

  const contactForPaymentIssue = useCallback(
    (reference: string, amount: number, issue: string) => {
      const messageText =
        `Hi! I'm having an issue with my payment.\n\n` +
        `*Payment Reference:* ${reference}\n` +
        `*Amount:* ${formatPrice(amount)}\n` +
        `*Issue:* ${issue}\n\n` +
        `Can you help me resolve this?`;

      const message: WhatsAppMessage = {
        messageType: 'general',
      };

      // Override message generation
      const originalGenerateMessage = generateWhatsAppMessage;
      (window as any).tempGenerateMessage = originalGenerateMessage;
      (window as any).generateWhatsAppMessage = () => messageText;

      openWhatsApp(phoneNumber, message, onFallback);

      // Restore original function
      setTimeout(() => {
        (window as any).generateWhatsAppMessage = originalGenerateMessage;
      }, 100);
    },
    [phoneNumber, onFallback],
  );

  const contactForAddressHelp = useCallback(
    (
      cartItems: Array<{
        product: Product;
        quantity: number;
      }>,
      totalPrice: number,
      partialAddress?: Partial<Address>,
    ) => {
      let messageText = 'Hi! I need help with my shipping address during checkout.\n\n';

      if (partialAddress) {
        messageText += '*Current Address Information:*\n';
        if (partialAddress.firstName || partialAddress.lastName) {
          messageText += `Name: ${partialAddress.firstName || ''} ${partialAddress.lastName || ''}\n`;
        }
        if (partialAddress.street) messageText += `Address: ${partialAddress.street}\n`;
        if (partialAddress.city) messageText += `City: ${partialAddress.city}\n`;
        if (partialAddress.state) messageText += `State: ${partialAddress.state}\n`;
        if (partialAddress.postalCode) messageText += `Postal Code: ${partialAddress.postalCode}\n`;
        messageText += '\n';
      }

      messageText += '📱 *ORDER SUMMARY*\n';
      messageText += '━━━━━━━━━━━━━━━━━━━━\n\n';

      cartItems.forEach((item, index) => {
        messageText += `${index + 1}. ${item.product.name} (${item.quantity}x)\n`;
      });

      messageText += `\n💰 *Total: ${formatPrice(totalPrice)}*\n\n`;
      messageText += 'Can you help me complete my address and place this order?';

      const message: WhatsAppMessage = {
        messageType: 'cart',
        cartItems,
        totalPrice,
        totalItems: cartItems.reduce((sum, item) => sum + item.quantity, 0),
      };

      // Override message generation
      const originalGenerateMessage = generateWhatsAppMessage;
      (window as any).tempGenerateMessage = originalGenerateMessage;
      (window as any).generateWhatsAppMessage = () => messageText;

      openWhatsApp(phoneNumber, message, onFallback);

      // Restore original function
      setTimeout(() => {
        (window as any).generateWhatsAppMessage = originalGenerateMessage;
      }, 100);
    },
    [phoneNumber, onFallback],
  );

  const contactForOrderCompletion = useCallback(
    (orderDetails: {
      orderNumber: string;
      items: Array<{ product: Product; quantity: number }>;
      total: number;
      shippingAddress: Address;
      paymentReference?: string;
    }) => {
      let messageText = 'Hi! I want to complete my order via WhatsApp.\n\n';

      messageText += `*Order Number:* ${orderDetails.orderNumber}\n`;
      if (orderDetails.paymentReference) {
        messageText += `*Payment Reference:* ${orderDetails.paymentReference}\n`;
      }
      messageText += '\n';

      messageText += '*SHIPPING ADDRESS:*\n';
      messageText += `${orderDetails.shippingAddress.firstName} ${orderDetails.shippingAddress.lastName}\n`;
      messageText += `${orderDetails.shippingAddress.street}\n`;
      messageText += `${orderDetails.shippingAddress.city}, ${orderDetails.shippingAddress.state} ${orderDetails.shippingAddress.postalCode}\n`;
      messageText += `Phone: ${orderDetails.shippingAddress.phone}\n`;
      messageText += `Email: ${orderDetails.shippingAddress.email}\n\n`;

      messageText += '*ORDER ITEMS:*\n';
      messageText += '━━━━━━━━━━━━━━━━━━━━\n\n';

      orderDetails.items.forEach((item, index) => {
        const subtotal = item.product.price * item.quantity;
        messageText += `${index + 1}. *${item.product.name}*\n`;
        messageText += `   • Brand: ${item.product.brand}\n`;
        messageText += `   • Condition: ${item.product.condition}\n`;
        messageText += `   • Quantity: ${item.quantity}x\n`;
        messageText += `   • Price: ${formatPrice(subtotal)}\n\n`;
      });

      messageText += '━━━━━━━━━━━━━━━━━━━━\n';
      messageText += `💰 *Total: ${formatPrice(orderDetails.total)}*\n\n`;
      messageText +=
        'Please confirm this order and let me know the next steps for payment and delivery.';

      const message: WhatsAppMessage = {
        messageType: 'cart',
        cartItems: orderDetails.items,
        totalPrice: orderDetails.total,
        totalItems: orderDetails.items.reduce((sum, item) => sum + item.quantity, 0),
      };

      // Override message generation
      const originalGenerateMessage = generateWhatsAppMessage;
      (window as any).tempGenerateMessage = originalGenerateMessage;
      (window as any).generateWhatsAppMessage = () => messageText;

      openWhatsApp(phoneNumber, message, onFallback);

      // Restore original function
      setTimeout(() => {
        (window as any).generateWhatsAppMessage = originalGenerateMessage;
      }, 100);
    },
    [phoneNumber, onFallback],
  );

  return {
    contactForProduct,
    contactGeneral,
    contactWithCart,
    contactWithCustomMessage,
    contactForCheckoutSupport,
    contactForPaymentIssue,
    contactForAddressHelp,
    contactForOrderCompletion,
    phoneNumber,
  };
}

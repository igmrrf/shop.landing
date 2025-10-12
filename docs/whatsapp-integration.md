# WhatsApp Integration Documentation

## Overview

The WhatsApp integration provides a seamless way for customers to contact the business directly through WhatsApp with pre-filled messages containing product information.

## Components

### WhatsAppCTA Component

A floating action button that appears on all pages, allowing users to quickly contact via WhatsApp.

```tsx
import WhatsAppCTA from '@/components/WhatsAppCTA';

// Basic usage (general inquiry)
<WhatsAppCTA />

// With custom message
<WhatsAppCTA message={customMessage} />

// With custom phone number
<WhatsAppCTA phoneNumber="+1234567890" />
```

### useWhatsApp Hook

A custom hook that provides WhatsApp functionality throughout the application.

```tsx
import { useWhatsApp } from '@/hooks/useWhatsApp';

function MyComponent() {
  const { contactForProduct, contactGeneral } = useWhatsApp();
  
  // Contact about specific product
  const handleProductInquiry = () => {
    contactForProduct(product);
  };
  
  // General contact
  const handleGeneralInquiry = () => {
    contactGeneral();
  };
}
```

## Configuration

### Environment Variables

Set the WhatsApp phone number in your environment variables:

```env
NEXT_PUBLIC_WHATSAPP_PHONE=1234567890
```

### Constants Configuration

Update the WhatsApp configuration in `src/lib/constants.ts`:

```typescript
export const WHATSAPP_CONFIG = {
  PHONE_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '1234567890',
  TEMPLATES: {
    PRODUCT_INQUIRY: 'Hi! I\'m interested in the {productName}{condition}{price}. Is it still available?',
    GENERAL_INQUIRY: 'Hi! I\'d like to know more about your products. Can you help me?',
    // Add more templates as needed
  }
};
```

## Message Templates

The system supports different message types:

### Product-Specific Messages

Automatically includes product name, condition, and price:

```
"Hi! I'm interested in the iPhone 15 Pro (new) listed for $999.00. Is it still available?"
```

### General Messages

For general inquiries:

```
"Hi! I'd like to know more about your products. Can you help me?"
```

## Utility Functions

### generateWhatsAppMessage(message: WhatsAppMessage)

Creates formatted message text based on message type and product information.

### generateWhatsAppUrl(phoneNumber: string, message: WhatsAppMessage)

Generates complete WhatsApp URL with encoded message.

### openWhatsApp(phoneNumber: string, message: WhatsAppMessage, fallbackCallback?)

Opens WhatsApp with proper fallback handling for different devices and scenarios.

## Error Handling

The integration includes comprehensive error handling:

1. **Invalid phone numbers**: Basic validation and cleanup
2. **WhatsApp unavailable**: Fallback to copying phone number to clipboard
3. **Popup blocked**: Alternative opening methods
4. **Mobile vs Desktop**: Different opening strategies

## Responsive Design

The floating CTA is fully responsive:

- **Mobile**: 56px (14 × 14) button size
- **Desktop**: 64px (16 × 16) button size
- **Positioning**: Fixed bottom-right with proper spacing
- **Animations**: Smooth hover effects and pulse animation

## Accessibility

- Proper ARIA labels and titles
- Keyboard navigation support
- Focus indicators
- Screen reader friendly

## Integration Examples

### Main Product Page

```tsx
import WhatsAppCTA from '@/components/WhatsAppCTA';

export default function HomePage() {
  return (
    <div>
      {/* Page content */}
      <WhatsAppCTA />
    </div>
  );
}
```

### Product Detail Page

```tsx
import WhatsAppCTA from '@/components/WhatsAppCTA';
import { createProductWhatsAppMessage } from '@/lib/utils';

export default function ProductPage({ product }) {
  return (
    <div>
      {/* Page content */}
      <WhatsAppCTA message={createProductWhatsAppMessage(product)} />
    </div>
  );
}
```

### Custom Component Integration

```tsx
import { useWhatsApp } from '@/hooks/useWhatsApp';

function ProductCard({ product }) {
  const { contactForProduct } = useWhatsApp();
  
  return (
    <div>
      {/* Product info */}
      <button onClick={() => contactForProduct(product)}>
        Ask about this product
      </button>
    </div>
  );
}
```

## Testing

To test the WhatsApp integration:

1. **Development**: Use a test phone number
2. **Mobile**: Test on actual mobile devices
3. **Desktop**: Verify WhatsApp Web opens correctly
4. **Fallback**: Test with WhatsApp unavailable scenarios

## Customization

### Styling

The WhatsApp CTA uses Tailwind CSS classes and can be customized:

```tsx
<WhatsAppCTA className="bottom-4 right-4 w-12 h-12" />
```

### Custom Fallback Handling

```tsx
const customFallback = (phoneNumber: string) => {
  // Custom fallback logic
  alert(`Call us at ${phoneNumber}`);
};

<WhatsAppCTA onFallback={customFallback} />
```

## Best Practices

1. **Phone Number Format**: Use international format (+1234567890)
2. **Message Length**: Keep messages concise and clear
3. **Error Handling**: Always provide fallback options
4. **Testing**: Test on multiple devices and browsers
5. **Privacy**: Don't include sensitive information in URLs
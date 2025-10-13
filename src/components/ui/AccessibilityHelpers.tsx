'use client';

import { useEffect, useRef, useState } from 'react';

// Skip to main content link for keyboard users
export function SkipToMainContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-white px-4 py-2 rounded-lg z-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
    >
      Skip to main content
    </a>
  );
}

// Announce important changes to screen readers
export function LiveRegion({ 
  message, 
  priority = 'polite' 
}: { 
  message: string; 
  priority?: 'polite' | 'assertive' | 'off';
}) {
  return (
    <div
      aria-live={priority}
      aria-atomic="true"
      className="sr-only"
    >
      {message}
    </div>
  );
}

// Focus management for modal-like components
export function FocusTrap({ 
  children, 
  isActive = true,
  restoreFocus = true 
}: { 
  children: React.ReactNode;
  isActive?: boolean;
  restoreFocus?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isActive) return;

    // Store the previously focused element
    if (restoreFocus) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    }

    const container = containerRef.current;
    if (!container) return;

    // Get all focusable elements
    const getFocusableElements = () => {
      return container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) as NodeListOf<HTMLElement>;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const focusableElements = getFocusableElements();
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    // Focus the first element
    const focusableElements = getFocusableElements();
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      
      // Restore focus when component unmounts
      if (restoreFocus && previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [isActive, restoreFocus]);

  if (!isActive) {
    return <>{children}</>;
  }

  return (
    <div ref={containerRef}>
      {children}
    </div>
  );
}

// Keyboard navigation helper for custom components
export function useKeyboardNavigation(
  items: HTMLElement[],
  options: {
    loop?: boolean;
    orientation?: 'horizontal' | 'vertical';
    onSelect?: (index: number) => void;
  } = {}
) {
  const { loop = true, orientation = 'vertical', onSelect } = options;
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleKeyDown = (e: KeyboardEvent) => {
    const isVertical = orientation === 'vertical';
    const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight';
    const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft';

    switch (e.key) {
      case nextKey:
        e.preventDefault();
        setCurrentIndex(prev => {
          const next = prev + 1;
          if (next >= items.length) {
            return loop ? 0 : prev;
          }
          return next;
        });
        break;

      case prevKey:
        e.preventDefault();
        setCurrentIndex(prev => {
          const next = prev - 1;
          if (next < 0) {
            return loop ? items.length - 1 : prev;
          }
          return next;
        });
        break;

      case 'Home':
        e.preventDefault();
        setCurrentIndex(0);
        break;

      case 'End':
        e.preventDefault();
        setCurrentIndex(items.length - 1);
        break;

      case 'Enter':
      case ' ':
        e.preventDefault();
        onSelect?.(currentIndex);
        break;
    }
  };

  useEffect(() => {
    if (items[currentIndex]) {
      items[currentIndex].focus();
    }
  }, [currentIndex, items]);

  return { currentIndex, handleKeyDown };
}

// Screen reader only text
export function ScreenReaderOnly({ children }: { children: React.ReactNode }) {
  return (
    <span className="sr-only">
      {children}
    </span>
  );
}

// Loading announcement for screen readers
export function LoadingAnnouncement({ 
  isLoading, 
  loadingText = "Loading...",
  completedText = "Loading completed" 
}: {
  isLoading: boolean;
  loadingText?: string;
  completedText?: string;
}) {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (isLoading) {
      setAnnouncement(loadingText);
    } else {
      // Announce completion after a brief delay
      const timer = setTimeout(() => {
        setAnnouncement(completedText);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isLoading, loadingText, completedText]);

  return (
    <LiveRegion message={announcement} priority="polite" />
  );
}

// Form field error announcement
export function FieldErrorAnnouncement({ 
  error, 
  fieldName 
}: { 
  error?: string; 
  fieldName: string;
}) {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (error) {
      setAnnouncement(`${fieldName} field has an error: ${error}`);
    } else {
      setAnnouncement('');
    }
  }, [error, fieldName]);

  return (
    <LiveRegion message={announcement} priority="assertive" />
  );
}

// Progress announcement for multi-step processes
export function ProgressAnnouncement({ 
  currentStep, 
  totalSteps, 
  stepName 
}: {
  currentStep: number;
  totalSteps: number;
  stepName: string;
}) {
  const announcement = `Step ${currentStep} of ${totalSteps}: ${stepName}`;
  
  return (
    <LiveRegion message={announcement} priority="polite" />
  );
}

// High contrast mode detector
export function useHighContrastMode() {
  const [isHighContrast, setIsHighContrast] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: high)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      setIsHighContrast(e.matches);
    };

    setIsHighContrast(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return isHighContrast;
}

// Reduced motion detector
export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return prefersReducedMotion;
}

// Checkout-specific accessibility announcements
export function CheckoutAccessibilityAnnouncements({ 
  step, 
  isProcessing, 
  errors 
}: {
  step: 'shipping' | 'payment' | 'confirmation';
  isProcessing: boolean;
  errors: Record<string, string | undefined>;
}) {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const stepNames = {
      shipping: 'Shipping Information',
      payment: 'Payment Details',
      confirmation: 'Order Confirmation'
    };

    setAnnouncement(`Now on ${stepNames[step]} step`);
  }, [step]);

  useEffect(() => {
    if (isProcessing) {
      setAnnouncement('Processing your request, please wait...');
    }
  }, [isProcessing]);

  useEffect(() => {
    const errorMessages = Object.values(errors).filter(Boolean);
    if (errorMessages.length > 0) {
      setAnnouncement(`Form has ${errorMessages.length} error${errorMessages.length > 1 ? 's' : ''}: ${errorMessages.join(', ')}`);
    }
  }, [errors]);

  return (
    <LiveRegion message={announcement} priority="assertive" />
  );
}

// Focus management for checkout steps
export function useCheckoutFocus(step: string) {
  const stepRefs = useRef<Record<string, HTMLElement | null>>({});

  const registerStepRef = (stepName: string, element: HTMLElement | null) => {
    stepRefs.current[stepName] = element;
  };

  useEffect(() => {
    const element = stepRefs.current[step];
    if (element) {
      // Focus the step container after a brief delay to ensure rendering is complete
      setTimeout(() => {
        element.focus();
      }, 100);
    }
  }, [step]);

  return { registerStepRef };
}
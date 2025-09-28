declare global {
  interface Window {
    posthog?: {
      init: (apiKey: string, options: any) => void;
      capture: (event: string, properties?: any) => void;
      identify: (userId: string, properties?: any) => void;
      reset: () => void;
    };
  }
}

class Analytics {
  private isInitialized = false;

  init() {
    if (this.isInitialized || typeof window === 'undefined') return;

    const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
    const posthogHost = import.meta.env.VITE_POSTHOG_HOST || 'https://eu.posthog.com';

    // Don't initialize if no PostHog key is provided
    if (!posthogKey) {
      console.warn('PostHog key not found. Analytics will be disabled.');
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://app.posthog.com/static/array.js';
    script.onload = () => {
      if (window.posthog) {
        window.posthog.init(posthogKey, {
          api_host: posthogHost,
          capture_pageview: true,
          disable_session_recording: false,
        });
        this.isInitialized = true;
      }
    };
    document.head.appendChild(script);
  }

  track(event: string, properties?: Record<string, any>) {
    if (window.posthog && this.isInitialized) {
      window.posthog.capture(event, properties);
    }
  }

  trackProductView(product: { id: string; title: string; price_sek: number; category: string }) {
    this.track('view_product', {
      product_id: product.id,
      product_name: product.title,
      price: product.price_sek / 100,
      currency: 'SEK',
      category: product.category,
    });
  }

  trackAddToCart(product: { id: string; title: string; price_sek: number }, quantity: number) {
    this.track('add_to_cart', {
      product_id: product.id,
      product_name: product.title,
      price: product.price_sek / 100,
      quantity,
      currency: 'SEK',
      value: (product.price_sek * quantity) / 100,
    });
  }

  trackBeginCheckout(cartTotal: number, itemCount: number) {
    this.track('begin_checkout', {
      value: cartTotal / 100,
      currency: 'SEK',
      num_items: itemCount,
    });
  }

  trackPurchase(order: {
    id: string;
    total_sek: number;
    order_number: string;
    items: Array<{ product_id: string; product_title: string; qty: number; unit_price_sek: number }>;
  }) {
    this.track('purchase', {
      order_id: order.id,
      order_number: order.order_number,
      value: order.total_sek / 100,
      currency: 'SEK',
      num_items: order.items.reduce((sum, item) => sum + item.qty, 0),
      items: order.items.map(item => ({
        product_id: item.product_id,
        product_name: item.product_title,
        quantity: item.qty,
        price: item.unit_price_sek / 100,
      })),
    });
  }

  trackLowStock(productTitle: string, currentStock: number) {
    this.track('low_stock_alert', {
      product_name: productTitle,
      stock_level: currentStock,
    });
  }

  trackAdminAction(action: string, details?: Record<string, any>) {
    this.track('admin_action', {
      action,
      ...details,
    });
  }
  identify(userId: string, properties?: Record<string, any>) {
    if (window.posthog) {
      window.posthog.identify(userId, properties);
    }
  }
}

export const analytics = new Analytics();
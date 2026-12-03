export const trackPixel = (event, params = {}) => {
  try {
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', event, params);
    }
  } catch (_) {}
};

export const pixelContents = (items = []) =>
  items.map((i) => ({
    id: String(i.id ?? i.productId),
    quantity: Number(i.qty || i.quantity || 1),
    item_price: Number(i.price) || 0,
  }));

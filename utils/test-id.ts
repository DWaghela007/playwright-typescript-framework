/** "Sauce Labs Bolt T-Shirt" → "sauce-labs-bolt-t-shirt" (the app's data-test id format). */
export const toTestId = (productName: string) =>
  productName.toLowerCase().trim().replace(/\s+/g, '-');

import { expect, test } from '@playwright/test';

test.describe('E2E User Flows', () => {
  test('Complete purchase flow: browse, add to cart, checkout', async ({ page }) => {
    // Navigate to homepage
    await page.goto('/');

    // Wait for products to load and click on the first product
    // We assume there's a product card with a link to product details
    const firstProductLink = page.locator('a[href^="/product/"]').first();
    await firstProductLink.waitFor({ state: 'visible' });
    await firstProductLink.click();

    // Verify we are on the product details page
    await expect(page).toHaveURL(/\/product\/.+/);

    // Click "Add to Cart" button
    const addToCartButton = page.getByRole('button', { name: /add to cart/i }).first();
    await addToCartButton.waitFor({ state: 'visible' });
    await addToCartButton.click();

    // Verify the cart sidebar appears
    await expect(page.getByText('Shopping Cart')).toBeVisible();
    // Wait for the slide-in animation to finish
    await page.waitForTimeout(500);

    // Click "Checkout" in the cart sidebar
    const checkoutButton = page.getByRole('button', { name: /proceed to checkout/i });
    await checkoutButton.evaluate((node) => node.click());

    // Wait for navigation to checkout page
    await expect(page).toHaveURL(/\/checkout/);

    // Verify we are on the shipping step
    await expect(page.getByRole('heading', { name: 'Shipping Information' })).toBeVisible();

    // Fill out the shipping form with valid Nigerian mock data
    await page.getByPlaceholder('Enter first name').fill('John');
    await page.getByPlaceholder('Enter last name').fill('Doe');
    await page.getByPlaceholder('you@example.com').fill('john@example.com');
    await page.getByPlaceholder('0801 234 5678').fill('08012345678');
    await page.getByPlaceholder('123 Example Street').fill('123 Main St');
    await page.getByPlaceholder('City').fill('Lagos');
    await page.getByRole('combobox', { name: /state/i }).selectOption('Lagos');
    await page.getByPlaceholder('100001').fill('100001');

    // Click Continue to Payment
    const continueToPayment = page.getByRole('button', { name: /continue to payment/i });
    // Make sure button is enabled
    await expect(continueToPayment).toBeEnabled();
    await continueToPayment.click();

    // Verify we reached the payment step
    await expect(page.getByText(/payment method/i)).toBeVisible();
  });
});

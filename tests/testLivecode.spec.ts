
import { test, expect } from '@playwright/test';

test('Verify get cart details successfully', async ({ request }) => {

    const baseURL = 'https://dummyjson.com';
    const cartId = 1;

    // Write your API Request here
    const response = await request.get(`${baseURL}/carts/1`)
    // console.log(response)
    const responseBody = await response.json();
    // console.log(responseBody)
    await test.step('1 - Verify HTTP Status Code', async () => {
        expect(response.status()).toBe(200);
    });

    await test.step('2 - Verify Cart ID', async () => {
        expect(cartId).toEqual(responseBody.id);
    });

    await test.step('3 - Verify Products', async () => {
        expect(Array.isArray(responseBody.products)).toBe(true);
        expect(responseBody.products).not.toBeNull();
        expect(responseBody.products.length).toBeGreaterThan(0);
    });

    await test.step('4 - Verify Product Data', async () => {
        const bodyProducts = responseBody.products
        const seenId = new Set<number>;
        const dupId = new Set<number>;
        for (const resBody of responseBody.products) {
            if (seenId.has(resBody.id)) dupId.add(resBody.id)
            else seenId.add(resBody.id)
        }
        expect([...dupId]).toEqual([])

        for (const bodyProduct of bodyProducts) {
            expect(bodyProduct.quantity).toBeGreaterThan(0);
        }
    });

    await test.step('5 - Verify Discount Percentage', async () => {
        for (const body of responseBody.products) {
            expect(body.discountPercentage).toBeGreaterThanOrEqual(0);
            expect(body.discountPercentage).toBeLessThanOrEqual(100);
            // console.log(`ID ${body.id}: Discount percentage is ${body.discountPercentage}`)
        }
    });

    await test.step('6 - Verify Product Discounted Total', async () => {
        for (const body of responseBody.products) {
            const sumProd =
                body.total - ((body.total * body.discountPercentage) / 100)
            expect(Number(sumProd.toFixed(2))).toEqual(body.discountedTotal);
            // console.log(`ID ${body.id}: Total Product when discount : ${body.discountedTotal}`)
        }
    });

    await test.step('7 - Verify Cart Discounted Total', async () => {
        const sum = responseBody.products.reduce((sumOfDis: number, value: any) => {
            return sumOfDis + value.discountedTotal;
        }, 0)
        expect(Number(sum.toFixed(2))).toEqual(responseBody.discountedTotal)
    });

    await test.step('8 - Verify Total Discount Amount', async () => {
        const totalDiscountAmount = Number(
            (responseBody.total - responseBody.discountedTotal).toFixed(2)
        );
        const lineDiscountTotal = responseBody.products.reduce(
            (sum: number, product: any) => sum + (product.total - product.discountedTotal),
            0
        );

        expect(totalDiscountAmount).toBeGreaterThan(0);
        expect(totalDiscountAmount).toBeCloseTo(lineDiscountTotal, 2);
    });
});


import { test, expect } from '@playwright/test';

test('Verify create payment successfully', async ({ request }) => {

    const baseURL = 'https://dummyjson.com';
    const payload = {
        userId: 1,
        products: [
            { id: 1, quantity: 2 },
            { id: 2, quantity: 3 }
        ]
    };
    // const response = await new PaymentApi(request).createPayment(baseURL, token, payload);
    const response = await request.post(`${baseURL}/carts/add`, {
        data: payload,
    });
    const responseBody = await response.json();
    // console.log(responseBody);
    await test.step('1 - Verify response status and body', async () => {
        expect(response.status()).toBe(201);
    });


    await test.step('2 - Verify response body : Cart ID is number and greater than 0', async () => {
        expect(responseBody).toHaveProperty('id', expect.any(Number));
        expect(responseBody.id).toBeGreaterThan(0);
    });

    await test.step('3 - Verify response body : User ID is number', async () => {
        expect(responseBody.userId).toBe(payload.userId);
    });

    await test.step('4 - Verify response body : ProductsID and Quantities', async () => {
        // If response have send data to 3 products, then we need to verify the response body with payload products
        for (let i =0; i< payload.products.length; i++) {
            const productPayload = payload.products[i].id; //
            const quantityPayload = payload.products[i].quantity;
            const resultResponse = responseBody.products.find((el: any) => el.id === productPayload);
            expect(resultResponse).toBeDefined();
            expect(productPayload).toEqual(resultResponse.id);
            expect(quantityPayload).toEqual(resultResponse.quantity);
        }
        expect(responseBody.products.length).toEqual(payload.products.length);
    });

    await test.step('5 - Verify response body : Total Products', async () => {
        // console.log('Total Products:', responseBody.totalProducts);
        // console.log('Payload Products Length:', payload.products.length);
        expect(responseBody.totalProducts).toEqual(payload.products.length);
    });

    await test.step('6 - Verify response body : Total Quantity', async () => {
        const totalQuantity = responseBody.products.reduce((a: number, data: any) => {
            return a + data.quantity;
        }, 0);
        // console.log('Total Quantity:', totalQuantity);
        // console.log('Response Total Quantity:', responseBody.totalQuantity);
        expect(totalQuantity).toEqual(responseBody.totalQuantity);
    });

    await test.step('7 - Verify response body : Total Amount', async () => {
        for (let i = 0; i < responseBody.products.length; i++) {
            const totalQuantityWithPrice = responseBody.products[i].quantity * responseBody.products[i].price;
            expect(Number(totalQuantityWithPrice.toFixed(2))).toEqual(responseBody.products[i].total);
        }
    })
    await test.step('8 - Verify response body : Discount Total', async () => {
            expect(responseBody.discountedTotal).toBeLessThanOrEqual(responseBody.total);
    });

    await test.step('9 - Verify response body : Cart Total Amount', async () => {
        // cartTotal = totalQuantity * price
        const cartTotal = responseBody.products.reduce((a: number, data: any) => {
            return a + (data.quantity * data.price);
        }, 0);
        // console.log('Cart Total:', cartTotal);
        // console.log('Response Total:', responseBody.total);
        expect(Number(cartTotal.toFixed(2))).toEqual(responseBody.total);
    })

});

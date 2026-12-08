import type { APIRequestContext } from '@playwright/test';

export interface CreatePaymentPayload {
    orderId: string;
    merchantId: string;
    amount: number;
    currency: string;
    paymentMethod: string;
}

export class PaymentApi {
    constructor(private readonly request: APIRequestContext) {}

    createPayment(url: string, token: string, payload: CreatePaymentPayload) {
        return this.request.post(url, {
            headers: { Authorization: `Bearer ${token}` },
            data: payload,
        });
    }
}

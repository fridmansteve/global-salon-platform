declare module "react-native-razorpay" {
  export type RazorpayCheckoutOptions = {
    key: string;
    amount: string;
    currency: string;
    order_id: string;
    name?: string;
    description?: string;
    image?: string;
    prefill?: {
      name?: string;
      email?: string;
      contact?: string;
    };
    theme?: { color?: string };
    notes?: Record<string, string>;
    timeout?: number;
    retry?: { enabled: boolean; max_count?: number };
    readonly?: { email?: boolean; contact?: boolean; name?: boolean };
  };

  export type RazorpayCheckoutSuccess = {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  };

  export type RazorpayCheckoutError = {
    code: number;
    description: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: Record<string, string>;
  };

  export default class RazorpayCheckout {
    static open(
      options: RazorpayCheckoutOptions,
    ): Promise<RazorpayCheckoutSuccess>;
    static onExternalWalletSelection(
      callback: (event: { external_wallet: string }) => void,
    ): void;
  }
}

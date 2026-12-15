/** Зона доставки. */
export type DeliveryZone = "standard" | "remote";

/** Ответ перевозчика в формате snake_case: { rate_cents, cur }. */
export interface SnakeCaseCarrierRate {
  rate_cents: number;
  cur: string;
}

/** Ответ перевозчика в формате camelCase: { rateCents, currency }. */
export interface CamelCaseCarrierRate {
  rateCents: number;
  currency: string;
}

/** Перевозчик может ответить в любом из двух форматов. */
export type CarrierRateResponse = SnakeCaseCarrierRate | CamelCaseCarrierRate;

/** Клиент перевозчика: возвращает базовую цену доставки. */
export interface CarrierClient {
  getRate(zone: DeliveryZone, weightGrams: number): CarrierRateResponse;
}

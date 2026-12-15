import type { CarrierClient, CarrierRateResponse, DeliveryZone } from "./carrier.js";
import type { Money } from "./money.js";

/** Запрос на расчёт доставки. */
export interface DeliveryQuoteRequest {
  zone: DeliveryZone;
  weightGrams: number;
}

/** Код предупреждения, который можно показать покупателю. */
export type WarningCode = "REMOTE_ZONE";

/** Публичный результат расчёта: его используют другие модули. */
export interface DeliveryQuote {
  feeCents: number;
  etaDays: number;
  warningCode: WarningCode | null;
}

const STANDARD_ETA_DAYS = 2;
const REMOTE_ETA_DAYS = 5;
const REMOTE_SURCHARGE_CENTS = 500;

/**
 * Приводит ответ перевозчика к внутреннему типу Money.
 * Перевозчик присылает цену в одном из двух форматов: { rate_cents, cur } или { rateCents, currency }.
 * Формат определяется оператором in, поэтому поле rate_cents учитывается и в прототипе объекта.
 */
function normalizeCarrierRate(response: CarrierRateResponse): Money {
  if ("rate_cents" in response) {
    return { amountCents: response.rate_cents, currency: response.cur };
  }
  return { amountCents: response.rateCents, currency: response.currency };
}

export class DeliveryQuoteService {
  private readonly carrier: CarrierClient;

  constructor(carrier: CarrierClient) {
    this.carrier = carrier;
  }

  quote(request: DeliveryQuoteRequest): DeliveryQuote {
    const response = this.carrier.getRate(request.zone, request.weightGrams);
    const carrierRate = normalizeCarrierRate(response);

    if (request.zone === "remote") {
      return {
        feeCents: carrierRate.amountCents + REMOTE_SURCHARGE_CENTS,
        etaDays: REMOTE_ETA_DAYS,
        warningCode: "REMOTE_ZONE",
      };
    }

    return {
      feeCents: carrierRate.amountCents,
      etaDays: STANDARD_ETA_DAYS,
      warningCode: null,
    };
  }
}

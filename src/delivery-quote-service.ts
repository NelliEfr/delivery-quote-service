import type { CarrierClient, DeliveryZone } from "./carrier.js";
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

export class DeliveryQuoteService {
  private readonly carrier: CarrierClient;

  constructor(carrier: CarrierClient) {
    this.carrier = carrier;
  }

  quote(request: DeliveryQuoteRequest): DeliveryQuote {
    const response = this.carrier.getRate(request.zone, request.weightGrams);

    // Перевозчик присылает цену в одном из двух форматов.
    // Приводим оба формата к внутреннему типу Money.
    let carrierRate: Money;
    if ("rate_cents" in response) {
      carrierRate = { amountCents: response.rate_cents, currency: response.cur };
    } else {
      carrierRate = { amountCents: response.rateCents, currency: response.currency };
    }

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

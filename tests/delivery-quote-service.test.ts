import { describe, expect, it } from "vitest";
import type { CarrierClient, CarrierRateResponse } from "../src/carrier.js";
import { DeliveryQuoteService } from "../src/delivery-quote-service.js";

/** Заглушка перевозчика: всегда возвращает заранее заданный ответ. */
function carrierReturning(response: CarrierRateResponse): CarrierClient {
  return {
    getRate: () => response,
  };
}

describe("DeliveryQuoteService.quote", () => {
  it("стандартная доставка, ответ { rateCents, currency }: цена перевозчика, 2 дня, без предупреждения", () => {
    const service = new DeliveryQuoteService(
      carrierReturning({ rateCents: 1200, currency: "RUB" }),
    );

    const quote = service.quote({ zone: "standard", weightGrams: 1000 });

    expect(quote).toEqual({ feeCents: 1200, etaDays: 2, warningCode: null });
  });

  it("удалённая зона, ответ { rate_cents, cur }: наценка 500, 5 дней, предупреждение REMOTE_ZONE", () => {
    const service = new DeliveryQuoteService(
      carrierReturning({ rate_cents: 1200, cur: "RUB" }),
    );

    const quote = service.quote({ zone: "remote", weightGrams: 1000 });

    expect(quote).toEqual({ feeCents: 1700, etaDays: 5, warningCode: "REMOTE_ZONE" });
  });
});

/**
 * Characterization-тесты: фиксируют текущее поведение quote() перед выносом normalizeCarrierRate().
 * Ожидаемые значения получены запуском исходной реализации (коммит 5bf41a0), а не выведены из README.
 * Покрывают сочетания зоны и формата ответа, которых нет в тестах выше (B3 и B4 в docs/refactoring-contract.md).
 */
describe("DeliveryQuoteService.quote: characterization", () => {
  it("стандартная доставка, ответ { rate_cents, cur }: полный результат без предупреждения", () => {
    const service = new DeliveryQuoteService(
      carrierReturning({ rate_cents: 1200, cur: "RUB" }),
    );

    const quote = service.quote({ zone: "standard", weightGrams: 1000 });

    expect(quote).toStrictEqual({ feeCents: 1200, etaDays: 2, warningCode: null });
  });

  it("удалённая зона, ответ { rateCents, currency }: наценка 500, 5 дней, предупреждение REMOTE_ZONE", () => {
    const service = new DeliveryQuoteService(
      carrierReturning({ rateCents: 1200, currency: "RUB" }),
    );

    const quote = service.quote({ zone: "remote", weightGrams: 1000 });

    expect(quote).toStrictEqual({ feeCents: 1700, etaDays: 5, warningCode: "REMOTE_ZONE" });
  });
});

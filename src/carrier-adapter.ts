/**
 * Адаптер перевозчика: переводит ответ внешнего SDK во внутренние типы.
 * Кроме описания SDK в carrier.ts, только этот модуль знает имена полей ответа перевозчика.
 */
import type { CarrierRateResponse } from "./carrier.js";
import type { Money } from "./money.js";

/**
 * Приводит ответ перевозчика к внутреннему типу Money.
 * Перевозчик присылает цену в одном из двух форматов: { rate_cents, cur } или { rateCents, currency }.
 * Формат определяется оператором in, поэтому поле rate_cents учитывается и в прототипе объекта.
 */
export function normalizeCarrierRate(response: CarrierRateResponse): Money {
  if ("rate_cents" in response) {
    return { amountCents: response.rate_cents, currency: response.cur };
  }
  return { amountCents: response.rateCents, currency: response.currency };
}

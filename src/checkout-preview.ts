import type { DeliveryQuote } from "./delivery-quote-service.js";
import type { Money } from "./money.js";

/** Превращает сумму в строку вида "12.00 RUB". */
export function formatMoney(money: Money): string {
  return `${(money.amountCents / 100).toFixed(2)} ${money.currency}`;
}

/**
 * Собирает текст превью заказа: товары, доставка и итог.
 * В DeliveryQuote нет валюты, поэтому считаем,
 * что доставка оплачивается в валюте заказа.
 */
export function buildCheckoutPreview(subtotal: Money, quote: DeliveryQuote): string {
  const deliveryFee: Money = {
    amountCents: quote.feeCents,
    currency: subtotal.currency,
  };
  const total: Money = {
    amountCents: subtotal.amountCents + deliveryFee.amountCents,
    currency: subtotal.currency,
  };

  const lines = [
    `Товары: ${formatMoney(subtotal)}`,
    `Доставка: ${formatMoney(deliveryFee)}, срок ${quote.etaDays} дн.`,
    `Итого: ${formatMoney(total)}`,
  ];
  if (quote.warningCode !== null) {
    lines.push(`Предупреждение: ${quote.warningCode}`);
  }
  return lines.join("\n");
}

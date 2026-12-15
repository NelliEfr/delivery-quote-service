# delivery-quote-lab

Учебный проект для занятия по безопасному рефакторингу.
Небольшой сервис на TypeScript считает стоимость и срок доставки по ответу перевозчика.

## Требования

- Node.js 22.13+ или 24+ (проверено на Node.js 24.21)
- npm

## Быстрый старт

```bash
npm install
npm run check
```

## Команды

| Команда              | Что делает                                         |
| -------------------- | -------------------------------------------------- |
| `npm run lint`       | проверяет код ESLint                               |
| `npm run typecheck`  | проверяет типы (`tsc --noEmit`), включая тесты     |
| `npm test`           | один раз запускает тесты Vitest                    |
| `npm run test:watch` | запускает Vitest в режиме наблюдения               |
| `npm run build`      | компилирует `src/` в `dist/`                       |
| `npm run check`      | выполняет lint, typecheck, test и build подряд     |

## Структура

```text
src/
  money.ts                   внутренний тип Money
  carrier.ts                 форматы ответа перевозчика и интерфейс CarrierClient
  delivery-quote-service.ts  DeliveryQuoteService и публичный тип DeliveryQuote
  checkout-preview.ts        потребитель: превью заказа на основе Money
tests/
  delivery-quote-service.test.ts
```

## Как это работает

### Ответ перевозчика

Перевозчик присылает цену в одном из двух форматов:

```ts
{ rate_cents: 1200, cur: "RUB" }      // SnakeCaseCarrierRate
{ rateCents: 1200, currency: "RUB" }  // CamelCaseCarrierRate
```

### Расчёт: `DeliveryQuoteService.quote(request)`

1. Запрашивает цену у перевозчика (`CarrierClient.getRate`).
2. Приводит ответ к внутреннему типу `Money { amountCents, currency }`.
3. Применяет правила зоны доставки и возвращает публичный тип `DeliveryQuote`:

| Зона       | `feeCents`              | `etaDays` | `warningCode`   |
| ---------- | ----------------------- | --------- | --------------- |
| `standard` | цена перевозчика        | 2         | `null`          |
| `remote`   | цена перевозчика + 500  | 5         | `"REMOTE_ZONE"` |

### Потребитель: `checkout-preview.ts`

`buildCheckoutPreview(subtotal, quote)` собирает текст превью заказа: товары, доставка, итог.
Он работает с `Money` как с объектом и читает поле `amountCents`.

```text
Товары: 2500.00 RUB
Доставка: 17.00 RUB, срок 5 дн.
Итого: 2517.00 RUB
Предупреждение: REMOTE_ZONE
```

## Исходное состояние для занятия

Проект намеренно оставлен в таком виде:

- нормализация ответа перевозчика написана прямо внутри `quote()`, отдельной функции `normalizeCarrierRate()` пока нет;
- `Money` — объект `{ amountCents, currency }`, а не число: от его формы зависит `checkout-preview.ts`;
- тесты покрывают оба формата ответа: стандартная зона проверяется с `{ rateCents, currency }`, удалённая — с `{ rate_cents, cur }`;
- у `checkout-preview.ts` нет своих тестов, поэтому изменение формы `Money` в нём заметит только `npm run typecheck`.

## Почему в импортах `.js`

Проект использует ES-модули Node.js (`"type": "module"`, `"module": "NodeNext"`).
В этом режиме TypeScript требует писать расширение `.js`, хотя сам файл называется `.ts`:

```ts
import type { Money } from "./money.js";
```

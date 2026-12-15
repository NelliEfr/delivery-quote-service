/**
 * Денежная сумма.
 * Сумму храним в центах (целым числом), чтобы не терять точность на дробях.
 */
export interface Money {
  amountCents: number;
  currency: string;
}

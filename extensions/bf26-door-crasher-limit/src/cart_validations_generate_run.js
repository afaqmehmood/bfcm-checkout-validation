// @ts-check



/**
 * @typedef {import("../generated/api").CartValidationsGenerateRunInput} CartValidationsGenerateRunInput
 * @typedef {import("../generated/api").CartValidationsGenerateRunResult} CartValidationsGenerateRunResult
 */

/**
 * @param {CartValidationsGenerateRunInput} input
 * @returns {CartValidationsGenerateRunResult}
 */

const QTY_LIMIT_MESSAGE =
  "Door crasher deals are limited to 1 per customer.";
const REPEAT_BUYER_MESSAGE =
  "You’ve already claimed a door crasher deal. Thanks for shopping the sale!";

/**
 * @param {import("../generated/api").CartValidationsGenerateRunInput} input
 * @returns {import("../generated/api").CartValidationsGenerateRunResult}
 */
export function cartValidationsGenerateRun(input) {
  const lines = input?.cart?.lines ?? [];
  const isRepeatBuyer = Boolean(input?.cart?.buyerIdentity?.customer?.hasAnyTag);
  const errors = [];

  let totalDoorCrasherQty = 0;
  let hasPerLineViolation = false;
  let hasDoorCrasherInCart = false;

  for (const line of lines) {
    if (line.merchandise?.__typename !== "ProductVariant") {
      continue;
    }

    const isDoorCrasher = Boolean(line.merchandise.product?.hasAnyTag);
    if (!isDoorCrasher) {
      continue;
    }

    hasDoorCrasherInCart = true;
    const qty = Number(line.quantity ?? 0);
    totalDoorCrasherQty += qty;

    if (qty > 1) {
      hasPerLineViolation = true;
    }
  }

  if (isRepeatBuyer && hasDoorCrasherInCart) {
    errors.push({
      message: REPEAT_BUYER_MESSAGE,
      target: "$.cart",
    });
  } else if (hasPerLineViolation || totalDoorCrasherQty > 1) {
    errors.push({
      message: QTY_LIMIT_MESSAGE,
      target: "$.cart",
    });
  }

  if (errors.length === 0) {
    return { operations: [] };
  }

  return {
    operations: [
      {
        validationAdd: {
          errors,
        },
      },
    ],
  };
}
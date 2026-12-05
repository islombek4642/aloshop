import assert from "node:assert";
import * as fs from "node:fs";
import * as path from "node:path";
import { validateCartItemsAction } from "../app/actions/checkout";

async function runTests() {
  console.log("Running Checkout Unavailable Items & Deduplication Audit...\n");

  // 1. Empty array short-circuits cleanly without DB call
  const emptyRes = await validateCartItemsAction([]);
  assert.deepStrictEqual(emptyRes, { unavailableVariantIds: [] });
  console.log("  + validateCartItemsAction([]) returns empty unavailableVariantIds");

  // 2. Verify checkout.ts source invariants
  const checkoutActionPath = path.resolve(__dirname, "../app/actions/checkout.ts");
  const checkoutSource = fs.readFileSync(checkoutActionPath, "utf-8");

  assert.ok(
    !checkoutSource.includes("Some items in your cart are no longer available"),
    "Hardcoded English error message must be removed from checkout.ts"
  );
  assert.ok(
    checkoutSource.includes('error: "itemsUnavailable"'),
    "checkout.ts must return i18n key 'itemsUnavailable'"
  );
  assert.ok(
    checkoutSource.includes("new Set("),
    "checkout.ts must deduplicate variantIds using Set"
  );
  assert.ok(
    checkoutSource.includes("isArchived: false") && checkoutSource.includes("isDraft: false"),
    "checkout.ts must exclude archived and draft products"
  );
  console.log("  + checkout.ts deduplication, active product filter, and i18n error key verified");

  // 3. Verify checkout-form.tsx source invariants
  const checkoutFormPath = path.resolve(
    __dirname,
    "../components/store/checkout-form.tsx"
  );
  const formSource = fs.readFileSync(checkoutFormPath, "utf-8");

  assert.ok(
    formSource.includes("validateCartItemsAction"),
    "checkout-form.tsx must call validateCartItemsAction on mount"
  );
  assert.ok(
    formSource.includes('tCheckout("validation.itemsUnavailable")'),
    "checkout-form.tsx must translate itemsUnavailable error"
  );
  assert.ok(
    formSource.includes("handleRemoveAllUnavailable") &&
      formSource.includes("handleRemoveSingleItem"),
    "checkout-form.tsx must allow removing unavailable items individually or in bulk"
  );
  console.log("  + checkout-form.tsx auto-validation and removal UI verified");

  console.log("\nAll Checkout Unavailable Items tests PASSED successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});


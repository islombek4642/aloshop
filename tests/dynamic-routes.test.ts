import assert from "node:assert";
import * as fs from "node:fs";
import * as path from "node:path";

const DYNAMIC_PAGES = [
  "app/[locale]/(store)/checkout/page.tsx",
  "app/[locale]/admin/inventory/page.tsx",
  "app/[locale]/admin/branches/page.tsx",
  "app/[locale]/admin/dashboard/page.tsx",
  "app/[locale]/admin/orders/page.tsx",
  "app/[locale]/admin/products/page.tsx",
  "app/[locale]/admin/products/new/page.tsx",
  "app/[locale]/admin/users/page.tsx",
];

function runTests() {
  console.log("Verifying force-dynamic export on live DB pages...\n");

  for (const relPath of DYNAMIC_PAGES) {
    const fullPath = path.resolve(__dirname, "..", relPath);
    const content = fs.readFileSync(fullPath, "utf-8");
    assert.ok(
      content.includes('export const dynamic = "force-dynamic"'),
      `${relPath} must export dynamic = "force-dynamic" to prevent stale SSG caching`
    );
    console.log(`  + ${relPath}`);
  }

  console.log("\nAll dynamic route checks PASSED!");
}

runTests();


# One Order, Two Creators

An independent work sample by Mehmet Emin Mayda. All orders, fees, products, rates and partners are fictional. No live tracking, wallet access, accounts or customer data.

[Try the interactive demo](https://maydalabs.github.io/one-order-two-creators/) or open [index.html](index.html) locally in a modern browser. The case study runs locally. Only the reference links need an internet connection.

## A one-minute review

1. Leave **Code wins** selected. Ben has $9 pending on the shared order. **Return open** keeps the fee on hold.
2. Compare **Kept** and **Refunded**. Ben's weekly contribution moves from +$4 to −$31. The swing is the $27 contribution on a kept order plus the $8 cost of a refund.
3. Choose **Kept** and **Split 50/50**. The $9 divides evenly. The week still contributes $75, even though Ben now contributes −$9.50. A rule can change the renewal decision without changing the underlying business.
4. Set Ben’s fee below his break-even amount and review the decision. Download the CSV to reconcile all 20 orders and the separate weekly fee row.

Use the signed partner agreement for actual payouts. Test changes prospectively. A click or code alone cannot establish incremental sales.

## Check the model

Run `node test.cjs` with Node 22. No dependencies are required. The checks cover every integer weekly fee from $0 to $300 across four order states and three credit rules. Calculations use integer cents. Each CSV row has separate held and earned fields. Contributions sum to the weekly result when the final fee row is included.

The [affiliate FAQ](https://tangem.com/en/affiliates/) and [refund policy](https://tangem.com/docs/en/refund-policy.pdf) informed the scenario. This exercise makes no claim about the company’s private attribution rules. The local DM Sans font is distributed under the [SIL Open Font License](fonts/dmsans.txt).

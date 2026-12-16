# Willingness to pay

[Open the pilot desk](https://pain.haam.co/wtp) · [Study catalogue](../data/wtp-sources.json) · [Designs](../data/wtp-pilots.json) · [Project matches](../data/wtp-map.json)

These pilots turn a specific problem into a price decision. All twelve are **planned**. The first round tests payment for the same deliverable at two prices. Other comparisons in the research map, such as a different feature or argument, belong in a separate round. None of the prices is an estimate from the literature, a live quote or a commitment by a customer.

The pilots are separate from the scored episode queue. That preserves the distinction between an opportunity inferred from a related market and a measured result for our own offer.

[AI pricing studies](ai-wtp.md) added three references on 17 December, bringing the catalogue to 75. These separate package screens never enter the paid log.

## Round one

A and B refer to the full price of one unit. Each buyer sees one price and can decline. Days are the enrollment window plus the individual follow-up window from the date of each offer. Stop and advance are counts of retained payments across both arms at a complete sample.

| Pilot | Unit | A | B | Offers | Days | Stop at or below | Advance at or above |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Ziran](https://pain.haam.co/wtp#0/ziran) | one two-product comparison | NT$99 | NT$199 | 40 | 21 + 21 | 1 | 6 |
| [HAAM Web Quality](https://pain.haam.co/wtp#0/quality) | one journey per institution | €850 | €1,350 | 16 | 35 + 45 | 0 | 3 |
| [WiFi.ee](https://pain.haam.co/wtp#0/wifi) | one café, including the return visit | €290 | €490 | 20 | 35 + 35 | 1 | 4 |
| [HAAM Swim](https://pain.haam.co/wtp#0/swim) | one bathing site per municipality | €650 | €1,050 | 12 | 60 + 60 | 0 | 3 |
| [HAAM Pay](https://pain.haam.co/wtp#0/pay) | one workshop per product team | €1,200 | €1,900 | 16 | 45 + 45 | 0 | 3 |
| [Keha](https://pain.haam.co/wtp#0/keha) | one reusable appointment pack | €9 | €19 | 32 | 28 + 21 | 1 | 5 |
| [Multisite gallery guide](https://pain.haam.co/wtp#0/exhibition) | one two-venue exhibition per operator | €900 | €1,500 | 16 | 45 + 45 | 0 | 3 |
| [São Tomé 3D](https://pain.haam.co/wtp#0/gallery) | one digital tour pass | €4 | €8 | 60 | 28 + 21 | 2 | 8 |
| [Bilingual theatre booking](https://pain.haam.co/wtp#0/theatre) | one production per theatre operator | €750 | €1,250 | 16 | 45 + 45 | 0 | 3 |
| [HAAM Air](https://pain.haam.co/wtp#0/air) | one seven-day report | €12 | €24 | 30 | 28 + 21 | 1 | 5 |
| [SustMarket](https://pain.haam.co/wtp#0/esg) | one supplier claim per buying organisation | €950 | €1,550 | 16 | 45 + 45 | 0 | 3 |
| [HAAM Pain](https://pain.haam.co/wtp#0/pain) | one decision brief per company | €600 | €1,000 | 16 | 35 + 35 | 0 | 3 |

## Running a pilot

1. Open a design and select **Download offline kit**. Open the saved file on a trusted device. The public page has no response form. The offline log never sends an invitation, collects money or uploads results.
2. Before starting, approve the currency, total price, delivery capacity, refund policy and sample in the intended market. Obtain any necessary rights. Prepare the example and test fulfillment. Exclude active bids, existing quotes, related entities and any buyer already allocated. The same institution must not receive competing pilot offers.
3. Start the round on the day of the first offer. Save the initial backup and retain the same kit version. An equal number of A and B assignments are shuffled once. Avoid inspecting the backup to predict assignments. Do not restart a round to obtain another price.
4. Qualify the next eligible person or organisation. Explain that this is a pricing pilot, prices vary and participation is optional. Obtain consent. Use a random buyer code of 6 to 12 letters or digits. Record the assignment at the point of showing the quote. Show only that script. Do not condition price on personal attributes. Do not use the public desk as a checkout page.
5. Keep all eligible offers in the denominator, even refusals. Mark each paid, declined, refunded or unpaid after the deadline. An open record blocks a final decision. For paid and refunded records, enter the original settlement date. A partial payment is unpaid until the full fee clears. Treat any refund as a reversal for this pilot. Record actual direct expenses and delivery time at the chosen internal rate in the same currency.
6. Save a new backup after every change, including the first assignment. The log lives in memory. To resume, open the same offline kit in a fresh session and restore the latest JSON file from any pilot. A backup covers all rounds in that session. Never put backups, contact details, real health data or raw receipts in the repository. Keep one operator and one current copy. Use an internal reference outside this tool to reconcile payments.
7. At the end of follow-up reconcile payments and reversals. If enrollment ends below target, the result is inconclusive. With a complete sample stop at the low threshold, revise in the middle or advance to a margin review at the high threshold. Do not declare a winning price from this small pilot. Investigate negative margins and incomplete delivery before any expansion.

## Reading the result

- Conversion per arm = retained payments received on time / all offers assigned to that arm.
- Contribution per offer = (retained receipts − recorded direct costs across all offers) / offers. Include charges, fulfillment costs and unrecovered costs of refunded work. Track late receipts separately.
- A zero denominator has no estimate. A no-response counts as a nonpayment once follow-up is complete. A paid but unfulfilled job still requires delivery or refund.
- A new audience, channel, price, deliverable or threshold starts a new round. Record protocol deviations outside the public site. The log is a local research aid, not payment processing or a tamper-proof ledger.

## Sources and privacy

The 16 December 2026 snapshot links 451 repository records to 72 distinct references. It includes 281 individually named public projects. The remaining 170 are grouped only by topic and source set. Repeated links and code forks do not add independent evidence. Each source retains the method, finding, limitation and URL. Indirect signals such as donations, engagement and provider revenue are labelled. The study summaries are desk research. All transfers to new buyers are hypotheses.

The optional local compiler can join the original saved research map without running any of its scripts. The private edition includes source names and commercially sensitive working notes. Use only a trusted original input. Never publish that output.

From the repository root, using Python 3.9 or later for the optional kit compiler and Node 20 or later for tests, run

```sh
node --test tests/wtp.test.js
python3 scripts/wtp-kit.py ../HAAM-Pain-WTP.html
# Optional private edition with the complete original project map
python3 scripts/wtp-kit.py ../HAAM-Pain-WTP-private.html --private-map ../HAAM-WTP.html
```

For local browsing use `python3 -m http.server 8000 --bind 127.0.0.1` and open [the pilot desk](http://127.0.0.1:8000/wtp/). The hosted app remains static and needs no build or runtime packages.

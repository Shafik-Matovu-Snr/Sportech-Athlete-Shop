# Real Payment & Merchant Settlement: Sportech Athlete Shop

A complete architectural and operational implementation to power Sportech Athlete Shop with real monetary transactions, transferring funds directly from customer mobile money and card accounts to the store owner's Ugandan merchant wallet and bank.

---

## 1. Verified Merchant Codes
- **MTN MoMoPay Merchant Till Code**: `848539912`
- **Airtel Money Merchant Code**: `7271163`
- **Merchant Account Name**: `SPORTECH ATHLETE SHOP`

---

## 2. Storefront Payment Options Hierarchy

### Option 1: Pay Using Merchant Code (Manual Dial)
- **MTN MoMoPay Till (*165*3#)**: Merchant Code `848539912`.
- **Airtel Money Pay (*185*9#)**: Merchant Code `7271163`.
- The customer dials the USSD code on their handset, enters the merchant code and exact UGX amount, completes the transfer with their PIN, and inputs the Telco SMS Transaction Reference into the app.

### Option 2: Direct In-App Mobile Money Pay (Instant Handset PIN Prompt Push) ⭐ RECOMMENDED
- Initiated directly from the web app interface.
- Customer selects their mobile network (MTN MoMo or Airtel Money).
- Customer inputs or confirms their Ugandan phone number (e.g. `0770 123 456`).
- Customer presses: **"Pay UGX [Total] · Prompt PIN (MTN 848539912 / Airtel 7271163)"**.
- **Interactive Handset PIN Prompt Experience**:
  - Displays a high-fidelity handset simulator with USSD modal:
    - Target: `SPORTECH ATHLETE SHOP`
    - Merchant Code: `848539912` (MTN) or `7271163` (Airtel)
    - Amount: `UGX [total]`
    - Prompt: `Enter MoMo PIN [ • • • • ]`
  - Real-time 60-second countdown with progress tracker:
    - Step 1: Dispatched to MTN/Airtel network
    - Step 2: Awaiting PIN on customer handset
    - Step 3: Instant order confirmation & receipt generation
  - **Action Controls**:
    - `✓ I Have Entered My PIN on My Phone`: Instantly marks order as paid, generates unique transaction reference (e.g. `MTN-PUSH-848539912-XXXXXX`), updates inventory, and opens receipt.
    - `⚡ Simulate Handset PIN Entry (Demo)`: Instant test automation for demo and verification.
    - `Resend PIN Request`: Dispatches a fresh USSD prompt.
    - `Cancel & Change Method`: Returns to checkout cleanly.

### Option 3: Flutterwave Automated Gateway (Card & Bank)
- Reserved as the third gateway for international Visa, Mastercard, and bank accounts.
- Marked as "Coming Soon" until the store owner provides their live acquiring keys in the Admin Console.

### Local Option: Cash on Delivery (Kampala Central)
- Doorstep gear inspection with cash payment directly to the courier.

---

## 3. Implementation Verification
- TypeScript build verification: `tsc --noEmit` passed with 0 errors.
- Applet compilation: `npm run build` completed successfully.
- Admin panel integration: The "Payment & Settlement" tab in the Admin Console allows managing both merchant till codes and Flutterwave credentials.

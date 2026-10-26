# Real Payment & Merchant Settlement Plan: Sportech Athlete Shop

A complete architectural and operational blueprint to transition Sportech Athlete Shop from draft checkout to real monetary transactions, transferring funds directly from customer mobile money and card accounts to the store owner's Ugandan bank or merchant wallet.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> To receive real money from customers into your own personal or business bank/MoMo account, you will need active merchant credentials. The application will be engineered so you can manage your merchant keys directly in the Admin Console without changing code.

- **Confirmed Providers (Phase 1 Answers)**:
  1. **Flutterwave** (Primary for direct MTN MoMo, Airtel Money, Visa/Mastercard settlement in UGX).
  2. **Pesapal** (Secondary East African gateway for MoMo, cards, and bank transfers).
  3. **Direct MTN & Airtel Merchant Codes / Till Numbers** (Instant merchant-code transfer with customer transaction ID entry).
- **Merchant Account Readiness**: Step-by-step guidance included below to register and acquire live merchant keys without technical friction.
- **Order Handling Strategy**: Hybrid mode supporting both **Automated Gateway Checkout** (instant webhook/redirect confirmation) and **Direct Merchant Till** (customer pays via `*165#` or `*185#` and inputs their Telco Transaction ID for verification).

---

## 1. Overview & Core Concept

### What It Does
When a customer in Kampala or across Uganda places an order on Sportech Athlete Shop:
1. **Automated Gateway (Flutterwave / Pesapal)**: The customer selects MTN Mobile Money, Airtel Money, or Card. A secure prompt is triggered on their phone (or card 3D Secure modal). Funds are instantly debited from their wallet/account and credited to the store owner's merchant balance, which automatically settles directly into the owner's Ugandan bank account (Stanbic, Centenary, Absa, etc.) or registered Merchant MoMo wallet.
2. **Direct Merchant Till / MoMo Pay**: Customers who prefer dialing USSD (`*165*3#` for MTN MoMoPay or `*185*9#` for Airtel Pay) are shown your official Merchant Code/Till Number. Once they pay, they enter their Telco Transaction ID, and the order is registered with verified payment status.

### Target Audience & Persona
- **Store Owner (Shafik)**: Receives real money into their account, tracks incoming revenue in real-time in the Admin Console, and fulfills sports equipment orders.
- **Athletes, Coaches & Academies in Uganda**: Pay seamlessly using their familiar MTN MoMo, Airtel Money, or Visa/Mastercard with instant digital receipts.

### Key Value Delivered
- Eliminates fake orders and non-payments.
- Real UGX deposits in the owner's bank account or merchant wallet.
- Automated order verification: no need to manually check bank statements for every order.

---

## 2. Step-by-Step Merchant Setup Guide (For the Store Owner)

To receive real payments, external payment aggregators require merchant identification (KYC) to protect against fraud. Here is what you will do:

### Step A: Flutterwave Merchant Account (Recommended)
1. **Sign Up**: Go to [flutterwave.com](https://flutterwave.com) and create an account as a Merchant in Uganda.
2. **Business Details**: Enter your business name (*Sportech Athlete Shop* or personal business name), Kampala address, and national ID / passport.
3. **Settlement Bank Account**: Under **Settings > Payouts & Bank Accounts**, add your Ugandan bank account (e.g., Stanbic, DFCU, Centenary) or MTN/Airtel Merchant Line. Flutterwave will automatically deposit all customer payments into this account daily or weekly.
4. **Retrieve API Keys**: In the Flutterwave Dashboard, navigate to **Settings > API Keys**:
   - `Public Key` (e.g., `FLWPUBK_TEST-...` or `FLWPUBK-...` for Live).
   - `Secret Key` (for server-side webhook verification).

### Step B: Direct MTN MoMoPay & Airtel Pay Till Setup
1. **MTN MoMoPay**: Register for an MTN MoMo Merchant Code (free via MTN Service Centre or MTN MoMo Business portal). You receive a 6-digit Merchant Code.
2. **Airtel Money Pay**: Register for an Airtel Merchant Pay Number (free via Airtel Uganda).
3. Both codes route customer payments directly into your registered mobile money till.

---

## 3. User Experience & Visual Design

### Key User Flows

#### A. Online Checkout Flow
```
[Cart Drawer / Buy Now]
        │
        ▼
[Checkout Modal] ─── Fill Delivery Address (District, Phone, Name)
        │
        ▼
[Choose Payment Method]
  ├─► Option 1: Instant Mobile Money & Card (Flutterwave / Pesapal)
  │      └─► Launches inline secure payment dialog
  │      └─► Customer enters MTN/Airtel number -> Phone receives PIN prompt
  │      └─► Success callback -> Order marked "Paid" -> Confirmation receipt
  │
  ├─► Option 2: Direct MTN / Airtel Merchant Code (MoMoPay)
  │      └─► Displays Merchant Code, QR code, and dial instructions (*165*3#)
  │      └─► Customer enters Transaction Reference / SMS code
  │      └─► Order marked "Awaiting Verification" -> Notification to Admin
  │
  └─► Option 3: Cash on Delivery (Kampala Central Only)
         └─► Standard order dispatch with physical cash settlement
```

#### B. Admin Payment & Settlement Console
Inside the **Athlete Store Command Console**, an **"Electronic Payments & Settlement"** tab will allow the owner to:
- Toggle Payment Gateways on/off (Flutterwave, Pesapal, Direct MoMoPay).
- Enter Live or Test API Keys (`Public Key`, `Encryption Key`).
- Configure Merchant Codes (`MTN Till Number`, `Airtel Pay Number`, `Merchant Name`).
- View Live Transaction Ledgers with exact transaction fees, gateway references, and customer contact details.

### Visual Identity & Theme
- Built on the store's warm white canvas (`#FAF8F5`) with vivid athletic blue primary actions (`#245BFF`).
- Trust seals: MTN MoMo, Airtel Money, Visa, Mastercard, and Bank Transfer federation certified payment badges.
- Accessible feedback: Clear loading spinners during phone prompt approval, success confetti/receipt, and error handling for failed transactions.

---

## 4. Key Product Decisions & Trade-Offs

### Decision 1: Client-Side Inline Gateway with Server Proxy Verification
- **Chosen Approach**: Use Flutterwave Inline SDK (`FlutterwaveCheckout`) on the frontend to trigger native MoMo prompts, combined with Firestore-backed order verification.
- **Why**: Allows instant, frictionless checkout without redirecting customers away to external websites, yielding higher conversion rates in Uganda.
- **Alternatives Considered**: Direct bank-to-bank API integration (rejected due to complex banking licensing and high setup fees in Uganda).

### Decision 2: Admin-Managed Gateway Credentials in Firestore
- **Chosen Approach**: Store payment gateway public credentials and merchant till numbers in a secured `store_settings/payments` collection in Firestore.
- **Why**: Allows the store owner to easily switch between **Test Mode** (for testing with simulated UGX payments) and **Live Mode** (real money) with a single click in the Admin Console, without redeploying code.

---

## 5. Technical Architecture & Data Strategy

### System Architecture Diagram

```
┌────────────────────────────────────────────────────────────────────────┐
│                          SPORTECH CLIENT                               │
│                                                                        │
│  ┌──────────────────┐   ┌──────────────────┐   ┌────────────────────┐  │
│  │  Checkout Modal  │──►│ Gateway Dispatch │──►│ Confirmation Modal │  │
│  └────────┬─────────┘   └────────┬─────────┘   └─────────┬──────────┘  │
└───────────┼──────────────────────┼───────────────────────┼─────────────┘
            │                      │                       │
            ▼                      ▼                       ▼
┌───────────────────────┐  ┌───────────────────┐  ┌──────────────────────┐
│  Flutterwave/Pesapal  │  │ Direct MTN/Airtel │  │   Firestore DB       │
│  Inline Payment SDK   │  │ Merchant Display  │  │                      │
│                       │  │                   │  │ - orders             │
│ - Triggers MoMo PIN   │  │ - Dial *165*3#    │  │ - transactions       │
│ - 3D Secure for Cards │  │ - Enter Txn ID    │  │ - payment_settings   │
│ - Settles to Owner UGX│  │ - Instant MoMo    │  │                      │
└───────────┬───────────┘  └────────┬──────────┘  └──────────────────────┘
            │                       │
            ▼                       ▼
┌────────────────────────────────────────────────────────────────────────┐
│                 STORE OWNER'S ACCOUNT SETTLEMENT                       │
│                                                                        │
│   • Ugandan Bank Account (Stanbic / Centenary / Absa / DFCU)           │
│   • MTN MoMo Merchant Wallet (*165# Till)                              │
│   • Airtel Money Merchant Wallet (*185# Till)                          │
└────────────────────────────────────────────────────────────────────────┘
```

### Data Model Updates

#### 1. `PaymentSettings` (stored in `site_content/payment_config`):
```typescript
interface PaymentConfig {
  flutterwave: {
    enabled: boolean;
    publicKey: string;
    isLive: boolean;
    supportedCurrencies: string[]; // ['UGX', 'USD']
  };
  pesapal: {
    enabled: boolean;
    consumerKey: string;
    isLive: boolean;
  };
  directMoMo: {
    enabled: boolean;
    mtnMerchantCode: string;
    mtnAccountName: string;
    airtelMerchantCode: string;
    airtelAccountName: string;
    instructions: string;
  };
}
```

#### 2. `Order` entity additions:
- `transactionReference`: string (Gateway reference e.g., `FLW-MOMO-9182391` or Telco SMS ID).
- `settlementStatus`: `'unsettled' | 'settled_to_bank' | 'pending_verification'`.
- `paymentGateway`: `'flutterwave' | 'pesapal' | 'mtn_momo_direct' | 'airtel_direct' | 'cod'`.

---

## 6. Implementation Stages & Roadmap

### Stage 1: Payment Configuration Service & Admin UI
- Create `src/services/paymentConfig.ts` with default demo/sandbox keys and persistence to Firestore.
- Add **Payment Gateway & Till Settings** panel in `src/components/admin/AdminDashboard.tsx`.
- Enable the owner to toggle test/live modes and enter their MTN MoMoPay / Airtel Pay codes.

### Stage 2: Unified Payment Dispatcher in Checkout
- Integrate the official Flutterwave Inline script into `index.html` with robust fallback.
- Update `src/components/checkout/CheckoutModal.tsx` to include:
  - Real-time Mobile Money payment prompt (triggers customer's phone).
  - Direct MoMoPay Till view with copyable merchant numbers and transaction ID verification input.
  - Cash on Delivery option.

### Stage 3: Order Confirmation, Receipts & Order Tracking
- Enhance `OrderConfirmationModal.tsx` to render detailed payment receipts with transaction IDs.
- Update `AthleteDashboard.tsx` and `HelpCenterView.tsx` tracking views to display verified payment badges.

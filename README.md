# Sportech Athlete Shop · Pro Gear & Sportech Foods

A high-performance full-stack sports e-commerce application powered by React, TypeScript, Tailwind CSS, Google AI Studio, and Google Cloud Firestore.

---

## 1. Dual-App Architectural Overview

Sportech Athlete Shop is split into two integrated athlete experiences:

### App 1: Pro Sports Gear & Footwear
* **Target Audience:** Competitive athletes across track & marathon running, football/soccer, powerlifting & gym strength, basketball, and combat sports.
* **Featured Equipment:**
  * **SwiftShoe RacePace Pro:** Carbon-plated marathon running shoes (UGX 540,000)
  * **Mercurial Flyknit Elite FG:** Molded firm-ground football match boots (UGX 480,000)
  * **Sportech 10mm Lever Belt:** IPF-spec heavy leather powerlifting belt (UGX 260,000)
  * **Deep-Tissue Percussion Gun:** High-torque lactic recovery device with 6 athlete heads (UGX 320,000)
  * **HydroSpeed 5L Vest:** Breathable trail & road marathon hydration vest (UGX 180,000)

### App 2: Sportech Foods (Sports Nutrition App)
* **Target Audience:** Athletes in high-metabolic training needing precision macronutrient fuel.
* **Interactive Macro Engine:**
  * Personalized calorie, protein (g/day), carbohydrate (g/day), and hydration (L/day) targets customized for athlete body weight and specific sport (Running, Football, Strength, Combat).
  * Timed nutritional schedules: Pre-workout priming, intra-match glycogen fueling, post-workout anabolic window, and overnight anti-catabolic recovery.
* **Sports Nutrition Catalog:**
  * **100% Hydrolyzed Whey Isolate:** 27g protein, 0g sugar (UGX 280,000)
  * **VeloHydro Dual-Carb Energy Gels:** 25g fast glycogen, 120mg sodium (UGX 65,000 / 12-pack)
  * **Micronized Creapure Creatine 5000mg:** 100 servings (UGX 140,000)
  * **Electrolyte + Zinc Effervescent:** High-heat cramp prevention (UGX 45,000)
  * **Micellar Night Recovery Casein:** 8-hour sustained release (UGX 210,000)

---

## 2. Technical Fixes Applied

1. **Fixed Firestore Read & Seeding Permission Error:**
   * Public users can read all active catalog products and categories freely without query mismatches.
   * Restructured `fetchProducts` and `fetchCategories` to guarantee graceful catalog presentation even before admin seeding.
   * Fixed `testConnection` in `firebase.ts` so no unhandled permission exceptions are logged on application boot.
2. **Hardened Security Rules Deployed:**
   * Firestore rules ensure customers can only view their own purchase records.
   * Product editing, stock changes, and order status updates are restricted to authorized administrators.
3. **Ugandan Athlete Logistics:**
   * Delivery rates configured for Kampala Central (complimentary above UGX 250,000), Outer Kampala, Wakiso/Entebbe, Jinja, Mbarara, Gulu, and the Kapchorwa High-Altitude Training Camp.
   * Supports Cash on Delivery (inspection on delivery), MTN Mobile Money (*165#), and Airtel Money (*185#).

---

## 3. Cloudflare Pages Automated Deployment

### Option A: Native Git Integration (Recommended - Automatic on Push)
1. In your **Cloudflare Dashboard**, navigate to **Workers & Pages** → **Pages** → **Create application** → **Connect to Git**.
2. Select your repository (`sportechathleteshop`).
3. Configure the build settings:
   * **Framework preset**: `Vite`
   * **Build command**: `npm run build`
   * **Build output directory**: `dist`
4. Under **Settings** → **Builds & deployments**, confirm that **Automatic deployments** is enabled on your production branch (`main` or `master`).
5. Every `git push` to your branch will now be automatically picked up and deployed live by Cloudflare within seconds.

### Option B: GitHub Actions Workflow
A ready-to-run workflow is provided at `.github/workflows/deploy.yml`. Add your Cloudflare API token as `CLOUDFLARE_API_TOKEN` under your GitHub repository's **Settings → Secrets and variables → Actions**.

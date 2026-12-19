# Smart Kiosk Checkout & Java Logic Lab

## Run the Java program on Windows

1. Install a JDK (Java 8 or newer) and make sure `javac` is available in Command Prompt.
2. Keep `SmartKioskCheckout.java` in this folder.
3. Double-click `run-kiosk.bat`, or open Command Prompt in this folder and run:

   ```bat
   javac SmartKioskCheckout.java && java SmartKioskCheckout
   ```

4. Follow the prompts. Example input for a discounted, successful checkout:

   ```text
   2
   true
   20000
   90
   gold
   6000
   ```

The Voice Combo then costs UGX 8,800 after the 12% student discount, leaving UGX 11,200. The trace finishes with `a=13, b=4, c=6, res1=6, res2=14, status=HOLD`, and the fixed promo reports `Distinction` and `VIP Discount Unlocked`.

## Run the responsive web app locally

With Node.js installed, open a terminal in this folder and run:

```bat
npm install
npm run dev
```

Open the local address printed in the terminal. The web app saves its state in your browser's localStorage; no account or online database is required.

# Smart Kiosk Checkout & Java Logic Lab

A responsive campus USSD checkout simulator and interactive Java Question 5 study lab. It works in modern iPhone, Android and desktop browsers, saves inputs locally, and exports a complete Java console program.

## Included

- USSD package selection with invalid-choice session handling.
- Nested-if student discount: 12% only for verified students buying a package priced at UGX 10,000 or more.
- Wallet validation, exact shortfall warnings, payment receipts and remaining balances.
- Four-step Java hand trace ending with `a=13`, `b=4`, `c=6`, `res1=6`, `res2=14`, `status="HOLD"`.
- Side-by-side buggy and fixed grade/promo checks, including case-insensitive and null-safe GOLD tier handling.
- Copy and download actions for `SmartKioskCheckout.java`.
- Browser localStorage persistence and a full reset option.

## Run the web app locally

Install Node.js, then open a terminal in this folder:

```sh
npm install
npm run dev
```

Open the local address printed in the terminal.

## Run the Java program on Windows

Install a JDK (Java 8 or newer), then double-click `run-kiosk.bat` or run:

```bat
javac SmartKioskCheckout.java && java SmartKioskCheckout
```

See `RUN_ON_WINDOWS.md` for example input and expected output.

## Checks

```sh
npm test
```

Built with TanStack Start, React, TypeScript and Tailwind CSS. No account, API key, database or external Java library is required.

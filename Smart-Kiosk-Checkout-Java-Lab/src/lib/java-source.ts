export const JAVA_FILE_NAME = "SmartKioskCheckout.java";

export const JAVA_SOURCE = `import java.util.Scanner;

public class SmartKioskCheckout {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        System.out.println("=== SMART KIOSK CHECKOUT & JAVA LOGIC LAB ===");
        if (!runCheckout(scanner)) {
            scanner.close();
            return;
        }

        runLogicTrace();
        runPromoCheck(scanner);
        scanner.close();
    }

    static boolean runCheckout(Scanner scanner) {
        System.out.println("\\n--- QUESTION 5d: KIOSK CHECKOUT ---");
        System.out.println("1 = Data Bundle  (UGX 5,000)");
        System.out.println("2 = Voice Combo  (UGX 10,000)");
        System.out.println("3 = Fiber Top-Up (UGX 25,000)");
        System.out.print("Select package (1-3): ");
        String selection = scanner.nextLine().trim();

        String packageName;
        int basePrice;
        switch (selection) {
            case "1":
                packageName = "Data Bundle";
                basePrice = 5000;
                break;
            case "2":
                packageName = "Voice Combo";
                basePrice = 10000;
                break;
            case "3":
                packageName = "Fiber Top-Up";
                basePrice = 25000;
                break;
            default:
                System.out.println("Invalid choice. Session ended.");
                return false;
        }

        System.out.print("Verified student? (true/false): ");
        boolean verifiedStudent = Boolean.parseBoolean(scanner.nextLine().trim());

        System.out.print("Wallet balance (UGX): ");
        int walletBalance;
        try {
            walletBalance = Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException error) {
            System.out.println("Invalid wallet balance. Session ended.");
            return false;
        }

        if (walletBalance < 0) {
            System.out.println("Wallet balance must be zero or more.");
            return false;
        }

        int discount = 0;
        if (verifiedStudent) {
            if (basePrice >= 10000) {
                discount = basePrice * 12 / 100;
            }
        }

        int payable = basePrice - discount;
        if (walletBalance >= payable) {
            int remainingBalance = walletBalance - payable;
            System.out.println("\\n--- PAYMENT APPROVED ---");
            System.out.println("Package: " + packageName);
            System.out.printf("Base price: UGX %,d%n", basePrice);
            System.out.printf("Student discount: UGX %,d%n", discount);
            System.out.printf("Amount paid: UGX %,d%n", payable);
            System.out.printf("Remaining balance: UGX %,d%n", remainingBalance);
        } else {
            int shortfall = payable - walletBalance;
            System.out.println("\\nINSUFFICIENT FUNDS");
            System.out.printf("Amount payable: UGX %,d%n", payable);
            System.out.printf("Exact shortfall: UGX %,d%n", shortfall);
        }
        return true;
    }

    static void runLogicTrace() {
        System.out.println("\\n--- QUESTION 5b: HAND TRACE ---");
        int a = 12, b = 5, c = 2;
        System.out.printf("Start: a=%d, b=%d, c=%d%n", a, b, c);

        int res1 = a / b + a % b * c;
        System.out.printf("After res1: a=%d, b=%d, c=%d, res1=%d%n", a, b, c, res1);

        int res2 = ++a - b-- + (c *= 3);
        System.out.printf("After res2: a=%d, b=%d, c=%d, res1=%d, res2=%d%n", a, b, c, res1, res2);

        String status = (res1 > 10 && b == 4) ? "APPROVED" : "HOLD";
        System.out.printf("Final: a=%d, b=%d, c=%d, res1=%d, res2=%d, status=%s%n",
                a, b, c, res1, res2, status);
    }

    static void runPromoCheck(Scanner scanner) {
        System.out.println("\\n--- QUESTION 5c: PROMO CHECK ---");
        try {
            System.out.print("Score: ");
            int score = Integer.parseInt(scanner.nextLine().trim());
            System.out.print("Tier (GOLD, gold, other, or null): ");
            String tierInput = scanner.nextLine();
            String tier = tierInput.equalsIgnoreCase("null") ? null : tierInput;
            System.out.print("Balance (UGX): ");
            int balance = Integer.parseInt(scanner.nextLine().trim());

            System.out.println("Buggy grade: " + buggyGrade(score));
            System.out.println("Fixed grade: " + fixedGrade(score));
            if (tier == null) {
                System.out.println("Buggy promo: NullPointerException (tier.equals is unsafe)");
            } else {
                System.out.println("Buggy promo: " + buggyPromo(tier, balance));
            }
            System.out.println("Fixed promo: " + fixedPromo(tier, balance));
        } catch (NumberFormatException error) {
            System.out.println("Score and balance must be whole numbers.");
        }
    }

    static String buggyGrade(int score) {
        if (score >= 50) return "Pass";
        if (score >= 80) return "Distinction"; // Unreachable for scores >= 80.
        return "Fail";
    }

    static String fixedGrade(int score) {
        if (score >= 80) return "Distinction";
        if (score >= 50) return "Pass";
        return "Fail";
    }

    static String buggyPromo(String tier, int balance) {
        if (tier.equals("GOLD") && balance >= 5000) {
            return "VIP Discount Unlocked";
        }
        return "No VIP Discount";
    }

    static String fixedPromo(String tier, int balance) {
        if (tier != null && tier.equalsIgnoreCase("GOLD") && balance >= 5000) {
            return "VIP Discount Unlocked";
        }
        return "No VIP Discount";
    }
}
`;

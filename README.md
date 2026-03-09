# Inventory & Financial Ledger System

A comprehensive mini-accounting and inventory management application built with React, TypeScript, and Tailwind CSS. This application functions as a "business bank," tracking every money movement alongside inventory and sales.

## Features

### 📦 Inventory Management
- Track product stock levels with low-stock alerts.
- Manage cost prices and selling prices.
- **Restock System**: Record new stock arrivals with cost tracking, automatically logged as business expenses.

### 💰 Sales & Debtors
- Quick cart-based sales system.
- Support for Credit Sales (Debtors).
- Track partial payments and debt history for customers.

### 📒 Financial Ledger (The Business Bank)
- **Automated Ledger**: Every cash transaction (Sale, Debt Payment, Restock, Manual Entry) generates a ledger entry.
- **Running Balance**: Real-time tracking of business liquidity.
- **Manual Entries**: Record miscellaneous income or expenses (rent, bills, etc.).
- **Filtering**: View transactions by specific dates or weeks.

### 📊 Analysis & Statistics
- **Daily & Weekly Views**: Audit your business performance by day or by week (Sunday–Saturday).
- **Visualizations**: Weekly income flow charts using Recharts.
- **Data Export/Import**: Export your entire business state (Inventory, Sales, Ledger) to a CSV file for backup or migration.

## Tech Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React & FontAwesome
- **Persistence**: Browser LocalStorage (No backend required)

## Getting Started

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Development
Run the development server:
```bash
npm run dev
```

### Build
Build for production:
```bash
npm run build
```

## Usage Notes
- **Admin Access**: The first registered user is the Admin. Admins can manage staff, inventory, and view full financial analysis.
- **Staff Management**: Admins can create staff accounts and assign specific permissions (e.g., only allowing Sales access).
- **Data Safety**: Since this app uses `localStorage`, clearing your browser cache may delete your data. Use the **Export** feature in the Analysis section regularly to keep backups.

## License
MIT

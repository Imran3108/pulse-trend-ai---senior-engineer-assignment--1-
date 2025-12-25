
# 📊 QuantPulse - Local Data Architecture Assignment

QuantPulse is a high-performance, key-less analytics platform designed to demonstrate senior frontend expertise in **Data Slicing, Real-time Visualizations, and Heuristic Engines**.

## 🚀 Key Features

- **Local Heuristic Engine**: Real-time topic extraction using weighted regex and keyword mapping.
- **T-15 Quant Matrix**: Heatmap-style data grid visualizing issue density over a 15-day window.
- **Statistical Sentiment**: Logic-based sentiment scoring for rapid feedback categorization.
- **Performance Optimized**: Zero external API overhead; everything runs in the browser.

## 🛠 Tech Stack

- **Framework**: React 19 (Strict Mode)
- **Styling**: Tailwind CSS 3.4
- **Charting**: Recharts (D3-based)
- **Logic**: Custom keyword-weighted categorization engine.

## 🧠 Engineering Strategy

1. **Zero-API Friction**: Built specifically for users who need to run and review the assignment immediately without setting up external credentials.
2. **UX Realism**: Includes simulated latency and state transitions to mimic high-load data processing.
3. **Clean Architecture**: Decoupled the `analysisService` from the UI to allow for future API integration (e.g., Gemini) without breaking the view layer.

## ⚙️ Setup

- Clone the project.
- No `.env` or `API_KEY` required.
- Launch via a standard local dev server.

---
*Built for the Senior Engineering Frontend Assignment.*

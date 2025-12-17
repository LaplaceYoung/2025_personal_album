# 2025 Annual Album Chart Generator

A modern, interactive web application for creating personalized annual music album charts. It allows users to curate their top albums of the year across various categories, generating a beautiful, shareable image.

## Features

*   **Multi-Source Search**:
    *   **iTunes API**: Global and Region-specific (CN/US) search support.
    *   **Last.fm API**: Extensive music database coverage.
    *   **Smart Fallback**: Automatically searches for singles if no albums are found.
    *   **AI-Powered Refinement**: Uses Google Gemini (optional) to improve search queries (e.g., correcting typos or expanding context).
*   **Customization**:
    *   **Region Toggle**: Switch between China (CN) and Global (US) iTunes stores to find region-locked content.
    *   **Manual Upload**: Direct image upload support for albums not found in databases.
    *   **Bilingual Interface**: Seamless switching between English and Simplified Chinese (简体中文).
*   **Visual Editor**:
    *   **Drag & Drop** (conceptual flow): Click to add/remove albums easily.
    *   **Live Preview**: Instant visual feedback of your chart.
    *   **High-Quality Export**: Generates a high-resolution PNG of your chart using `html2canvas`.

## Tech Stack

*   **Framework**: [React](https://react.dev/) (v18)
*   **Build Tool**: [Vite](https://vitejs.dev/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **APIs**:
    *   iTunes Search API
    *   Last.fm API
    *   Google Gemini API (for search refinement)
*   **Utilities**: `html2canvas` for chart generation.

## Getting Started

### Prerequisites

*   Node.js (v18 or higher recommended)
*   npm or yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/2025-album-chart-generator.git
    cd 2025-album-chart-generator
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Running Locally

Start the development server:

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173` (or the port shown in your terminal).

### Building for Production

Build the project for deployment:

```bash
npm run build
```

The output will be in the `dist` directory.

## Project Structure

```
2025-album-chart-generator/
├── components/         # React components (SearchModal, GridItem, etc.)
├── services/           # API services (iTunes, Last.fm, Gemini)
├── src/                # Entry style files
├── App.tsx             # Main application component
├── types.ts            # TypeScript definitions
├── constants.ts        # App constants (categories, config)
├── index.html          # HTML entry point
├── tailwind.config.js  # Tailwind configuration
└── vite.config.ts      # Vite configuration
```

## Usage Guide

1.  **Select a Category**: Click on a grid block (e.g., "Favorite Albums").
2.  **Search**: Enter an artist or album name.
    *   *Tip*: Toggle "CN" or "Global" if you can't find specific releases.
    *   *Tip*: Use the "Upload Image" button if the album is missing from databases.
3.  **Add**: Select up to 4 albums per category.
4.  **Export**: Click "Generate & Save Chart" to download your personal 2025 music summary.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open-source and available under the MIT License.

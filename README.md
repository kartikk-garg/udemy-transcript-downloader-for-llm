# 📘 Udemy Transcript Downloader (Optimized for LLMs)

![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?style=flat-square)
![Chrome Extension](https://img.shields.io/badge/Platform-Chrome%20Extension-blue?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

A robust Chrome Extension that automates the extraction of Udemy course transcripts. It navigates through course sections, scrapes lecture text, handles duplicates, and consolidates everything into a single formatted `.txt` file.

**Perfect for creating RAG (Retrieval-Augmented Generation) knowledge bases or fine-tuning datasets for LLMs.**

---

## 🚀 Key Features

* **⚡ Automated Navigation:** Automatically detects and clicks the "Next Lecture" button, handling section changes effortlessly.
* **🧠 Smart Deduplication:** Compares previous scrapes to ensure no lecture is recorded twice (prevents duplicates due to slow page loads).
* **🛡️ Robust Error Handling:** Includes a retry loop that waits for transcripts to load (up to 10 seconds) before skipping or erroring out.
* **🖱️ Hover Simulation:** Programmatically mimics user mouse movements to wake up dormant UI elements (like the "Next" button).
* **📑 Clean Formatting:** Generates a structured text file with `Section > Lecture` headers, making it easy to parse programmatically.
* **🎨 Floating UI:** Injects a draggable control panel directly into the Udemy interface.

---

## 🛠️ Installation

Since this is a custom developer tool, you will install it as an "Unpacked Extension."

1.  **Clone the Repository**
    ```bash
    git clone [https://github.com/kartikk-garg/udemy-transcript-downloader-for-llm.git](https://github.com/kartikk-garg/udemy-transcript-downloader-for-llm.git)
    ```

2.  **Open Chrome Extensions**
    * Navigate to `chrome://extensions/` in your browser.
    * Toggle **Developer mode** in the top right corner.

3.  **Load the Extension**
    * Click the **Load unpacked** button (top left).
    * Select the folder where you cloned this repository.

---

## 📖 How to Use

1.  **Login & Prepare:**
    * Log in to Udemy and open the course you want to scrape.
    * **Important:** Navigate to the **first video** of the course.
    * **Crucial:** Ensure the **"Transcript"** tab is open and visible in the sidebar.

2.  **Launch the Scraper:**
    * Click the extension icon in your Chrome toolbar.
    * Click **"Load Scraper"**.
    * A floating panel will appear on the screen.

3.  **Start the Loop:**
    * Click **"START LOOP"** on the floating panel.
    * *Hands off!* The script will now automatically:
        * Read the transcript.
        * Save it to memory.
        * Click the "Next" button.
        * Wait for the page to load and repeat.

4.  **Download:**
    * When the course is finished (or if you click "Stop & Download"), a `.txt` file will automatically download to your computer.

---

## ⚙️ Technical Details

This extension operates purely on **Vanilla JavaScript** (no heavy frameworks).

* **`manifest.json`**: Manifest V3 configuration.
* **`content.js`**: The brain of the operation. It injects the UI and runs the scraping loop.
    * Uses `MutationObserver` principles (via retry loops) to wait for DOM elements.
    * Extracts titles from `aria-label` attributes for 100% accuracy.
    * Uses `Blob` objects to generate downloadable text files client-side.
* **`popup.html/js`**: The launcher interface.

### The Output Format
The resulting text file is formatted for easy ingestion by AI models:

```text
Section 1: Introduction > Lecture 1: Welcome
------------------------
[Transcript text content here...]


Section 1: Introduction > Lecture 2: Setup
------------------------
[Transcript text content here...]

# PANSAPERES — Everything to Know

**Knowledge Without Boundaries.**

PANSAPERES is an offline-capable personal learning platform that transforms scattered study materials into a searchable knowledge library.

## 1. The Problem We Want to Solve

Students collect learning materials from multiple sources:

- Lecture notes
- Reference PDFs
- Subject materials
- E-books
- Online learning resources

Most students organize these documents into folders on their laptops. Although folders help store files, finding a particular concept across multiple PDFs can still be time-consuming.

A student may remember a topic but not remember which document or page contains it.

**PANSAPERES addresses this problem by making saved study materials searchable from one place.**

## 2. What Makes PANSAPERES Different?

A traditional folder system primarily organizes files. PANSAPERES adds a searchable learning layer on top of saved study documents.

| Traditional laptop folders | PANSAPERES |
|---|---|
| Store documents in folders | Store PDFs in a personal learning library |
| Open documents individually | Search across saved PDFs |
| Manually locate information | Find matching keywords and text snippets |
| Navigate through pages manually | Jump directly to the matching page |
| Depends on individual file organization | Search using the topic you remember |
| Offline file storage | Offline application access and saved PDF access |

### Our key differentiator: Search across your study library

Imagine searching for the word "Electronics".

Instead of opening several PDFs individually, PANSAPERES searches through saved PDFs and displays:

- The document containing the keyword
- The page number
- A matching text snippet
- A highlighted keyword
- An option to open the relevant page

This makes finding information within a personal study collection more convenient.

**PANSAPERES is not just another PDF storage website. It is a searchable personal knowledge library for students.**

## 3. Key Features

- **Learning Resource Discovery:** Explore educational resources through resource cards.
- **Search and Filters:** Find resources using search and stream filters.
- **PDF Upload:** Upload and save personal study materials.
- **Persistent Storage:** Store PDFs using IndexedDB, retaining them after page refreshes.
- **Cross-PDF Keyword Search:** Search for information across saved PDFs.
- **Search Result Snippets:** View matching text and highlighted keywords.
- **Direct Page Navigation:** Jump to the page containing a search result.
- **Offline Access:** Access cached application files and previously saved PDFs without an internet connection, subject to browser storage availability.
- **PWA Support:** Includes a web app manifest and service worker.

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | User interface and styling |
| JavaScript | Application logic |
| IndexedDB | Persistent PDF storage |
| PDF.js | PDF text extraction and processing |
| Service Workers | Offline application caching |
| Web App Manifest | Progressive Web App configuration |

## 5. How It Works

1. A student uploads study PDFs.
2. PANSAPERES saves the documents in browser storage using IndexedDB.
3. PDF.js helps extract and process PDF text for searching.
4. The student enters a keyword.
5. PANSAPERES searches the saved PDF collection.
6. Matching documents, page numbers and text snippets are displayed.
7. The student can jump directly to the relevant page.

## 6. Project Structure

```text
PANSAPERES/
├── index.html
├── style.css
├── app.js
├── manifest.json
├── sw.js
├── icons/
├── images/
│   └── pansaperes-logo.png
└── libs/
    └── pdfjs/
        ├── pdf.min.js
        └── pdf.worker.min.js
```

## 7. Run Locally

1. Clone the repository:

   `git clone https://github.com/yogithavidhu07-cell/PANSAPERES.git`

2. Open the project folder in Visual Studio Code.
3. Run the application using the Live Server extension.
4. Open the local URL provided by Live Server.

## 8. Offline Functionality

PANSAPERES uses two important browser technologies:

- **IndexedDB:** Stores uploaded PDF documents.
- **Service Workers and Cache API:** Cache application resources for offline access.

Previously saved PDFs and cached application files can be accessed offline, subject to browser storage availability.

External learning resource links still require an internet connection.

## 9. Future Enhancements

- Complete PWA installation support.
- Expand the educational resource library.
- Add subject-wise organization.
- Improve the learning experience across devices.
- Explore additional knowledge discovery features.

## 10. Project Status

Core application features have been implemented and tested locally.

PWA installation icon validation remains a pending improvement.

## 11. Author

**Yogitha**

B.E. — Artificial Intelligence and Machine Learning

GitHub: https://github.com/yogithavidhu07-cell

## 12. License

Currently shared for educational and portfolio purposes. No formal open-source license has been added.

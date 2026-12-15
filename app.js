
// ==========================================
// LEARNFREE - COMPLETE MAIN JAVASCRIPT
// ==========================================

// 1. PDF.js configuration
if (typeof pdfjsLib !== "undefined") {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "libs/pdfjs/pdf.worker.min.js";
}

// 2. Database configuration
const DB_NAME = "LearnFreeDB";
const STORE_NAME = "pdfs";

// 3. Learning resources
const learningResources = [
    {
        title: "Python",
        stream: "AIML",
        description: "Learn Python programming from the official tutorial.",
        url: "https://docs.python.org/3/tutorial/"
    },
    {
        title: "Machine Learning",
        stream: "AIML",
        description: "Explore machine learning through Google's free course.",
        url: "https://developers.google.com/machine-learning/crash-course"
    },
    {
        title: "Deep Learning",
        stream: "AIML",
        description: "Explore neural networks and deep learning.",
        url: "https://www.tensorflow.org/learn"
    },
    {
        title: "Artificial Intelligence",
        stream: "AIML",
        description: "Explore AI courses and learning materials.",
        url: "https://nptel.ac.in/"
    },
    {
        title: "Data Structures",
        stream: "CSE",
        description: "Learn data structures and algorithms.",
        url: "https://nptel.ac.in/"
    },
    {
        title: "Java Programming",
        stream: "CSE",
        description: "Learn Java using official learning materials.",
        url: "https://dev.java/learn/"
    },
    {
        title: "Database Management",
        stream: "CSE",
        description: "Explore database and SQL learning resources.",
        url: "https://www.w3schools.com/sql/"
    },
    {
        title: "Digital Electronics",
        stream: "ECE",
        description: "Learn digital electronics fundamentals.",
        url: "https://nptel.ac.in/"
    },
    {
        title: "Circuit Theory",
        stream: "EEE",
        description: "Explore electrical engineering courses.",
        url: "https://nptel.ac.in/"
    },
    {
        title: "Engineering Mechanics",
        stream: "MECH",
        description: "Explore mechanical engineering learning resources.",
        url: "https://nptel.ac.in/"
    },
    {
        title: "Engineering Mathematics",
        stream: "GENERAL",
        description: "Learn mathematics and engineering fundamentals.",
        url: "https://nptel.ac.in/"
    }
];

// 4. Open IndexedDB
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);

        request.onsuccess = () => resolve(request.result);

        request.onerror = () => reject(request.error);

        request.onupgradeneeded = event => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, {
                    keyPath: "id"
                });
            }
        };
    });
}

// 5. Extract PDF text
async function extractPDFText(file) {
    if (typeof pdfjsLib === "undefined") {
        throw new Error("PDF.js is not loaded.");
    }

    const arrayBuffer = await file.arrayBuffer();

    const pdf = await pdfjsLib.getDocument({
        data: arrayBuffer
    }).promise;

    let fullText = "";

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();

        const pageText = textContent.items
            .map(item => item.str)
            .join(" ");

        fullText += `\nPage ${pageNum}:\n${pageText}\n`;
    }

    return fullText;
}

// 6. Save PDF
async function savePDF(file) {
    const extractedText = await extractPDFText(file);
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);

        store.put({
            id: Date.now().toString(),
            name: file.name,
            file: file,
            text: extractedText,
            uploadedAt: new Date().toISOString()
        });

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };

        transaction.onabort = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

// 7. Get saved PDFs
async function getSavedPDFs() {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).getAll();

        request.onsuccess = () => {
            const results = request.result;
            db.close();
            resolve(results);
        };

        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

// 8. Display saved PDFs
// 8. Display and manage saved PDFs
async function displaySavedPDFs() {
    const list = document.getElementById("savedPdfList");

    if (!list) return;

    try {
        const savedPdfs = await getSavedPDFs();
        list.innerHTML = "";

        if (savedPdfs.length === 0) {
            list.textContent = "No PDFs saved yet.";
            return;
        }

        savedPdfs.forEach(pdf => {
            const item = document.createElement("div");
            item.className = "saved-pdf-item";

            const name = document.createElement("p");
            name.textContent = pdf.name;

            const openButton = document.createElement("button");
            openButton.textContent = "Open PDF";

            openButton.addEventListener("click", () => {
                if (!pdf.file) {
                    alert("PDF file is unavailable.");
                    return;
                }

                const url = URL.createObjectURL(pdf.file);
                window.open(url, "_blank");
                setTimeout(() => URL.revokeObjectURL(url), 60000);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete PDF";

            deleteButton.addEventListener("click", async () => {
                if (!confirm(`Delete ${pdf.name}?`)) return;

                try {
                    const db = await openDatabase();

                    const transaction = db.transaction(
                        STORE_NAME, "readwrite"
                    );

                    transaction.objectStore(STORE_NAME).delete(pdf.id);

                    transaction.oncomplete = async () => {
                        db.close();
                        await displaySavedPDFs();
                        alert("PDF deleted successfully.");
                    };

                    transaction.onerror = () => {
                        db.close();
                        alert("Unable to delete PDF.");
                    };
                } catch (error) {
                    alert("Delete failed: " + error.message);
                }
            });

            item.appendChild(name);
            item.appendChild(openButton);
            item.appendChild(deleteButton);

            list.appendChild(item);
        });

    } catch (error) {
        console.error("PDF display error:", error);
        list.textContent = "Unable to load saved PDFs.";
    }
}

// 9. Update text in older saved PDFs
async function updatePDFText(id, text) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(id);

        request.onsuccess = () => {
            const pdf = request.result;

            if (pdf) {
                pdf.text = text;
                store.put(pdf);
            }
        };

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

// 10. Search inside PDFs
// 10. Search inside PDFs and identify matching page numbers
async function searchInsidePDFs(query) {
    const searchTerm = query.toLowerCase().trim();

    if (!searchTerm) return [];

    const savedPdfs = await getSavedPDFs();
    const results = [];

    for (const pdf of savedPdfs) {
        const pageMatches = [];

        if (pdf.file) {
            try {
                const arrayBuffer = await pdf.file.arrayBuffer();

                const document = await pdfjsLib.getDocument({
                    data: arrayBuffer
                }).promise;

                for (let pageNum = 1; pageNum <= document.numPages; pageNum++) {
                    const page = await document.getPage(pageNum);
                    const content = await page.getTextContent();

                    const pageText = content.items
                        .map(item => item.str)
                        .join(" ");

                    if (pageText.toLowerCase().includes(searchTerm)) {
                        pageMatches.push({
                            pageNumber: pageNum,
                            text: pageText
                        });
                    }
                }
            } catch (error) {
                console.error("PDF page search error:", error);
            }
        }

        if (pageMatches.length === 0 && pdf.text) {
            const sections = pdf.text.split(/\nPage\s+(\d+):\n/);

            for (let i = 1; i < sections.length; i += 2) {
                const pageNumber = Number(sections[i]);
                const pageText = sections[i + 1] || "";

                if (pageText.toLowerCase().includes(searchTerm)) {
                    pageMatches.push({ pageNumber, text: pageText });
                }
            }
        }

        if (pageMatches.length > 0) {
            results.push({
                ...pdf,
                pageMatches
            });
        }
    }

    return results;
}

// 11. Display PDF search results
// 11. Display PDF search results with page numbers
// 11. Display PDF search results with highlighting
// 11. PDF search results with highlighting and Open Page
function displayPDFSearchResults(results, query) {
    const resultsDiv = document.getElementById("pdfSearchResults");
    resultsDiv.innerHTML = "";

    if (results.length === 0) {
        resultsDiv.textContent = "No matching PDFs found.";
        return;
    }

    const totalPages = results.reduce(
        (count, pdf) => count + pdf.pageMatches.length, 0
    );

    const heading = document.createElement("h3");
    heading.textContent =
        `Found ${results.length} matching PDF(s) across ${totalPages} matching page(s)`;

    resultsDiv.appendChild(heading);

    results.forEach(pdf => {
        const item = document.createElement("div");
        item.className = "pdf-result";

        const name = document.createElement("h4");
        name.textContent = pdf.name;
        item.appendChild(name);

        pdf.pageMatches.forEach(match => {
            const pageLabel = document.createElement("p");
            pageLabel.textContent = `Page ${match.pageNumber}`;
            item.appendChild(pageLabel);

            const preview = document.createElement("p");
            const position = match.text.toLowerCase().indexOf(
                query.toLowerCase()
            );

            const start = Math.max(0, position - 70);
            const end = Math.min(
                match.text.length,
                position + query.length + 120
            );

            const snippet = match.text.substring(start, end);
            const index = snippet.toLowerCase().indexOf(query.toLowerCase());

            preview.append(document.createTextNode(
                "..." + snippet.substring(0, index)
            ));

            const highlight = document.createElement("mark");
            highlight.textContent = snippet.substring(
                index, index + query.length
            );
            preview.appendChild(highlight);

            preview.append(document.createTextNode(
                snippet.substring(index + query.length) + "..."
            ));

            item.appendChild(preview);

            const openPageButton = document.createElement("button");
            openPageButton.textContent = `Open Page ${match.pageNumber}`;

            openPageButton.addEventListener("click", () => {
                if (!pdf.file) {
                    alert("PDF file is unavailable.");
                    return;
                }

                const url = URL.createObjectURL(pdf.file);
                window.open(
                    `${url}#page=${match.pageNumber}`,
                    "_blank"
                );

                setTimeout(() => URL.revokeObjectURL(url), 60000);
            });

            item.appendChild(openPageButton);
        });

        resultsDiv.appendChild(item);
    });
}

// 12. Display learning resources with Learn Now buttons
function displayResources() {
    const resourcesDiv = document.getElementById("resources");
    const searchInput = document.getElementById("searchInput");
    const streamFilter = document.getElementById("streamFilter");

    const query = searchInput.value.toLowerCase().trim();
    const selectedStream = streamFilter.value;

    const filteredResources = learningResources.filter(resource => {
        const matchesSearch =
            resource.title.toLowerCase().includes(query) ||
            resource.description.toLowerCase().includes(query) ||
            resource.stream.toLowerCase().includes(query);

        const matchesStream =
            selectedStream === "all" ||
            resource.stream === selectedStream;

        return matchesSearch && matchesStream;
    });

    resourcesDiv.innerHTML = "";

    if (filteredResources.length === 0) {
        resourcesDiv.textContent =
            "No matching learning resources found.";
        return;
    }

    filteredResources.forEach(resource => {
        const card = document.createElement("div");
        card.className = "resource-card";

        const stream = document.createElement("span");
        stream.className = "stream-label";
        stream.textContent = resource.stream;

        const title = document.createElement("h3");
        title.textContent = resource.title;

        const description = document.createElement("p");
        description.textContent = resource.description;

        const learnButton = document.createElement("button");
        learnButton.type = "button";
        learnButton.textContent = "Learn Now";

        learnButton.addEventListener("click", () => {
            window.open(
                resource.url,
                "_blank",
                "noopener,noreferrer"
            );
        });

        card.appendChild(stream);
        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(learnButton);

        resourcesDiv.appendChild(card);
    });
}

// 13. Initialize application
document.addEventListener("DOMContentLoaded", () => {

    // PDF upload
    const pdfInput = document.getElementById("pdfInput");
    const savePdfBtn = document.getElementById("savePdfBtn");

    savePdfBtn.addEventListener("click", async () => {
        const file = pdfInput.files[0];

        if (!file) {
            alert("Please select a PDF first.");
            return;
        }

        if (
            file.type !== "application/pdf" &&
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            alert("Please select a valid PDF.");
            return;
        }

        try {
            savePdfBtn.disabled = true;
            savePdfBtn.textContent = "Extracting and saving...";

            await savePDF(file);
            await displaySavedPDFs();

            alert("PDF saved successfully!");
            pdfInput.value = "";

        } catch (error) {
            console.error("PDF saving error:", error);
            alert("PDF saving failed: " + error.message);

        } finally {
            savePdfBtn.disabled = false;
            savePdfBtn.textContent = "Save PDF";
        }
    });

    // Load saved PDFs
    displaySavedPDFs();

    // PDF search
    const searchBtn = document.getElementById("pdfSearchBtn");
    const searchInput = document.getElementById("pdfSearchInput");
    const resultsDiv = document.getElementById("pdfSearchResults");

    async function performPDFSearch() {
        const query = searchInput.value.trim();

        if (!query) {
            resultsDiv.textContent = "Please enter a topic to search.";
            searchInput.focus();
            return;
        }

        searchBtn.disabled = true;
        searchBtn.textContent = "Searching...";
        resultsDiv.textContent = "Searching your PDFs...";

        try {
            const results = await searchInsidePDFs(query);
            displayPDFSearchResults(results, query);

        } catch (error) {
            console.error("PDF search error:", error);
            resultsDiv.textContent = "Search failed: " + error.message;

        } finally {
            searchBtn.disabled = false;
            searchBtn.textContent = "Search PDFs";
        }
    }

    searchBtn.addEventListener("click", performPDFSearch);

    searchInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            performPDFSearch();
        }
    });

    // Resource search and stream filtering
    const resourceSearch = document.getElementById("searchInput");
    const streamFilter = document.getElementById("streamFilter");

    resourceSearch.addEventListener("input", displayResources);
    streamFilter.addEventListener("change", displayResources);

    displayResources();

    // Network status
    function updateNetworkStatus() {
        const status = document.getElementById("networkStatus");

        status.textContent = navigator.onLine
            ? "Online"
            : "Offline";
    }

    window.addEventListener("online", updateNetworkStatus);
    window.addEventListener("offline", updateNetworkStatus);

    updateNetworkStatus();

    // Service worker
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("sw.js")
            .catch(error => {
                console.error("Service Worker error:", error);
            });
    }
});

document.getElementById('searchInput').addEventListener('input', async (e) => {
    const word = e.target.value;
    const statusDiv = document.getElementById('status');

    // Identify the active tab you are currently looking at
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!word) {
        statusDiv.textContent = "Please enter a word.";
        statusDiv.className = "not-found";
        
        // Clear highlights if input is empty
        if (tab) {
            chrome.tabs.sendMessage(tab.id, { action: "findText", word: "" }, () => {
                // Ignore any errors when clearing
                let _ = chrome.runtime.lastError;
            });
        }
        return;
    }

    statusDiv.textContent = "Searching...";
    statusDiv.className = "";

    if (tab) {
        // Send a message to that tab to trigger the highlight script
        chrome.tabs.sendMessage(tab.id, { action: "findText", word: word }, (response) => {
            // Handle pages where extensions aren't allowed to run (like new tab pages or settings)
            if (chrome.runtime.lastError) {
                statusDiv.textContent = "Cannot search on this page.";
                statusDiv.className = "not-found";
                return;
            }

            // Update the popup based on the response from the web page
            if (response && response.foundCount > 0) {
                statusDiv.textContent = `Found ${response.foundCount} time(s)!`;
                statusDiv.className = "found";
            } else {
                statusDiv.textContent = "Text not found.";
                statusDiv.className = "not-found";
            }
        });
    }
});

document.getElementById('reloadBtn').addEventListener('click', async () => {
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
        chrome.tabs.reload(tab.id);
    }
});

// Listen for messages coming from popup.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "findText") {
        const count = highlightText(request.word);
        // Send the final count back to the popup menu
        sendResponse({ foundCount: count });
    }
});

function highlightText(searchText) {
    // First, clear any old highlights from previous searches
    clearHighlights();

    if (!searchText) return 0;

    const regex = new RegExp(`(${searchText})`, 'gi');
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    const nodesToReplace = [];
    let node;

    while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (parent && parent.tagName !== 'SCRIPT' && parent.tagName !== 'STYLE' && parent.tagName !== 'NOSCRIPT') {
            if (regex.test(node.nodeValue)) {
                nodesToReplace.push(node);
            }
        }
    }

    let foundCount = 0;

    nodesToReplace.forEach(textNode => {
        // Count how many times the word appears in this specific text node
        const matches = textNode.nodeValue.match(regex);
        if (matches) foundCount += matches.length;

        const wrapper = document.createElement('span');
        wrapper.innerHTML = textNode.nodeValue.replace(regex, `<span class="my-custom-highlight">$1</span>`);
        
        while (wrapper.firstChild) {
            textNode.parentNode.insertBefore(wrapper.firstChild, textNode);
        }
        textNode.parentNode.removeChild(textNode);
    });

    return foundCount;
}

// A helper function to remove highlights before starting a new search
function clearHighlights() {
    const highlights = document.querySelectorAll('.my-custom-highlight');
    highlights.forEach(el => {
        const parent = el.parentNode;
        parent.replaceChild(document.createTextNode(el.textContent), el);
        parent.normalize(); 
    });
}

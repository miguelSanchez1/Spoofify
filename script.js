// Spoofytunes - Music Downloader Script
// ---------------------------------------------------------------------------
// Sections: search, recommendation boxes, results, download

document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const resultsSection = document.getElementById('resultsSection');
    const recommendationBoxes = document.querySelectorAll('.recommendation-box');

    // Search: button and Enter key
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    // Recommendation boxes: click runs search for that category
    recommendationBoxes.forEach(function(box) {
        box.addEventListener('click', function() {
            const titleEl = box.querySelector('.recommendation-box__title');
            if (titleEl) {
                searchInput.value = titleEl.textContent.trim();
                performSearch();
            }
        });
    });

    function performSearch() {
        const query = searchInput.value.trim();
        
        if (!query) {
            alert('Please enter a search term');
            return;
        }

        // Clear previous results
        resultsSection.innerHTML = '<p class="placeholder-text">Searching...</p>';

        // Simulate search (replace with actual API call)
        setTimeout(() => {
            displayResults(query);
        }, 500);
    }

    function displayResults(query) {
        // Mock data - replace with actual API results
        const mockResults = [
            { title: 'Example Song 1', artist: 'Artist Name' },
            { title: 'Example Song 2', artist: 'Another Artist' },
            { title: 'Example Song 3', artist: 'Third Artist' }
        ];

        if (mockResults.length === 0) {
            resultsSection.innerHTML = '<p class="placeholder-text">No results found. Try a different search term.</p>';
            return;
        }

        resultsSection.innerHTML = mockResults.map((song, index) => `
            <div class="song-item">
                <div class="song-info">
                    <div class="song-title">${song.title}</div>
                    <div class="song-artist">${song.artist}</div>
                </div>
                <button class="download-btn" onclick="downloadSong('${song.title}', '${song.artist}')">
                    Download
                </button>
            </div>
        `).join('');
    }

    // Make downloadSong available globally
    window.downloadSong = function(title, artist) {
        alert(`Download functionality for "${title}" by ${artist} would be implemented here.\n\nNote: This is a demo. Actual implementation would require:\n- Backend API integration\n- Music source API (YouTube, Spotify, etc.)\n- Download handling\n- Legal compliance`);
    };
});


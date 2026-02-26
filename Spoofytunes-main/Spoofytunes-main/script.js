document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const resultsSection = document.getElementById('resultsSection');
    const recommendationBoxes = document.querySelectorAll('.recommendation-box');

    // Header: show logged-in user or Create account / Log in
    var linkCreateAccount = document.getElementById('linkCreateAccount');
    var linkLogin = document.getElementById('linkLogin');
    var headerUser = document.getElementById('headerUser');
    var btnLogout = document.getElementById('btnLogout');
    fetch('/api/me')
        .then(function (r) { return r.json(); })
        .then(function (data) {
            if (data.user) {
                linkCreateAccount.style.display = 'none';
                linkLogin.style.display = 'none';
                headerUser.textContent = 'Hi, ' + data.user.username;
                headerUser.style.display = 'inline';
                btnLogout.style.display = 'inline-block';
            }
        });
    btnLogout.addEventListener('click', function () {
        fetch('/api/logout', { method: 'POST' })
            .then(function () { window.location.reload(); });
    });

    // Search: button and Enter key
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    var artistModal = document.getElementById('artistModal');
    var artistModalTitle = document.getElementById('artistModalTitle');
    var artistModalTracks = document.getElementById('artistModalTracks');
    var artistModalClose = document.getElementById('artistModalClose');
    var trackPreview = document.getElementById('trackPreview');

    function openArtistModal(artistName, tracks, apiError) {
        artistModalTitle.textContent = 'Top tracks: ' + artistName;
        if (apiError) {
            var sub = document.getElementById('artistModalSubtitle');
            if (!sub) {
                sub = document.createElement('p');
                sub.id = 'artistModalSubtitle';
                sub.className = 'modal-subtitle';
                artistModalTitle.parentNode.insertBefore(sub, artistModalTitle.nextSibling);
            }
            sub.textContent = 'Showing demo tracks (Spotify unavailable)';
            sub.style.display = '';
        } else {
            var sub = document.getElementById('artistModalSubtitle');
            if (sub) sub.style.display = 'none';
        }
        artistModalTracks.innerHTML = '';
        trackPreview.src = '';
        if (!tracks || tracks.length === 0) {
            artistModalTracks.innerHTML = '<li class="track-row"><span class="track-row__name">No tracks available.</span></li>';
        } else {
            tracks.forEach(function(t) {
                var li = document.createElement('li');
                li.className = 'track-row';
                var hasPreview = !!(t.preview_url && t.preview_url.trim());
                var playBtn = '<button type="button" class="btn-play" ' + (hasPreview ? '' : 'disabled') + ' data-preview-url="' + (t.preview_url || '').replace(/"/g, '&quot;') + '">Play</button>';
                var openBtn = t.external_url ? '<a href="' + t.external_url + '" target="_blank" rel="noopener" class="btn-open">Open in Spotify</a>' : '';
                var downloadBtn = t.download_url ? '<a href="' + t.download_url + '" class="btn-download" download>Download</a>' : '';
                li.innerHTML = '<span class="track-row__name">' + (t.name || 'Unknown') + '</span><div class="track-row__actions">' + playBtn + downloadBtn + openBtn + '</div>';
                artistModalTracks.appendChild(li);
            });
        }
        artistModal.classList.add('is-open');
        artistModal.setAttribute('aria-hidden', 'false');
    }

    function closeArtistModal() {
        trackPreview.pause();
        trackPreview.src = '';
        artistModal.classList.remove('is-open');
        artistModal.setAttribute('aria-hidden', 'true');
    }

    artistModalClose.addEventListener('click', closeArtistModal);
    artistModal.querySelector('.modal-overlay').addEventListener('click', closeArtistModal);
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && artistModal.classList.contains('is-open')) closeArtistModal();
    });

    artistModalTracks.addEventListener('click', function(e) {
        var playBtn = e.target.closest('.btn-play');
        if (!playBtn || playBtn.disabled) return;
        var url = playBtn.getAttribute('data-preview-url');
        if (url) {
            trackPreview.src = url;
            trackPreview.play();
        }
    });

    resultsSection.addEventListener('click', function(e) {
        var card = e.target.closest('.artist-card');
        if (!card) return;
        var id = card.getAttribute('data-artist-id');
        var name = card.getAttribute('data-artist-name') || 'Artist';
        if (!id || !id.trim()) {
            alert('Tracks are only available for artists found via search.');
            return;
        }
        artistModalTitle.textContent = 'Top tracks: ' + name;
        artistModalTracks.innerHTML = '<li class="track-row"><span class="track-row__name">Loading tracks...</span></li>';
        trackPreview.src = '';
        artistModal.classList.add('is-open');
        artistModal.setAttribute('aria-hidden', 'false');
        fetch('/api/artist/' + encodeURIComponent(id) + '/tracks')
            .then(function(r) { return r.json(); })
            .then(function(data) {
                var tracks = data.tracks || [];
                var err = data.error;
                if (err && tracks.length === 0) {
                    openArtistModal(name, []);
                    artistModalTracks.innerHTML = '<li class="track-row"><span class="track-row__name">' + (err.replace(/</g, '&lt;')) + '</span></li>';
                } else {
                    openArtistModal(name, tracks, err);
                }
            })
            .catch(function() {
                closeArtistModal();
                alert('Could not load tracks. Try again.');
            });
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

    var placeholderFallback = 'https://ui-avatars.com/api/?name=Artist&size=200&background=6366f1&color=fff';

    var localArtists = [
        { name: 'A Boogie Wit da Hoodie', imageUrl: 'https://ui-avatars.com/api/?name=A+Boogie&size=200&background=667eea&color=fff' },
        { name: 'The Weeknd', imageUrl: 'https://ui-avatars.com/api/?name=The+Weeknd&size=200&background=8b5cf6&color=fff' },
        { name: 'SZA', imageUrl: '/sza.png' }
    ];

    function getMatchingLocalArtists(query) {
        var q = query.toLowerCase();
        if (q === 'artist' || q === 'artists') return localArtists;
        return localArtists.filter(function (a) { return a.name.toLowerCase().indexOf(q) !== -1; });
    }

    function renderArtistCards(artists) {
        return '<h3 class="results-heading">Artists</h3><div class="artist-results">' +
            artists.map(function (artist) {
                var fallback = artist.fallbackUrl || placeholderFallback;
                var imgSrc = (artist.imageUrl && artist.imageUrl.trim()) ? artist.imageUrl : fallback;
                var id = (artist.id && artist.id.trim()) ? artist.id : '';
                return '<div class="artist-card" data-artist-id="' + (id.replace(/"/g, '&quot;')) + '" data-artist-name="' + (artist.name.replace(/"/g, '&quot;')) + '">' +
                    '<img class="artist-card__image" src="' + imgSrc + '" alt="' + artist.name + '" onerror="this.onerror=null;this.src=\'' + fallback + '\'">' +
                    '<p class="artist-card__name">' + artist.name + '</p>' +
                    '<p class="artist-card__label">Artist</p>' +
                    '</div>';
            }).join('') +
            '</div>';
    }

    function performSearch() {
        var query = searchInput.value.trim();
        if (!query) {
            alert('Please enter a search term');
            return;
        }
        resultsSection.innerHTML = '<p class="placeholder-text">Searching...</p>';
        fetch('/api/search?q=' + encodeURIComponent(query))
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (data.artists && data.artists.length > 0) {
                    resultsSection.innerHTML = renderArtistCards(data.artists);
                    return;
                }
                if (data.fallback) {
                    var matching = getMatchingLocalArtists(query);
                    if (matching.length > 0) {
                        resultsSection.innerHTML = renderArtistCards(matching);
                        return;
                    }
                    var mockResults = [
                        { title: 'Example Song 1', artist: 'Artist Name' },
                        { title: 'Example Song 2', artist: 'Another Artist' },
                        { title: 'Example Song 3', artist: 'Third Artist' }
                    ];
                    resultsSection.innerHTML = mockResults.map(function (song) {
                        return '<div class="song-item">' +
                            '<div class="song-info">' +
                            '<div class="song-title">' + song.title + '</div>' +
                            '<div class="song-artist">' + song.artist + '</div>' +
                            '</div>' +
                            '<button class="download-btn" onclick="downloadSong(\'' + song.title + '\', \'' + song.artist + '\')">Download</button>' +
                            '</div>';
                    }).join('');
                    return;
                }
                resultsSection.innerHTML = '<p class="placeholder-text">No results found. Try a different search term.</p>';
            })
            .catch(function () {
                var matching = getMatchingLocalArtists(query);
                if (matching.length > 0) {
                    resultsSection.innerHTML = renderArtistCards(matching);
                } else {
                    resultsSection.innerHTML = '<p class="placeholder-text">Search failed. Try again.</p>';
                }
            });
    }

    // downloadSong exposed on window for onclick handlers
    window.downloadSong = function(title, artist) {
        alert(`Download functionality for "${title}" by ${artist} would be implemented here.\n\nNote: This is a demo. Actual implementation would require:\n- Backend API integration\n- Music source API (YouTube, Spotify, etc.)\n- Download handling\n- Legal compliance`);
    };
});


document.addEventListener('DOMContentLoaded', () => {
    // Check user auth (local storage)
    let currentUser = localStorage.getItem('nexus_username');
    const authModal = document.getElementById('authModal');
    const saveNameBtn = document.getElementById('saveNameBtn');
    const usernameInput = document.getElementById('usernameInput');
    const userProfilePanel = document.getElementById('userProfilePanel');

    if (!currentUser) {
        authModal.classList.remove('hidden');
    } else {
        renderUserProfile();
    }

    saveNameBtn.addEventListener('click', () => {
        const name = usernameInput.value.trim();
        if (name.length > 0) {
            currentUser = name;
            localStorage.setItem('nexus_username', currentUser);
            authModal.classList.add('hidden');
            renderUserProfile();
        }
    });

    function renderUserProfile() {
        userProfilePanel.innerHTML = `
            <span>${currentUser}</span>
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser)}&background=random" alt="Avatar">
        `;
    }

    function formatDate(dateStr) {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' });
    }

    const threadsFeed = document.getElementById('threadsFeed');

    async function loadThreads() {
        try {
            const res = await fetch('/api/threads');
            const threads = await res.json();
            renderThreads(threads);
        } catch (error) {
            console.error('Error fetching threads:', error);
            threadsFeed.innerHTML = '<div class="error"><i class="fas fa-exclamation-triangle"></i> Gagal terhubung ke server Node.js. Pastikan Anda menjalankan "node server.js".</div>';
        }
    }

    function renderThreads(threads) {
        if (threads.length === 0) {
            threadsFeed.innerHTML = '<div class="empty-state"><i class="fas fa-comment-dots"></i><br>Belum ada diskusi. Kirim sapaan pertama untuk teman Anda!</div>';
            return;
        }

        threadsFeed.innerHTML = '';
        threads.forEach(thread => {
            const el = document.createElement('article');
            el.className = 'glass-panel thread-item';

            let commentsHtml = '';
            thread.comments.forEach(cm => {
                commentsHtml += `
                    <div class="comment-item">
                        <div class="comment-meta">
                            <strong>${cm.author}</strong>
                            <span class="time">${formatDate(cm.timestamp)}</span>
                        </div>
                        <div class="comment-body">${cm.content}</div>
                    </div>
                `;
            });

            el.innerHTML = `
                <div class="thread-header">
                    <div class="thread-author">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(thread.author)}&background=random" alt="">
                        <div class="author-meta">
                            <h4>${thread.author}</h4>
                            <span>${formatDate(thread.timestamp)}</span>
                        </div>
                    </div>
                </div>
                <div class="thread-content">
                    <h3>${thread.title}</h3>
                    <p>${thread.content}</p>
                </div>
                
                <div class="comments-section">
                    <div class="comments-list" id="comments-${thread.id}">
                        ${commentsHtml}
                    </div>
                    <div class="add-comment">
                        <input type="text" id="comment-input-${thread.id}" placeholder="Balas komentar untuk ${thread.author}...">
                        <button class="btn-small" onclick="addComment('${thread.id}')"><i class="fas fa-reply"></i> Balas</button>
                    </div>
                </div>
            `;
            threadsFeed.appendChild(el);
        });
    }

    // Exposed to window for onclick handler
    window.addComment = async function (threadId) {
        if (!currentUser) {
            authModal.classList.remove('hidden');
            return;
        }
        const inputStr = document.getElementById(`comment-input-${threadId}`);
        const content = inputStr.value.trim();
        if (!content) return;

        try {
            await fetch(`/api/threads/${threadId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ author: currentUser, content })
            });
            inputStr.value = '';
            loadThreads(); // Reload UI
        } catch (error) {
            alert('Gagal menambahkan komentar.');
        }
    };

    const postThreadBtn = document.getElementById('postThreadBtn');
    const threadTitle = document.getElementById('threadTitle');
    const threadContent = document.getElementById('threadContent');

    postThreadBtn.addEventListener('click', async () => {
        if (!currentUser) {
            authModal.classList.remove('hidden');
            return;
        }

        const title = threadTitle.value.trim();
        const content = threadContent.value.trim();

        if (!title || !content) {
            alert('Judul dan isi tidak boleh kosong!');
            return;
        }

        postThreadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';

        try {
            await fetch('/api/threads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ author: currentUser, title, content })
            });

            threadTitle.value = '';
            threadContent.value = '';
            loadThreads();
        } catch (error) {
            alert('Gagal membuat diskusi.');
        } finally {
            postThreadBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Posting Topik';
        }
    });

    // Auto refresh feed every 5 seconds so friends see updates instantly
    setInterval(loadThreads, 5000);
    loadThreads();
});

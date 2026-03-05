// ------------------------------
// DevBlog Responsive Script
// ------------------------------

// Global State
let posts = [];
const defaultImage = 'images/default.jpg';

// 1️⃣ Dark Mode
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') document.body.classList.add('dark-mode');

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
        });
    }
}

// 2️⃣ Load Posts
async function loadPosts() {
    try {
        const response = await fetch('posts/posts.json');
        const data = await response.json();
        posts = Array.isArray(data[0]) ? data[0] : data;
        renderPosts(posts);
    } catch (error) {
        console.error('Error loading posts:', error);
    }
}

// 3️⃣ Render Homepage Posts (Responsive)
function renderPosts(data) {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;

    grid.innerHTML = '';
    if (!data.length) {
        grid.innerHTML = '<p style="text-align:center;">No posts found.</p>';
        return;
    }

    data.forEach(post => {
        const card = document.createElement('div');
        card.className = 'blog-card';
        card.innerHTML = `
            <img src="${post.image || defaultImage}" alt="${post.title}" class="card-image">
            <div class="card-content">
                <div class="card-meta">
                    <span>${post.category}</span> • <span>${post.date}</span>
                </div>
                <h2 class="card-title"><a href="post.html?id=${post.id}">${post.title}</a></h2>
                <p class="card-excerpt">${post.excerpt}</p>
                <a href="post.html?id=${post.id}" class="btn-primary">Read More</a>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 4️⃣ Article Page Logic
async function loadArticle() {
    const articleContainer = document.getElementById('article-content');
    if (!articleContainer) return;

    const postId = parseInt(new URLSearchParams(window.location.search).get('id'));
    if (!postId) {
        articleContainer.innerHTML = '<h2>Post not found</h2>';
        return;
    }

    if (!posts.length) await loadPosts();

    const post = posts.find(p => p.id === postId);
    if (!post) {
        articleContainer.innerHTML = '<h2>Post not found</h2>';
        return;
    }

    const htmlContent = window.marked ? window.marked.parse(post.content) : post.content;

    articleContainer.innerHTML = `
        <header class="article-header">
            <h1>${post.title}</h1>
            <div class="article-meta">
                <span>By ${post.author}</span> • <span>${post.date}</span> • <span>${post.category}</span>
            </div>
        </header>
        <img src="${post.image || defaultImage}" alt="${post.title}" class="article-image">
        <div class="article-body">
            ${htmlContent}
        </div>
    `;

    loadComments(postId);
}

// 5️⃣ Comments
function loadComments(postId) {
    const container = document.getElementById('comments-container');
    const form = document.getElementById('comment-form');
    if (!container) return;

    const commentsKey = `comments_${postId}`;
    const comments = JSON.parse(localStorage.getItem(commentsKey)) || [];

    container.innerHTML = '';
    if (!comments.length) {
        container.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
    } else {
        comments.forEach(c => {
            const div = document.createElement('div');
            div.className = 'comment-item';
            div.innerHTML = `
                <div class="comment-author">${c.author}</div>
                <div class="comment-date">${c.date}</div>
                <div class="comment-text">${c.text}</div>
            `;
            container.appendChild(div);
        });
    }

    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const nameInput = document.getElementById('comment-name');
            const textInput = document.getElementById('comment-text');

            const newComment = {
                id: Date.now(),
                author: nameInput.value || 'Anonymous',
                text: textInput.value,
                date: new Date().toLocaleDateString()
            };

            const existingComments = JSON.parse(localStorage.getItem(commentsKey)) || [];
            existingComments.push(newComment);
            localStorage.setItem(commentsKey, JSON.stringify(existingComments));

            loadComments(postId);
            textInput.value = '';
        });
    }
}

// 6️⃣ Search & Filter
function filterPosts() {
    const searchInput = document.getElementById('search-input')?.value.toLowerCase() || '';
    const activeCategory = document.querySelector('.category-btn.active')?.dataset.category || 'All';

    const filtered = posts.filter(post => {
        const matchesSearch = post.title.toLowerCase().includes(searchInput) || post.excerpt.toLowerCase().includes(searchInput);
        const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    renderPosts(filtered);
}

// 7️⃣ Admin Dashboard
function initAdmin() {
    const adminBtn = document.getElementById('admin-toggle');
    const adminPanel = document.getElementById('admin-panel');
    if (!adminBtn || !adminPanel) return;

    adminBtn.addEventListener('click', () => {
        adminPanel.classList.toggle('active');
        if (adminPanel.classList.contains('active')) renderAdminPosts();
    });

    const addForm = document.getElementById('add-post-form');
    if (addForm) {
        addForm.addEventListener('submit', e => {
            e.preventDefault();
            const newPost = {
                id: Date.now(),
                title: document.getElementById('p-title').value,
                author: document.getElementById('p-author').value,
                date: new Date().toLocaleDateString(),
                category: document.getElementById('p-category').value,
                image: document.getElementById('p-image').value,
                excerpt: document.getElementById('p-excerpt').value,
                content: document.getElementById('p-content').value
            };
            posts.unshift(newPost);
            renderPosts(posts);
            renderAdminPosts();
            addForm.reset();
            alert('Post added successfully!');
        });
    }
}

function renderAdminPosts() {
    const list = document.getElementById('admin-post-list');
    if (!list) return;
    list.innerHTML = '';
    posts.forEach(post => {
        const item = document.createElement('div');
        item.className = 'admin-item';
        item.innerHTML = `
            <span>${post.title} (${post.category})</span>
            <button class="btn-danger" onclick="deletePost(${post.id})">Delete</button>
        `;
        list.appendChild(item);
    });
}

window.deletePost = id => {
    if (confirm('Are you sure?')) {
        posts = posts.filter(p => p.id !== id);
        renderPosts(posts);
        renderAdminPosts();
    }
};

// 8️⃣ Initialize Everything
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadPosts();
    loadArticle();
    initAdmin();

    // Search input
    const searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.addEventListener('input', filterPosts);

    // Category buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            filterPosts();
        });
    });
});
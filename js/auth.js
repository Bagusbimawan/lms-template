/**
 * Authentication Module
 * Handles Login, Registration and Session checking.
 * Supports avatar image stored as base64 in localStorage.
 */

const Auth = {
    SESSION_KEY: 'lms_currentUser',

    getCurrentUser: () => {
        const session = localStorage.getItem(Auth.SESSION_KEY);
        if (!session) return null;
        const { id } = JSON.parse(session);
        return DB.getUserById(id);
    },

    requireAuth: () => {
        const user = Auth.getCurrentUser();
        if (!user && window.location.pathname.includes('dashboard.html')) {
            window.location.href = 'login.html';
        }
        return user;
    },

    redirectIfAuth: () => {
        const user = Auth.getCurrentUser();
        if (user && window.location.pathname.includes('login.html')) {
            window.location.href = 'dashboard.html';
        }
    },

    login: (email, password) => {
        const user = DB.getUserByEmail(email);
        if (!user) { alert('User not found!'); return false; }
        if (user.password !== password) { alert('Incorrect password!'); return false; }
        localStorage.setItem(Auth.SESSION_KEY, JSON.stringify({ id: user.id, role: user.role }));
        window.location.href = 'dashboard.html';
        return true;
    },

    register: (name, email, role, password, avatar) => {
        if (DB.getUserByEmail(email)) { alert('Email already exists!'); return false; }
        const newUser = DB.createUser({ name, email, role, password, avatar: avatar || '' });
        localStorage.setItem(Auth.SESSION_KEY, JSON.stringify({ id: newUser.id, role: newUser.role }));
        window.location.href = 'dashboard.html';
        return true;
    },

    logout: () => {
        localStorage.removeItem(Auth.SESSION_KEY);
        window.location.href = 'login.html';
    }
};

// Auth Page Logic (login.html)
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        Auth.redirectIfAuth();

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            Auth.login(
                document.getElementById('email').value,
                document.getElementById('password').value
            );
        });

        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const avatarArea = document.getElementById('avatarUploadArea');
            const avatarBase64 = avatarArea ? (avatarArea.dataset.base64 || '') : '';
            Auth.register(
                document.getElementById('regName').value,
                document.getElementById('regEmail').value,
                document.getElementById('regRole').value,
                document.getElementById('regPassword').value,
                avatarBase64
            );
        });
    }

    // Dashboard Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', Auth.logout);
});

// MediBook demo login and logout

document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname.split('/').pop() || 'login.html';
    const protectedPages = [
        'home.html',
        'find-doctors.html',
        'my-appointments.html',
        'profile.html'
    ];

    const savedEmail = localStorage.getItem('medibookUserEmail');

    // Keep users out of dashboard pages until they log in.
    if (protectedPages.includes(currentPage) && !savedEmail) {
        window.location.replace('login.html');
        return;
    }

    // Send an already logged-in user to the dashboard.
    if (currentPage === 'login.html' && savedEmail) {
        window.location.replace('home.html');
        return;
    }

    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const emailInput = document.getElementById('login-email');
            const passwordInput = document.getElementById('login-password');
            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!emailInput.checkValidity()) {
                emailInput.reportValidity();
                return;
            }

            if (!password.trim()) {
                passwordInput.setCustomValidity('Please enter your password.');
                passwordInput.reportValidity();
                passwordInput.setCustomValidity('');
                return;
            }

            localStorage.setItem('medibookUserEmail', email);
            window.location.href = 'home.html';
        });
    }

    // Show the signed-in email/name on application pages.
    if (savedEmail && protectedPages.includes(currentPage)) {
        const displayName = savedEmail.split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, letter => letter.toUpperCase());
        const initials = displayName.split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join('') || 'U';

        document.querySelectorAll('.nav-user').forEach((userLink) => {
            const name = userLink.querySelector('span:last-child');
            const avatar = userLink.querySelector('.user-avatar');
            if (name) name.textContent = displayName;
            if (avatar) avatar.textContent = initials;
        });

        const welcomeHeading = document.getElementById('welcome-heading');
        if (welcomeHeading) {
            welcomeHeading.textContent = `Welcome, ${displayName}`;
        }
    }

    // Log out is available only from the existing button on the profile page.
    if (currentPage === 'profile.html') {
        document.querySelectorAll('[data-action="logout"]').forEach((button) => {
            button.addEventListener('click', () => {
                localStorage.removeItem('medibookUserEmail');
                window.location.href = 'login.html';
            });
        });
    }

    // Switch between login, signup, and forgot-password forms.
    document.querySelectorAll('[data-action^="show-"]').forEach((button) => {
        button.addEventListener('click', () => {
            const view = button.dataset.action.replace('show-', '');
            document.querySelectorAll('[data-view]').forEach((panel) => {
                panel.hidden = panel.dataset.view !== view;
            });
        });
    });
});

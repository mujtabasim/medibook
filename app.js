// MediBook demo login and page interactions

document.addEventListener('DOMContentLoaded', () => {
    const doctors = [
        { id: 'sarah-mitchell', name: 'Dr. Sarah Mitchell', specialty: 'Cardiology', experience: 14, fee: 120, availability: 'today' },
        { id: 'omar-rahman', name: 'Dr. Omar Rahman', specialty: 'Neurology', experience: 12, fee: 140, availability: 'week' },
        { id: 'priya-nair', name: 'Dr. Priya Nair', specialty: 'Dermatology', experience: 9, fee: 95, availability: 'today' },
        { id: 'daniel-lee', name: 'Dr. Daniel Lee', specialty: 'Orthopedics', experience: 16, fee: 130, availability: 'week' },
        { id: 'amina-yusuf', name: 'Dr. Amina Yusuf', specialty: 'Pediatrics', experience: 11, fee: 85, availability: 'today' },
        { id: 'james-okafor', name: 'Dr. James Okafor', specialty: 'Dentistry', experience: 8, fee: 75, availability: 'week' }
    ];
    let selectedDoctor = doctors[0];
    const currentPage = window.location.pathname.split('/').pop() || 'login.html';
    const isSinglePageApp = document.getElementById('app-section') !== null;
    const protectedPages = [
        'home.html',
        'find-doctors.html',
        'my-appointments.html',
        'profile.html'
    ];

    function displayNameFromEmail(email) {
        return email.split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, letter => letter.toUpperCase());
    }

    function nameForEmail(email) {
        return localStorage.getItem(`medibookUserName:${email.toLowerCase()}`)
            || displayNameFromEmail(email);
    }

    function saveUser(email, name) {
        const normalizedEmail = email.trim().toLowerCase();
        const displayName = name.trim() || displayNameFromEmail(normalizedEmail);
        localStorage.setItem('medibookUserEmail', normalizedEmail);
        localStorage.setItem('medibookUserName', displayName);
        localStorage.setItem(`medibookUserName:${normalizedEmail}`, displayName);
        return displayName;
    }

    function clearUser() {
        localStorage.removeItem('medibookUserEmail');
        localStorage.removeItem('medibookUserName');
    }

    function initialsForName(name) {
        return name.split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join('')
            .toUpperCase() || 'U';
    }

    function showFieldError(input, message) {
        const group = input.closest('.form-group');
        if (!group) return;

        input.setAttribute('aria-invalid', 'true');
        let error = group.querySelector('.field-error');
        if (!error) {
            error = document.createElement('p');
            error.className = 'field-error';
            error.setAttribute('role', 'alert');

            const icon = document.createElement('span');
            icon.className = 'field-error-icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = '!';

            const text = document.createElement('span');
            text.className = 'field-error-text';
            error.append(icon, text);
            input.insertAdjacentElement('afterend', error);
        }

        error.querySelector('.field-error-text').textContent = message;
    }

    function clearFieldError(input) {
        input.removeAttribute('aria-invalid');
        const group = input.closest('.form-group');
        const error = group && group.querySelector('.field-error');
        if (error) error.remove();
    }

    function emailIsValid(input) {
        const email = input.value.trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function phoneIsValid(input) {
        const digits = input.value.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
    }

    function fieldIsValid(input) {
        if (input.type === 'email') return emailIsValid(input);
        if (input.id === 'patient-phone') return phoneIsValid(input);
        if (input.id === 'signup-confirm-password') {
            const password = document.getElementById('signup-password');
            return input.value.trim() && password && input.value === password.value;
        }
        return Boolean(input.value.trim());
    }

    function validateEmail(input) {
        if (!emailIsValid(input)) {
            showFieldError(input, 'Enter a valid email address');
            return false;
        }
        clearFieldError(input);
        return true;
    }

    function prepareForm(form) {
        if (form) form.noValidate = true;
    }

    function updateSignedInUser(email) {
        const displayName = nameForEmail(email);
        const initials = initialsForName(displayName);

        document.querySelectorAll('.nav-user').forEach((userLink) => {
            const name = userLink.querySelector('span:last-child');
            const avatar = userLink.querySelector('.user-avatar');
            if (name) name.textContent = displayName;
            if (avatar) avatar.textContent = initials;
        });

        const welcomeHeading = document.getElementById('welcome-heading');
        if (welcomeHeading) welcomeHeading.textContent = `Welcome, ${displayName}`;

        const profileName = document.getElementById('profile-user-name');
        const profileEmail = document.getElementById('profile-user-email');
        const profileAvatar = document.getElementById('profile-user-avatar');
        if (profileName) profileName.textContent = displayName;
        if (profileEmail) profileEmail.textContent = email;
        if (profileAvatar) profileAvatar.textContent = initials;

        return displayName;
    }

    function activatePage(pageName) {
        const pageViews = document.querySelectorAll('[data-page-view]');
        if (!pageViews.length) return;

        const target = Array.from(pageViews).find(view => view.dataset.pageView === pageName);
        if (!target) return;

        pageViews.forEach((view) => {
            view.hidden = view !== target;
        });
        document.querySelectorAll('.nav-link[data-page]').forEach((link) => {
            link.classList.toggle('active', link.dataset.page === pageName);
        });
    }

    function renderDoctorProfile(doctor) {
        selectedDoctor = doctor;
        const avatar = document.getElementById('profile-doctor-avatar');
        const name = document.getElementById('profile-doctor-name');
        const specialty = document.getElementById('profile-doctor-specialty');
        const experience = document.getElementById('profile-doctor-experience');
        const details = document.getElementById('doctor-details');
        const fee = document.getElementById('doctor-consultation-fee');

        if (avatar) avatar.textContent = initialsForName(doctor.name.replace(/^Dr\.\s*/, ''));
        if (name) name.textContent = doctor.name;
        if (specialty) specialty.textContent = doctor.specialty;
        if (experience) experience.textContent = `${doctor.experience} years experience`;
        if (details) details.textContent = `${doctor.experience} years of experience`;
        if (fee) fee.textContent = `$${doctor.fee} per visit`;
    }

    function createDoctorCard(doctor) {
        const card = document.createElement('article');
        card.className = 'doctor-card';

        const photo = document.createElement('div');
        photo.className = 'doctor-photo';
        photo.setAttribute('aria-hidden', 'true');
        photo.textContent = initialsForName(doctor.name.replace(/^Dr\.\s*/, ''));

        const info = document.createElement('div');
        info.className = 'doctor-info';

        const name = document.createElement('h3');
        name.textContent = doctor.name;
        const specialty = document.createElement('p');
        specialty.textContent = doctor.specialty;

        const meta = document.createElement('div');
        meta.className = 'doctor-meta';
        meta.textContent = `${doctor.experience} years experience`;

        const fee = document.createElement('p');
        fee.className = 'doctor-fee';
        fee.textContent = 'Consultation fee ';
        const feeAmount = document.createElement('strong');
        feeAmount.textContent = `$${doctor.fee}`;
        fee.appendChild(feeAmount);

        const viewButton = document.createElement('button');
        viewButton.type = 'button';
        viewButton.className = 'btn btn-primary doctor-view-button';
        viewButton.dataset.doctorId = doctor.id;
        viewButton.textContent = 'View Profile';

        info.append(name, specialty, meta, fee, viewButton);
        card.append(photo, info);
        return card;
    }

    function renderDoctors() {
        const results = document.getElementById('doctor-results');
        if (!results) return;

        const search = (document.getElementById('doctor-search')?.value || '').trim().toLowerCase();
        const specialty = document.getElementById('specialty-filter')?.value || 'all';
        const availability = document.getElementById('availability-filter')?.value || 'any';
        const sort = document.getElementById('sort-filter')?.value || 'recommended';

        let matches = doctors.filter((doctor) => {
            const matchesSearch = !search
                || doctor.name.toLowerCase().includes(search)
                || doctor.specialty.toLowerCase().includes(search);
            const matchesSpecialty = specialty === 'all' || doctor.specialty === specialty;
            const matchesAvailability = availability === 'any'
                || availability === 'week'
                || doctor.availability === 'today';
            return matchesSearch && matchesSpecialty && matchesAvailability;
        });

        if (sort === 'experience') {
            matches = matches.slice().sort((a, b) => b.experience - a.experience);
        } else if (sort === 'fee-low') {
            matches = matches.slice().sort((a, b) => a.fee - b.fee);
        }

        results.replaceChildren();
        if (matches.length) {
            matches.forEach(doctor => results.appendChild(createDoctorCard(doctor)));
        } else {
            const emptyState = document.createElement('p');
            emptyState.className = 'empty-state';
            emptyState.textContent = 'No doctors found. Try adjusting your search or filters.';
            results.appendChild(emptyState);
        }

        const count = document.getElementById('doctor-results-count');
        if (count) count.textContent = `${matches.length} ${matches.length === 1 ? 'doctor' : 'doctors'} found`;
    }

    const savedEmail = localStorage.getItem('medibookUserEmail');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    [loginForm, signupForm].forEach(prepareForm);

    if (protectedPages.includes(currentPage) && !savedEmail) {
        window.location.replace('login.html');
        return;
    }

    if (currentPage === 'login.html' && savedEmail) {
        window.location.replace('home.html');
        return;
    }

    if (savedEmail && protectedPages.includes(currentPage)) {
        updateSignedInUser(savedEmail);
    }

    if (isSinglePageApp) {
        const authSection = document.getElementById('auth-section');
        const appSection = document.getElementById('app-section');
        if (savedEmail) {
            authSection.hidden = true;
            appSection.hidden = false;
            updateSignedInUser(savedEmail);
            const doctorId = new URLSearchParams(window.location.search).get('doctor');
            const requestedDoctor = doctors.find(doctor => doctor.id === doctorId);
            if (requestedDoctor) {
                renderDoctorProfile(requestedDoctor);
                activatePage('doctor-profile');
            } else {
                activatePage('home');
            }
        } else {
            authSection.hidden = false;
            appSection.hidden = true;
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const emailInput = document.getElementById('login-email');
            const passwordInput = document.getElementById('login-password');
            let valid = validateEmail(emailInput);

            if (!passwordInput.value.trim()) {
                showFieldError(passwordInput, 'Password is required');
                valid = false;
            } else {
                clearFieldError(passwordInput);
            }
            if (!valid) return;

            saveUser(emailInput.value, nameForEmail(emailInput.value.trim()));
            if (isSinglePageApp) {
                document.getElementById('auth-section').hidden = true;
                document.getElementById('app-section').hidden = false;
                updateSignedInUser(localStorage.getItem('medibookUserEmail'));
                activatePage('home');
            } else {
                window.location.href = 'home.html';
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const nameInput = document.getElementById('signup-name');
            const emailInput = document.getElementById('signup-email');
            const passwordInput = document.getElementById('signup-password');
            const confirmInput = document.getElementById('signup-confirm-password');
            let valid = true;

            if (!nameInput.value.trim()) {
                showFieldError(nameInput, 'Full name is required');
                valid = false;
            } else {
                clearFieldError(nameInput);
            }
            if (!validateEmail(emailInput)) valid = false;
            if (!passwordInput.value.trim()) {
                showFieldError(passwordInput, 'Password is required');
                valid = false;
            } else {
                clearFieldError(passwordInput);
            }
            if (!confirmInput.value.trim()) {
                showFieldError(confirmInput, 'Please confirm your password');
                valid = false;
            } else if (confirmInput.value !== passwordInput.value) {
                showFieldError(confirmInput, 'Passwords do not match');
                valid = false;
            } else {
                clearFieldError(confirmInput);
            }
            if (!valid) return;

            saveUser(emailInput.value, nameInput.value);
            if (isSinglePageApp) {
                document.getElementById('auth-section').hidden = true;
                document.getElementById('app-section').hidden = false;
                updateSignedInUser(localStorage.getItem('medibookUserEmail'));
                activatePage('home');
            } else {
                window.location.href = 'home.html';
            }
        });
    }

    document.querySelectorAll('[data-action^="show-"]').forEach((button) => {
        button.addEventListener('click', () => {
            const view = button.dataset.action.replace('show-', '');
            document.querySelectorAll('[data-view]').forEach((panel) => {
                panel.querySelectorAll('[aria-invalid="true"]').forEach(clearFieldError);
                panel.hidden = panel.dataset.view !== view;
            });
        });
    });

    document.querySelectorAll('[data-page]').forEach((control) => {
        control.addEventListener('click', (event) => {
            if (!isSinglePageApp) return;
            event.preventDefault();
            activatePage(control.dataset.page);
        });
    });

    document.querySelectorAll('[data-action="logout"]').forEach((button) => {
        button.addEventListener('click', () => {
            clearUser();
            if (isSinglePageApp) {
                document.getElementById('app-section').hidden = true;
                document.getElementById('auth-section').hidden = false;
                document.querySelectorAll('[data-view]').forEach((panel) => {
                    panel.hidden = panel.dataset.view !== 'login';
                });
            } else {
                window.location.href = 'login.html';
            }
        });
    });

    document.querySelectorAll('#doctor-search, #specialty-filter, #availability-filter, #sort-filter')
        .forEach((filter) => {
            filter.addEventListener(filter.tagName === 'INPUT' ? 'input' : 'change', renderDoctors);
        });
    renderDoctors();

    document.querySelectorAll('[data-action="clear-filters"]').forEach((button) => {
        button.addEventListener('click', () => {
            const search = document.getElementById('doctor-search');
            const specialty = document.getElementById('specialty-filter');
            const availability = document.getElementById('availability-filter');
            const sort = document.getElementById('sort-filter');
            if (search) search.value = '';
            if (specialty) specialty.value = 'all';
            if (availability) availability.value = 'any';
            if (sort) sort.value = 'recommended';
            renderDoctors();
        });
    });

    document.addEventListener('click', (event) => {
        const action = event.target.closest('[data-action]');
        if (action) {
            if (action.dataset.action === 'start-booking') {
                const summary = document.getElementById('booking-doctor-summary');
                if (summary) summary.textContent = `${selectedDoctor.name} · ${selectedDoctor.specialty}`;
                const summaryDetails = document.getElementById('booking-summary-details');
                if (summaryDetails) summaryDetails.textContent = `$${selectedDoctor.fee} per visit`;
                activatePage('booking');
            } else if (action.dataset.action === 'back-to-doctors') {
                activatePage('find-doctors');
            } else if (action.dataset.action === 'back-to-doctor') {
                activatePage('doctor-profile');
            }
        }

        const button = event.target.closest('[data-doctor-id]');
        if (!button) return;

        const doctor = doctors.find(item => item.id === button.dataset.doctorId);
        if (!doctor) return;
        if (isSinglePageApp) {
            renderDoctorProfile(doctor);
            activatePage('doctor-profile');
        } else {
            window.location.href = `index.html?doctor=${encodeURIComponent(doctor.id)}`;
        }
    });

    const homeSearchForm = document.getElementById('home-search-form');
    if (homeSearchForm) {
        homeSearchForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const homeSearch = document.getElementById('home-search-input');
            const doctorSearch = document.getElementById('doctor-search');
            if (homeSearch && doctorSearch) doctorSearch.value = homeSearch.value;
            activatePage('find-doctors');
            renderDoctors();
        });
    }

    const bookingButton = document.querySelector('[data-action="confirm-booking"]');
    if (bookingButton) {
        bookingButton.addEventListener('click', () => {
            const nameInput = document.getElementById('patient-name');
            const emailInput = document.getElementById('patient-email');
            const phoneInput = document.getElementById('patient-phone');
            if (!nameInput || !emailInput || !phoneInput) return;

            let valid = true;
            if (!nameInput.value.trim()) {
                showFieldError(nameInput, 'Full name is required');
                valid = false;
            } else {
                clearFieldError(nameInput);
            }
            if (!validateEmail(emailInput)) valid = false;
            if (!phoneIsValid(phoneInput)) {
                showFieldError(phoneInput, 'Enter a valid phone number');
                valid = false;
            } else {
                clearFieldError(phoneInput);
            }
            if (!valid) {
                const firstInvalid = document.querySelector('[aria-invalid="true"]');
                if (firstInvalid) firstInvalid.focus();
            }
        });
    }

    document.querySelectorAll('.form-group input').forEach((input) => {
        input.addEventListener('input', () => {
            if (input.hasAttribute('aria-invalid') && fieldIsValid(input)) {
                clearFieldError(input);
            }
        });
    });
});

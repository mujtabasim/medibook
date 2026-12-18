// MediBook demo login and page interactions

document.addEventListener('DOMContentLoaded', () => {
    const doctors = [
        {
            id: 'sarah-mitchell',
            name: 'Dr. Sarah Mitchell',
            specialty: 'Cardiology',
            experience: 14,
            fee: 120,
            clinic: 'Lakeview Heart & Vascular Center',
            image: 'images/Dr. Sarah Mitchell.png',
            availability: 'today',
            profile: {
                credentials: 'MD, FACC',
                biography: 'Dr. Mitchell is a board-certified cardiologist focused on preventive cardiology, heart failure management and women’s heart health. She takes a collaborative approach, helping patients understand their results and build realistic long-term plans.',
                qualifications: [
                    'MD, Johns Hopkins University School of Medicine',
                    'Fellow, American College of Cardiology'
                ],
                address: '214 Maple Avenue, Suite 400, Boston, MA 02116',
                availableDays: ['Mon', 'Wed', 'Fri']
            }
        },
        { id: 'omar-rahman', name: 'Dr. Omar Rahman', specialty: 'Neurology', experience: 12, fee: 140, clinic: 'NeuroCare Medical Center', image: 'images/Dr. Omar Rahman.png', availability: 'week' },
        {
            id: 'priya-nair',
            name: 'Dr. Priya Nair',
            specialty: 'Dermatology',
            experience: 9,
            fee: 95,
            clinic: 'ClearSkin Dermatology Studio',
            image: 'images/Dr. Priya Nair.png',
            availability: 'today',
            profile: { credentials: 'MD, FAAD' }
        },
        { id: 'daniel-lee', name: 'Dr. Daniel Lee', specialty: 'Orthopedics', experience: 16, fee: 130, clinic: 'Summit Orthopedic Clinic', image: 'images/Dr. Daniel Lee.png', availability: 'week' },
        { id: 'amina-yusuf', name: 'Dr. Amina Yusuf', specialty: 'Pediatrics', experience: 11, fee: 85, clinic: 'Little Steps Pediatric Care', image: 'images/Dr. Amina Yusuf.png', availability: 'today' },
        { id: 'james-okafor', name: 'Dr. James Okafor', specialty: 'Dentistry', experience: 8, fee: 75, clinic: 'BrightSmile Dental Clinic', image: 'images/Dr. James Okafor.png', availability: 'week' }
    ];
    let selectedDoctor = doctors[0];
    let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    let selectedBookingDate = '';
    let selectedBookingTime = '';
    const appointmentTimes = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM'];
    const demoPhoneNumber = '(555) 123-4567';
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

    function appointmentsForUser(email) {
        if (!email) return [];
        const savedAppointments = localStorage.getItem(`medibookAppointments:${email.toLowerCase()}`);
        return savedAppointments ? JSON.parse(savedAppointments) : [];
    }

    function dateFromISO(date) {
        return new Date(`${date}T00:00:00`);
    }

    function appointmentDateTime(appointment) {
        const date = dateFromISO(appointment.date);
        const [clock, period] = appointment.time.split(' ');
        const [rawHour, minute] = clock.split(':').map(Number);
        const hour = rawHour % 12 + (period === 'PM' ? 12 : 0);
        date.setHours(hour, minute, 0, 0);
        return date;
    }

    function appointmentIsUpcoming(appointment) {
        return appointmentDateTime(appointment) >= new Date();
    }

    function compareAppointments(a, b) {
        return appointmentDateTime(a) - appointmentDateTime(b);
    }

    function appointmentTimeIsAvailable(date, time) {
        const availableDays = selectedDoctor.profile?.availableDays;
        if (availableDays) {
            const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dateFromISO(date).getDay()];
            if (!availableDays.includes(weekday)) return false;
        }
        return appointmentDateTime({ date, time }) > new Date();
    }

    function formatAppointmentDate(date, options) {
        return dateFromISO(date).toLocaleDateString(undefined, options || {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function addProfileDetail(container, label, value) {
        const detail = document.createElement('div');
        detail.className = 'profile-detail';
        const detailLabel = document.createElement('span');
        detailLabel.className = 'profile-detail-label';
        detailLabel.textContent = label;
        const detailValue = document.createElement('p');
        detailValue.className = 'profile-detail-value';
        detailValue.textContent = value;
        detail.append(detailLabel, detailValue);
        container.appendChild(detail);
    }

    function renderProfileDetails(email) {
        const details = document.getElementById('profile-detail-list');
        if (!details) return;

        const name = nameForEmail(email);
        const appointments = appointmentsForUser(email)
            .filter(appointmentIsUpcoming)
            .sort(compareAppointments);
        const upcomingSummary = appointments.length
            ? appointments.map(appointment => `${appointment.doctorName} · ${formatAppointmentDate(appointment.date)} at ${appointment.time}`).join('\n')
            : 'No upcoming appointments';
        details.replaceChildren();
        addProfileDetail(details, 'Full name', name);
        addProfileDetail(details, 'Email address', email);
        addProfileDetail(details, 'Phone number', demoPhoneNumber);
        addProfileDetail(details, 'Upcoming appointments', upcomingSummary);
    }

    function createAppointmentCard(appointment) {
        const card = document.createElement('article');
        card.className = 'appointment-card';

        const main = document.createElement('div');
        main.className = 'appointment-main';
        const date = dateFromISO(appointment.date);
        const dateBadge = document.createElement('div');
        dateBadge.className = 'appointment-date';
        const day = document.createElement('strong');
        day.textContent = date.toLocaleDateString(undefined, { day: 'numeric' });
        const month = document.createElement('span');
        month.textContent = date.toLocaleDateString(undefined, { month: 'short' });
        dateBadge.append(day, month);
        main.appendChild(dateBadge);

        const info = document.createElement('div');
        info.className = 'appointment-info';
        const doctorName = document.createElement('h3');
        doctorName.textContent = appointment.doctorName;
        const appointmentMeta = document.createElement('p');
        appointmentMeta.textContent = `${appointment.specialty} · ${formatAppointmentDate(appointment.date)} · ${appointment.time}`;
        info.append(doctorName, appointmentMeta);
        if (appointment.clinic) {
            const clinic = document.createElement('p');
            clinic.textContent = appointment.clinic;
            info.appendChild(clinic);
        }
        main.appendChild(info);
        card.appendChild(main);

        const actions = document.createElement('div');
        actions.className = 'appointment-actions';
        const status = document.createElement('span');
        status.className = 'status-badge';
        status.textContent = appointment.status || 'Confirmed';
        actions.appendChild(status);
        card.appendChild(actions);
        return card;
    }

    function renderAppointments(email) {
        const upcomingList = document.getElementById('upcoming-appointments');
        const historyList = document.getElementById('appointment-history');
        if (!upcomingList && !historyList) return;

        const appointments = appointmentsForUser(email)
            .sort(compareAppointments);
        const upcoming = appointments.filter(appointmentIsUpcoming);
        const history = appointments.filter(appointment => !appointmentIsUpcoming(appointment));

        if (upcomingList) {
            upcomingList.replaceChildren();
            if (upcoming.length) {
                upcoming.forEach(appointment => upcomingList.appendChild(createAppointmentCard(appointment)));
            } else {
                const empty = document.createElement('p');
                empty.className = 'empty-state';
                empty.textContent = 'You have no upcoming appointments.';
                upcomingList.appendChild(empty);
            }
        }
        if (historyList) {
            historyList.replaceChildren();
            if (history.length) {
                history.forEach(appointment => historyList.appendChild(createAppointmentCard(appointment)));
            } else {
                const empty = document.createElement('p');
                empty.className = 'empty-state';
                empty.textContent = 'Your appointment history will appear here.';
                historyList.appendChild(empty);
            }
        }

        const count = document.getElementById('upcoming-appointment-count');
        if (count) count.textContent = `${upcoming.length} ${upcoming.length === 1 ? 'visit' : 'visits'}`;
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
        if (welcomeHeading) welcomeHeading.textContent = `Welcome back, ${displayName}`;

        const profileName = document.getElementById('profile-user-name');
        const profileEmail = document.getElementById('profile-user-email');
        const profileAvatar = document.getElementById('profile-user-avatar');
        if (profileName) profileName.textContent = displayName;
        if (profileEmail) profileEmail.textContent = email;
        if (profileAvatar) profileAvatar.textContent = initials;

        renderProfileDetails(email);
        renderAppointments(email);
        renderHomeDashboard(email);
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
        const credentials = document.getElementById('profile-doctor-credentials');
        const experience = document.getElementById('profile-doctor-experience');
        const clinic = document.getElementById('profile-doctor-clinic');
        const details = document.getElementById('doctor-details');
        const fee = document.getElementById('doctor-consultation-fee');
        const aboutHeading = document.getElementById('doctor-about-heading');
        const biography = document.getElementById('doctor-biography');
        const qualifications = document.getElementById('doctor-qualifications');
        const locationName = document.getElementById('doctor-location-name');
        const locationAddress = document.getElementById('doctor-location-address');
        const availableDays = document.getElementById('doctor-available-days');
        const dayNames = doctor.profile?.availableDays || [];

        if (avatar) {
            avatar.src = doctor.image;
            avatar.alt = `${doctor.name} portrait`;
        }
        if (name) name.textContent = doctor.name;
        if (specialty) specialty.textContent = doctor.specialty;
        setDoctorFact(credentials, `Qualifications: ${doctor.profile?.credentials || 'Details available from the clinic'}`, '✧');
        setDoctorFact(experience, `${doctor.experience} years of experience`, '▣');
        setDoctorFact(clinic, doctor.clinic, '⌖');
        if (details) details.textContent = `${doctor.experience} years of experience`;
        if (aboutHeading) aboutHeading.textContent = `About ${doctor.name}`;
        if (biography) {
            biography.textContent = doctor.profile?.biography
                || `${doctor.name} provides ${doctor.specialty.toLowerCase()} care at ${doctor.clinic}. Contact the clinic for more information about the practice.`;
        }
        if (qualifications) {
            qualifications.replaceChildren();
            const items = doctor.profile?.qualifications || ['Please contact the clinic for qualification details.'];
            items.forEach((qualification) => {
                const item = document.createElement('li');
                item.textContent = qualification;
                qualifications.appendChild(item);
            });
        }
        if (locationName) locationName.textContent = doctor.clinic;
        if (locationAddress) {
            locationAddress.textContent = doctor.profile?.address || 'Please contact the clinic for location details.';
        }
        if (availableDays) {
            availableDays.replaceChildren();
            if (dayNames.length) {
                dayNames.forEach((day) => {
                    const chip = document.createElement('span');
                    chip.className = 'available-day-chip';
                    chip.textContent = day;
                    availableDays.appendChild(chip);
                });
            } else {
                const note = document.createElement('span');
                note.className = 'available-days-note';
                note.textContent = doctor.availability === 'today' ? 'Available today' : 'Available this week';
                availableDays.appendChild(note);
            }
        }
        if (fee) {
            const amount = document.createElement('strong');
            amount.textContent = `$${doctor.fee}`;
            const unit = document.createElement('span');
            unit.textContent = 'per visit';
            fee.replaceChildren(amount, unit);
        }
        const availableLabel = document.getElementById('doctor-available-label');
        if (availableLabel) {
            availableLabel.textContent = dayNames.length ? `Available ${dayNames.join(', ')}` : 'Available by appointment';
        }
        const nextAvailable = document.getElementById('doctor-next-available');
        if (nextAvailable) {
            nextAvailable.textContent = getNextAvailableDate(dayNames);
        }
        renderBookingDoctor(doctor);
    }

    function setDoctorFact(element, text, icon) {
        if (!element) return;
        const symbol = document.createElement('span');
        symbol.className = 'doctor-fact-icon';
        symbol.setAttribute('aria-hidden', 'true');
        symbol.textContent = icon;
        const value = document.createElement('span');
        value.textContent = text;
        element.replaceChildren(symbol, value);
    }

    function getNextAvailableDate(days) {
        if (!days.length) return 'Contact the clinic';
        const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        for (let offset = 0; offset < 14; offset += 1) {
            const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
            const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            if (days.includes(weekdayNames[date.getDay()])
                && appointmentTimes.some(time => appointmentTimeIsAvailable(dateString, time))) {
                return date.toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                });
            }
        }
        return 'Contact the clinic';
    }

    function renderBookingDoctor(doctor) {
        const bookingSubtitle = document.getElementById('booking-subtitle');
        const bookingAvatar = document.getElementById('booking-doctor-avatar');
        const bookingName = document.getElementById('booking-doctor-name');
        const bookingSpecialty = document.getElementById('booking-doctor-specialty');
        const bookingClinic = document.getElementById('booking-doctor-clinic');
        const bookingExperience = document.getElementById('booking-doctor-experience');
        const bookingFee = document.getElementById('booking-doctor-fee');
        const selectedFee = document.getElementById('booking-selected-fee');
        if (bookingSubtitle) bookingSubtitle.textContent = `Choose a date and time with ${doctor.name}.`;
        if (bookingAvatar) {
            bookingAvatar.src = doctor.image;
            bookingAvatar.alt = `${doctor.name} portrait`;
        }
        if (bookingName) bookingName.textContent = doctor.name;
        if (bookingSpecialty) bookingSpecialty.textContent = doctor.specialty;
        if (bookingClinic) bookingClinic.textContent = doctor.clinic;
        if (bookingExperience) bookingExperience.textContent = `${doctor.experience} years of experience`;
        if (bookingFee) bookingFee.textContent = `Consultation fee: $${doctor.fee}`;
        if (selectedFee) selectedFee.textContent = `$${doctor.fee}`;
    }

    function renderBookingSummary() {
        const date = document.getElementById('booking-selected-date');
        const time = document.getElementById('booking-selected-time');
        if (date) date.textContent = selectedBookingDate ? formatAppointmentDate(selectedBookingDate) : 'Not selected';
        if (time) time.textContent = selectedBookingTime || 'Not selected';
    }

    function renderTimeSlots() {
        const slots = document.getElementById('appointment-time-slots');
        if (!slots) return;
        slots.replaceChildren();
        if (!selectedBookingDate) {
            const prompt = document.createElement('p');
            prompt.className = 'time-slots-empty';
            prompt.textContent = 'Select a date to see available times.';
            slots.appendChild(prompt);
            return;
        }
        const availableTimes = appointmentTimes.filter(time => appointmentTimeIsAvailable(selectedBookingDate, time));
        if (!availableTimes.length) {
            const empty = document.createElement('p');
            empty.className = 'time-slots-empty';
            empty.textContent = 'No available times for this date. Please choose another date.';
            slots.appendChild(empty);
            return;
        }
        availableTimes.forEach((time) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'time-slot-button';
            button.dataset.time = time;
            button.setAttribute('aria-pressed', String(time === selectedBookingTime));
            button.classList.toggle('selected', time === selectedBookingTime);
            button.textContent = time;
            slots.appendChild(button);
        });
    }

    function renderCalendar() {
        const calendar = document.getElementById('appointment-calendar');
        if (!calendar) return;
        const year = calendarMonth.getFullYear();
        const month = calendarMonth.getMonth();
        const today = new Date();
        const monthLabel = document.getElementById('calendar-month-label');
        const previousButton = document.querySelector('[data-action="previous-month"]');
        if (monthLabel) {
            monthLabel.textContent = calendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
        }
        if (previousButton) {
            previousButton.disabled = year === today.getFullYear() && month <= today.getMonth();
        }

        calendar.replaceChildren();
        const firstWeekday = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        for (let blank = 0; blank < firstWeekday; blank += 1) {
            const spacer = document.createElement('span');
            spacer.className = 'calendar-day-spacer';
            calendar.appendChild(spacer);
        }
        for (let day = 1; day <= daysInMonth; day += 1) {
            const date = new Date(year, month, day);
            const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'calendar-day';
            button.dataset.date = dateString;
            button.textContent = String(day);
            const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            button.disabled = date < startOfToday
                || !appointmentTimes.some(time => appointmentTimeIsAvailable(dateString, time));
            button.classList.toggle('selected', dateString === selectedBookingDate);
            button.setAttribute('aria-pressed', String(dateString === selectedBookingDate));
            button.setAttribute('aria-label', date.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            }));
            calendar.appendChild(button);
        }
    }

    function createDoctorCard(doctor) {
        const card = document.createElement('article');
        card.className = 'doctor-card';

        const photo = document.createElement('img');
        photo.className = 'doctor-photo';
        photo.src = doctor.image;
        photo.alt = `${doctor.name} portrait`;
        photo.loading = 'lazy';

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

    function createHomeSpecialtyCard(specialty) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'specialty-card';
        card.dataset.specialty = specialty;

        const icon = document.createElement('span');
        icon.className = 'specialty-icon';
        icon.setAttribute('aria-hidden', 'true');
        const specialtyIcons = {
            Cardiology: '♡',
            Neurology: '◉',
            Dermatology: '◌',
            Orthopedics: '✣',
            Pediatrics: '☺',
            Dentistry: '⌁'
        };
        icon.textContent = specialtyIcons[specialty] || '＋';

        const name = document.createElement('span');
        name.textContent = specialty;
        const count = document.createElement('span');
        count.className = 'specialty-doctor-count';
        const doctorCount = doctors.filter(doctor => doctor.specialty === specialty).length;
        count.textContent = `${doctorCount} ${doctorCount === 1 ? 'doctor' : 'doctors'}`;
        card.append(icon, name, count);
        return card;
    }

    function createRecommendedDoctorCard(doctor) {
        const card = document.createElement('article');
        card.className = 'doctor-card home-doctor-card';

        const main = document.createElement('div');
        main.className = 'home-doctor-main';
        const photo = document.createElement('img');
        photo.className = 'home-doctor-photo';
        photo.src = doctor.image;
        photo.alt = `${doctor.name} portrait`;
        photo.loading = 'lazy';

        const info = document.createElement('div');
        info.className = 'home-doctor-info';
        const name = document.createElement('h3');
        name.textContent = doctor.name;
        const specialty = document.createElement('p');
        specialty.className = 'home-doctor-specialty';
        specialty.textContent = doctor.specialty;
        const experience = document.createElement('p');
        experience.className = 'home-doctor-experience';
        experience.textContent = `${doctor.experience} years experience`;
        info.append(name, specialty, experience);
        main.append(photo, info);

        const footer = document.createElement('div');
        footer.className = 'home-doctor-footer';
        const price = document.createElement('div');
        price.className = 'home-doctor-price';
        const priceLabel = document.createElement('span');
        priceLabel.textContent = 'Consultation fee';
        const amount = document.createElement('strong');
        amount.textContent = `$${doctor.fee}`;
        price.append(priceLabel, amount);

        const viewButton = document.createElement('button');
        viewButton.type = 'button';
        viewButton.className = 'btn btn-primary doctor-view-button';
        viewButton.dataset.doctorId = doctor.id;
        viewButton.textContent = 'View Profile';
        footer.append(price, viewButton);
        card.append(main, footer);
        return card;
    }

    function renderHomeDashboard(email) {
        const specialtyList = document.getElementById('home-specialty-list');
        if (specialtyList) {
            specialtyList.replaceChildren();
            [...new Set(doctors.map(doctor => doctor.specialty))]
                .forEach(specialty => specialtyList.appendChild(createHomeSpecialtyCard(specialty)));
        }

        const recommendedList = document.getElementById('recommended-doctors');
        if (recommendedList) {
            recommendedList.replaceChildren();
            const recommendedIds = ['sarah-mitchell', 'priya-nair', 'daniel-lee'];
            recommendedIds
                .map(id => doctors.find(doctor => doctor.id === id))
                .filter(Boolean)
                .forEach(doctor => recommendedList.appendChild(createRecommendedDoctorCard(doctor)));
        }

        const nextAppointment = document.getElementById('next-appointment-container');
        if (!nextAppointment) return;
        nextAppointment.replaceChildren();
        const appointment = appointmentsForUser(email)
            .filter(appointmentIsUpcoming)
            .sort(compareAppointments)[0];
        if (appointment) {
            const card = createAppointmentCard(appointment);
            card.classList.add('next-appointment-card');
            const actions = card.querySelector('.appointment-actions');
            const link = document.createElement('a');
            link.className = 'text-button next-appointment-link';
            link.href = 'my-appointments.html';
            link.textContent = 'View appointment';
            actions.appendChild(link);
            nextAppointment.appendChild(card);
            return;
        }

        const empty = document.createElement('div');
        empty.className = 'next-appointment-empty';
        const message = document.createElement('p');
        message.textContent = 'You don’t have an upcoming appointment yet.';
        const button = document.createElement('a');
        button.className = 'btn btn-primary';
        button.href = 'find-doctors.html';
        button.textContent = 'Find a doctor';
        empty.append(message, button);
        nextAppointment.appendChild(empty);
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
    renderCalendar();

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
            if (!isSinglePageApp) {
                const pageUrls = {
                    home: 'home.html',
                    'find-doctors': 'find-doctors.html',
                    appointments: 'my-appointments.html',
                    profile: 'profile.html'
                };
                const destination = pageUrls[control.dataset.page];
                if (destination) window.location.href = destination;
                return;
            }
            event.preventDefault();
            if (control.dataset.page === 'appointments') {
                renderAppointments(localStorage.getItem('medibookUserEmail'));
            } else if (control.dataset.page === 'profile') {
                renderProfileDetails(localStorage.getItem('medibookUserEmail'));
            }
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
    if (currentPage === 'find-doctors.html') {
        const searchParams = new URLSearchParams(window.location.search);
        const searchInput = document.getElementById('doctor-search');
        const specialtyFilter = document.getElementById('specialty-filter');
        if (searchInput && searchParams.has('search')) searchInput.value = searchParams.get('search');
        if (specialtyFilter && searchParams.has('specialty')) {
            const requestedSpecialty = searchParams.get('specialty');
            if (Array.from(specialtyFilter.options).some(option => option.value === requestedSpecialty)) {
                specialtyFilter.value = requestedSpecialty;
            }
        }
    }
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
        const specialtyControl = event.target.closest('[data-specialty]');
        if (specialtyControl) {
            const specialty = specialtyControl.dataset.specialty;
            if (isSinglePageApp) {
                const specialtyFilter = document.getElementById('specialty-filter');
                if (specialtyFilter) specialtyFilter.value = specialty;
                activatePage('find-doctors');
                renderDoctors();
            } else {
                window.location.href = `find-doctors.html?specialty=${encodeURIComponent(specialty)}`;
            }
            return;
        }

        const action = event.target.closest('[data-action]');
        if (action) {
            if (action.dataset.action === 'start-booking') {
                selectedBookingDate = '';
                selectedBookingTime = '';
                calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
                renderBookingDoctor(selectedDoctor);
                renderCalendar();
                renderTimeSlots();
                renderBookingSummary();
                activatePage('booking');
            } else if (action.dataset.action === 'back-to-doctors') {
                activatePage('find-doctors');
            } else if (action.dataset.action === 'back-to-doctor') {
                activatePage('doctor-profile');
            } else if (action.dataset.action === 'previous-month') {
                calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
                renderCalendar();
            } else if (action.dataset.action === 'next-month') {
                calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
                renderCalendar();
            }
        }

        const calendarDay = event.target.closest('[data-date]');
        if (calendarDay && !calendarDay.disabled) {
            selectedBookingDate = calendarDay.dataset.date;
            selectedBookingTime = '';
            renderCalendar();
            renderTimeSlots();
            renderBookingSummary();
            const bookingError = document.getElementById('booking-error');
            if (bookingError) bookingError.textContent = '';
        }

        const timeSlot = event.target.closest('[data-time]');
        if (timeSlot) {
            selectedBookingTime = timeSlot.dataset.time;
            renderTimeSlots();
            renderBookingSummary();
            const bookingError = document.getElementById('booking-error');
            if (bookingError) bookingError.textContent = '';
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
            if (isSinglePageApp) {
                if (homeSearch && doctorSearch) doctorSearch.value = homeSearch.value;
                activatePage('find-doctors');
                renderDoctors();
            } else if (homeSearch) {
                window.location.href = `find-doctors.html?search=${encodeURIComponent(homeSearch.value.trim())}`;
            }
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
                return;
            }

            const bookingError = document.getElementById('booking-error');
            if (!selectedBookingDate || !selectedBookingTime) {
                if (bookingError) bookingError.textContent = 'Please select an appointment date and time.';
                return;
            }
            if (!appointmentTimeIsAvailable(selectedBookingDate, selectedBookingTime)) {
                if (bookingError) bookingError.textContent = 'Please select a future appointment date and time.';
                return;
            }

            const email = localStorage.getItem('medibookUserEmail');
            if (!email) {
                if (bookingError) bookingError.textContent = 'Please sign in before booking an appointment.';
                return;
            }

            const appointment = {
                id: `${Date.now()}`,
                doctorId: selectedDoctor.id,
                doctorName: selectedDoctor.name,
                specialty: selectedDoctor.specialty,
                clinic: selectedDoctor.clinic,
                date: selectedBookingDate,
                time: selectedBookingTime,
                fee: selectedDoctor.fee,
                patientName: nameInput.value.trim(),
                patientEmail: emailInput.value.trim(),
                patientPhone: phoneInput.value.trim(),
                reason: (document.getElementById('appointment-reason')?.value || '').trim(),
                status: 'Confirmed'
            };
            const appointments = appointmentsForUser(email);
            appointments.push(appointment);
            localStorage.setItem(`medibookAppointments:${email.toLowerCase()}`, JSON.stringify(appointments));

            renderAppointments(email);
            renderProfileDetails(email);
            renderHomeDashboard(email);

            const confirmationDetails = document.getElementById('confirmation-details');
            if (confirmationDetails) {
                confirmationDetails.replaceChildren();
                [
                    ['Doctor', appointment.doctorName],
                    ['Date', formatAppointmentDate(appointment.date)],
                    ['Time', appointment.time],
                    ['Consultation fee', `$${appointment.fee}`]
                ].forEach(([label, value]) => {
                    const row = document.createElement('p');
                    const strong = document.createElement('strong');
                    strong.textContent = `${label}: `;
                    row.append(strong, document.createTextNode(value));
                    confirmationDetails.appendChild(row);
                });
            }
            if (bookingError) bookingError.textContent = '';
            activatePage('confirmation');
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

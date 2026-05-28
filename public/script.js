const routes = ['home', 'form', 'submissions'];
const navButtons = document.querySelectorAll('.nav-button');
const routeSections = document.querySelectorAll('.route');
const form = document.getElementById('user-form');
const submissionList = document.getElementById('submissionList');
const emptyState = document.getElementById('emptyState');

const previewName = document.getElementById('previewName');
const previewEmail = document.getElementById('previewEmail');
const previewAge = document.getElementById('previewAge');
const previewRole = document.getElementById('previewRole');

const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const ageInput = document.getElementById('age');
const roleInput = document.getElementById('role');
const termsInput = document.getElementById('terms');

const fullNameError = document.getElementById('fullNameError');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');
const ageError = document.getElementById('ageError');
const termsError = document.getElementById('termsError');

const strengthMeter = document.getElementById('strengthMeter');
const strengthBar = strengthMeter.querySelector('progress');
const strengthLabel = document.getElementById('strengthLabel');

let submissions = [];

function setRoute(route) {
  if (!routes.includes(route)) route = 'home';
  window.location.hash = route;
  routeSections.forEach((section) => {
    section.classList.toggle('active-route', section.id === route);
  });
  navButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.route === route);
  });
}

function getPasswordStrength(password) {
  let score = 0;
  const lengthScore = Math.min(password.length, 12) * 6;
  score += lengthScore;
  if (/[A-Z]/.test(password)) score += 12;
  if (/[a-z]/.test(password)) score += 12;
  if (/[0-9]/.test(password)) score += 12;
  if (/[^A-Za-z0-9]/.test(password)) score += 16;
  if (password.length >= 10) score += 10;
  return Math.min(score, 100);
}

function getStrengthLabel(score) {
  if (score < 40) return 'Too weak';
  if (score < 70) return 'Fair';
  if (score < 90) return 'Strong';
  return 'Excellent';
}

function updateStrengthMeter() {
  const score = getPasswordStrength(passwordInput.value.trim());
  strengthBar.value = score;
  strengthLabel.textContent = getStrengthLabel(score);
  strengthBar.style.setProperty('--strength-value', score);
}

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateForm() {
  let isValid = true;
  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  const ageValue = Number(ageInput.value);
  const termsAccepted = termsInput.checked;

  fullNameError.textContent = '';
  emailError.textContent = '';
  passwordError.textContent = '';
  confirmPasswordError.textContent = '';
  ageError.textContent = '';
  termsError.textContent = '';

  if (fullName.length < 3) {
    fullNameError.textContent = 'Please enter a name with at least 3 characters.';
    isValid = false;
  }

  if (!validateEmail(email)) {
    emailError.textContent = 'Enter a valid email address.';
    isValid = false;
  }

  const score = getPasswordStrength(password);
  if (score < 60) {
    passwordError.textContent = 'Password must be stronger: mix uppercase, lowercase, digits, and symbols.';
    isValid = false;
  }

  if (password !== confirmPassword) {
    confirmPasswordError.textContent = 'Passwords do not match.';
    isValid = false;
  }

  if (isNaN(ageValue) || ageValue < 13 || ageValue > 120) {
    ageError.textContent = 'Age must be between 13 and 120.';
    isValid = false;
  }

  if (!termsAccepted) {
    termsError.textContent = 'You must agree to the terms to continue.';
    isValid = false;
  }

  return isValid;
}

function updatePreview() {
  previewName.textContent = fullNameInput.value.trim() || 'Friend';
  previewEmail.textContent = emailInput.value.trim() || 'example@domain.com';
  previewAge.textContent = ageInput.value.trim() || '18';
  previewRole.textContent = roleInput.value;
}

function renderSubmissions() {
  submissionList.innerHTML = '';
  if (submissions.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';
  submissions.forEach((submission, index) => {
    const card = document.createElement('article');
    card.className = 'submission-card';
    card.innerHTML = `
      <h3>${submission.fullName}</h3>
      <p class="detail"><strong>Role:</strong> ${submission.role}</p>
      <p class="detail"><strong>Email:</strong> ${submission.email}</p>
      <p class="detail"><strong>Age:</strong> ${submission.age}</p>
      <p class="detail"><strong>Submitted:</strong> ${submission.time}</p>
    `;
    submissionList.appendChild(card);
  });
}

function showRouteFromHash() {
  const route = window.location.hash.replace('#', '') || 'home';
  setRoute(route);
}

navButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setRoute(button.dataset.route);
  });
});

window.addEventListener('hashchange', showRouteFromHash);
window.addEventListener('load', () => {
  showRouteFromHash();
  updatePreview();
  updateStrengthMeter();
});

fullNameInput.addEventListener('input', () => {
  updatePreview();
});
emailInput.addEventListener('input', () => {
  updatePreview();
});
ageInput.addEventListener('input', () => {
  updatePreview();
});
roleInput.addEventListener('change', () => {
  updatePreview();
});
passwordInput.addEventListener('input', () => {
  updateStrengthMeter();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateStrengthMeter();
  if (!validateForm()) {
    return;
  }
  const now = new Date();
  submissions.unshift({
    fullName: fullNameInput.value.trim(),
    email: emailInput.value.trim(),
    age: ageInput.value.trim(),
    role: roleInput.value,
    time: now.toLocaleString(),
  });
  renderSubmissions();
  setRoute('submissions');
  form.reset();
  updatePreview();
  strengthBar.value = 0;
  strengthLabel.textContent = 'Too weak';
});

form.addEventListener('reset', () => {
  setTimeout(() => {
    updatePreview();
    updateStrengthMeter();
    fullNameError.textContent = '';
    emailError.textContent = '';
    passwordError.textContent = '';
    confirmPasswordError.textContent = '';
    ageError.textContent = '';
    termsError.textContent = '';
  }, 0);
});

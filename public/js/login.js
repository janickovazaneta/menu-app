const passwordInput = document.querySelector('#password');
const toggleButton = document.querySelector('.toggle-password');
const eyeOpen = document.querySelector('.eye-open');
const eyeClosed = document.querySelector('.eye-closed');

toggleButton.addEventListener('click', () => {
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleButton.setAttribute('aria-label', 'Skrýt heslo');
    } else {
        passwordInput.type = 'password';
        toggleButton.setAttribute('aria-label', 'Zobrazit heslo');
    }

    eyeOpen.classList.toggle('hidden');
    eyeClosed.classList.toggle('hidden');
});
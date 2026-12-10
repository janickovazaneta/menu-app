const deleteForms = document.querySelectorAll('.delete-form');
const modal = document.querySelector('#delete-modal');
const deleteName = document.querySelector('#delete-name');
const cancelButton = document.querySelector('#delete-cancel');
const confirmButton = document.querySelector('#delete-confirm');

let formToSubmit = null;

deleteForms.forEach(form => {
    form.addEventListener('submit', (event) => {
        event.preventDefault();

        formToSubmit = form;
        deleteName.textContent = form.dataset.name;
        modal.showModal();
    });
});

cancelButton.addEventListener('click', () => {
    modal.close();
    formToSubmit = null;
});

confirmButton.addEventListener('click', () => {
    if (formToSubmit) {
        formToSubmit.submit();
    }
});

modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.close();
        formToSubmit = null;
    }
});
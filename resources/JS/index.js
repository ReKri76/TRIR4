document.addEventListener('DOMContentLoaded', () => {
    sessionStorage.setItem('isStart', 'false');
    const startButton = document.querySelector('#start');
    const timeInput = document.querySelector('#time');

    if (!startButton || !timeInput) return;

    startButton.addEventListener('click', () => {

        sessionStorage.setItem('start', timeInput.value);
        sessionStorage.setItem('isStart', 'true');
        window.location.replace('./form.html');
    });
});

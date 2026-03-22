document.addEventListener('DOMContentLoaded', () => {
    sessionStorage.setItem('isStart', 'false');
    const startButton = document.querySelector('#start');
    const timeInput = document.querySelector('#time');
    const randomQuestions = document.querySelector('#randomQuestions');
    const randomAnswers = document.querySelector('#randomAnswers');

    if (!startButton || !timeInput) return;

    startButton.addEventListener('click', () => {

        sessionStorage.setItem('randomQuestions', 'false');
        sessionStorage.setItem('randomAnswers', 'false');

        if (randomQuestions.checked ) {
            sessionStorage.setItem('randomQuestions', 'true');
        }

        if (randomAnswers.checked) {
            sessionStorage.setItem('randomAnswers', 'true');
        }

        sessionStorage.setItem('start', timeInput.value);
        sessionStorage.setItem('isStart', 'true');
        window.location.replace('./form.html');
    });
});

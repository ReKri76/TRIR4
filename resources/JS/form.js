/**
 * @param value {string} - время HH:MM:SS
 * @return {int} - seconds
 * */
function toSec(value){
    const parts = value.split(':').map(Number);
    if (parts.some(Number.isNaN))
        return 0;

    if (parts.length === 2)
        return parts[0] * 60 + parts[1];

    if (parts.length === 3)
        return parts[0] * 3600 + parts[1] * 60 + parts[2];

    return 0;
}

/**
 * @param seconds {int}
 * @return {string} - время HH:MM:SS
 * */
function toTime(seconds){
    const positiveSeconds = Math.max(seconds, 0);
    const hours = Math.floor(positiveSeconds / 3600);
    const minutes = Math.floor((positiveSeconds % 3600) / 60);
    const secs = positiveSeconds % 60;

    return [hours, minutes, secs]
        .map((value) => String(value).padStart(2, '0'))
        .join(':');
}

function saveAnswer(key, field) {
    const values = new FormData(field).getAll('choice');
    sessionStorage.setItem(key, JSON.stringify(values));
}

function restoreAnswer(key, field) {
    const savedValue = sessionStorage.getItem(key);
    if (!savedValue)
        return;

    let savedChoices;
    try {
        savedChoices = JSON.parse(savedValue);
    } catch {
        savedChoices = [savedValue];
    }

    const selectedChoices = Array.isArray(savedChoices) ? savedChoices : [savedChoices];

    field.querySelectorAll('[name="choice"]').forEach((input) => {
        if (input instanceof HTMLInputElement && (input.type === 'checkbox' || input.type === 'radio')) {
            input.checked = selectedChoices.includes(input.value);
            return;
        }

        if (input instanceof HTMLSelectElement || input instanceof HTMLInputElement)
            input.value = selectedChoices[0] ?? '';
    });
}


//Основой код
document.addEventListener('DOMContentLoaded', async () => {
    const isStart = sessionStorage.getItem('isStart');
    if (isStart !== 'true') {
        window.location.replace('./index.html');
        return;
    }

    const timer = document.querySelector('#timer');
    const startTime = sessionStorage.getItem('start');
    if (!timer || !startTime) {
        window.location.replace('./index.html');
        return;
    }

    let remainingSeconds = toSec(startTime);
    if (remainingSeconds <= 0) {
        sessionStorage.setItem('isStart','false');
        window.location.replace('./final.html');
        return;
    }

    timer.textContent = toTime(remainingSeconds);

    const timerId = setInterval(() => {
        remainingSeconds -= 1;
        timer.textContent = toTime(remainingSeconds);

        if (remainingSeconds > 0)
            return;

        window.clearInterval(timerId);
        sessionStorage.setItem('isStart','false');
        window.location.replace('./final.html');
    }, 1000);

    const question = document.querySelector('#question');
    const answer = document.querySelector('#answer');
    const number = document.querySelector('#number');
    const choose = document.querySelector('#choose');

    if (!question || !answer || !number || !choose)
        return;

    let json;
    try {
        json = await fetch('./resources/questions.json', {cache: 'no-store'})
            .then((res) => {
                if (!res.ok)
                    throw new Error(`HTTP ${res.status}`);
                return res.json();
            });
    } catch (e) {
        question.textContent = 'Не удалось загрузить вопросы';
        answer.textContent = String(e);
        return;
    }

    const keys = Object.keys(json);

    keys.forEach(key => {
        let button = document.createElement('button');
        button.textContent = key;
        button.classList.add('button');
        button.id = key;
        button.type = 'button';
        choose.append(button);
    });

    choose.addEventListener('click', (e) => {
        const button = e.target.closest('.button');
        if (!button)
            return;

        const key = button.id;
        const element = new Question(json[key]);

        number.textContent = key;
        question.textContent = element.text;
        const watermelon= element.createAnswer();
        answer.replaceChildren(watermelon[0]);

        const field = document.querySelector('.tmp');
        restoreAnswer(key, field);
        field.addEventListener('change', () => {
            saveAnswer(key, field);
        });
    });

    choose.querySelector('.button').click();

});

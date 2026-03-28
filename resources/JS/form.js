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

    if (sessionStorage.getItem('randomQuestions')==="true") {
        for (let i = keys.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [json[keys[j]], json[keys[i]]] = [json[keys[i]], json[keys[j]]];
        }
    }

    sessionStorage.setItem('json', JSON.stringify(json));

    keys.forEach(key => {
        let button = document.createElement('button');
        button.textContent = key;
        button.classList.add('button');
        button.id = key;
        button.type = 'button';
        choose.append(button);
    });

    choose.addEventListener('click', e => {
        const button = e.target.closest('.button');
        if (!button)
            return;

        if(!button.classList.contains('green-button'))
            button.classList.add('blue-button');

        document.querySelector('.current-button').classList.remove('current-button');
        button.classList.add('current-button');

        const key = button.id;
        const element = new Question(json[key]);

        number.textContent = key;
        question.textContent = element.text;
        const watermelon= element.createAnswer(sessionStorage.getItem('randomAnswers'));
        answer.replaceChildren(watermelon);

        const field = document.querySelector('.tmp');
        const saved = JSON.parse(sessionStorage.getItem(key));

        if (saved) {
            const elements = field.querySelectorAll('[name="choice"]');

            elements.forEach(el => {
                if (["checkbox", "radio"].includes(el.type)) {
                    if (saved.includes(el.value))
                        el.checked = true;
                }
                else
                    el.value = saved[0];
            });
        }

        field.addEventListener('change', () => {
            let formData = new FormData(field);
            const data = formData.getAll("choice");

            sessionStorage.setItem(key, JSON.stringify(data));

            button.classList.add('green-button');
        });
    });

    choose.querySelector('.button').classList.add('current-button');
    choose.querySelector('.button').click();

    document.querySelector('#end').addEventListener('click', () => {
        sessionStorage.setItem('isStart', 'false');
        window.location.replace('./final.html');
    })
});

document.addEventListener('DOMContentLoaded', async () => {
    const isStart = sessionStorage.getItem('isStart');
    if (isStart !== 'true') {
        window.location.replace('./index.html');
        return;
    }

    const timer = document.querySelector('#timer');
    if (!timer || timer.value=='')
        return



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
        field.addEventListener('change', () => {


            const formData = new FormData(field);
            const data = Object.fromEntries(formData.entries());
            sessionStorage.setItem(key,`${data["choice"]}!;${watermelon[1]}!`);


            console.log(data);
            console.log(sessionStorage.getItem(key));


        });
    });

    choose.querySelector('.button').click();

});

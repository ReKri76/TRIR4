/**
 * @param a {array}
 * @param b {array}
 * @return {boolean} - равенство массивов
 * */
function equals(a, b) {
    if (a.length !== b.length)
        return false;

    const sortedA = [...a].sort();
    const sortedB = [...b].sort();

    return sortedA.every((value, index) => value === sortedB[index]);
}

document.addEventListener('DOMContentLoaded', async () => {
    let json;
    try {
        json = await fetch('./resources/questions.json', {cache: 'no-store'})
            .then((res) => {
                if (!res.ok)
                    throw new Error(`HTTP ${res.status}`);
                return res.json();
            });
    } catch (e) {
        alert("Could not find any questions");
        return;
    }

    console.log(json);

    let tbody = document.querySelector('tbody');
    let numberOfTruthAnswers = 0;

    let keys = Object.keys(json);
    keys.forEach((key) => {
        let src = new Question(json[key]);
        let input = JSON.parse(sessionStorage.getItem(key)) ?? ['-'];

        let row = document.createElement("tr");

        let col1 = document.createElement("td");
        col1.textContent = key;
        row.appendChild(col1);

        let col2 = document.createElement("td");
        col2.textContent = input;
        row.appendChild(col2);

        let col3 = document.createElement("td");
        col3.textContent = src.answer;
        row.appendChild(col3);

        let col4 = document.createElement("td");
        col4.textContent = Number(equals(src.answer, input));
        row.appendChild(col4);

        if (col4.textContent == 0)
            row.classList.add("red");
        else
            row.classList.add("green");

        numberOfTruthAnswers +=Number(col4.textContent);
        tbody.appendChild(row);
    });

    document.querySelector('span').textContent =
        `${Math.round(numberOfTruthAnswers/keys.length*100)}%`;

    document.querySelector('button').addEventListener('click', () => {
        keys.forEach((key) => {
            sessionStorage.removeItem(key);
        });
        window.location.replace('./index.html');
    });

});
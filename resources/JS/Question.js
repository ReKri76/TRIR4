class Question {
    /**
     * @type {"single" | "choose" | "multiply" | "free"}
     * */
    #type;

    /**
     *  Текст вопроса
     *  */
    #text;

    /**
     * Варианты ответа
     * */
    #choices;

    /**
     * Правильный ответ/ы
     */
    #answer;

    /**
     * @type {HTMLFormElement}
     * */
    #quiz;

    /**
     * @param {object} data
     * @param {"single"|"choose"|"multiply"|"free"} data.type
     * @param {string} data.text
     * @param {string[]} data.choices
     * @param {string[]} data.answer
     */
    constructor(data) {
        this.#type = data.type;
        this.#text = data.text;
        this.#choices = Array.isArray(data.choices) ? data.choices : [];
        this.#answer = Array.isArray(data.answer) ? data.answer : [];
    }

    /**
     * Тип вопроса
     * - `single` -> одна правильная radio-кнопка
     * - `choose` -> один правильный вариант из выпадающего списка
     * - `multiply` -> несколько правильных checkbox
     * - `free` -> открытый ответ
     * @type {"single" | "choose" | "multiply" | "free"}
     * @readonly
     */
    get type() {
        return this.#type;
    }

    /**
     * @return {string}
     * @readonly
     * */
    get text() {
        return this.#text;
    }

    /**
     * @returns {string[]}
     * @readonly
     */
    get choices() {
        return [...this.#choices];
    }

    /**
     * @type {string[]}
     * @readonly
     */
    get answer() {
        return [...this.#answer];
    }

    /**
     * @returns {HTMLFormElement} - форма вопроса;
     * @example
     *          <form class="tmp">
     *              <label for="id">
     *                  label
     *              </label>
     *              <select id="id" ></select>
     *          </div>
     * */
    createAnswer(randomAnswers) {

        if (randomAnswers==="true") {
            //Тасование Кнута
            for (let i = this.#choices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.#choices[i], this.#choices[j]] = [this.#choices[j], this.#choices[i]];
            }
        }

        this.#quiz = document.createElement('form');
        this.#quiz.classList.add('tmp');
        this.#quiz.onsubmit = () => {
            return false;
        }


        switch (this.#type) {
            case "single" :
                return this.#single();
            case "multiply" :
                return this.#multiply();
            case "choose":
                return this.#choose();
            case "free" :
                return this.#free();
            default:
                throw new Error("Unknown type " + this.#type);
        }
    }

    #single(){
        this.#choices.forEach(choice => {
            let label = document.createElement('label');
            let kiwi = document.createElement('input');

            kiwi.setAttribute('type', 'radio');
            kiwi.setAttribute('name', 'choice');
            kiwi.setAttribute('value', choice);

            label.appendChild(kiwi);
            label.appendChild(document.createTextNode(choice));

            this.#quiz.appendChild(label);
        })
        return this.#quiz;
    }

    #choose(){
        let label = document.createElement('label');
        let select = document.createElement('select');
        select.setAttribute('name', 'choice');
        let option = document.createElement('option');
        option.setAttribute('value', '');
        option.textContent = "--выберите вариант ответа--";
        select.appendChild(option);

        this.#choices.forEach(choice => {
            let mango = document.createElement('option');
            mango.setAttribute('value', choice);
            mango.textContent = choice;
            select.appendChild(mango);
        })

        label.appendChild(select);
        this.#quiz.appendChild(label);
        return this.#quiz;
    }

    #multiply() {
        this.#choices.forEach(choice => {
            let label = document.createElement('label');
            let apple = document.createElement('input');

            apple.setAttribute('type', 'checkbox');
            apple.setAttribute('value', choice);
            apple.setAttribute('name', 'choice');
            label.appendChild(apple);
            label.appendChild(document.createTextNode(choice));
            this.#quiz.appendChild(label);
        });

        return this.#quiz;
    }

    #free() {
        let label = document.createElement('label');

        let input = document.createElement('input');
        input.setAttribute('type', 'text');
        input.setAttribute('name', 'choice');
        input.setAttribute('placeholder', 'Введите ответ...');

        label.appendChild(input);
        this.#quiz.appendChild(label);

        return this.#quiz;
    }
}

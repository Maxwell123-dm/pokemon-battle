const form = document.querySelector("#battle-form");
const input1 = document.querySelector("#pokemon1");
const input2 = document.querySelector("#pokemon2");
const message = document.querySelector("#message");
const battleLog = document.querySelector("#battle-log");
const battleCount = document.querySelector("#battle-count");
const clearAll = document.querySelector("#clear-all");

function updateCount() {
    const count = battleLog.children.length;
    battleCount.textContent = `${count} battles`;
}

async function getPokemon(name) {
    const response = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`
    );

    if (!response.ok) {
        throw new Error(`Could not find ${name}.`);
    }

    return await response.json();
}

function totalStats(pokemon) {
    return pokemon.stats.reduce(
        (total, stat) => total + stat.base_stat, 0
    );
}

function createPokemon(pokemon, winner) {
    const container = document.createElement("div");
    container.className = "pokemon";

    const image = document.createElement("img");
    image.setAttribute("src", pokemon.sprites.front_default);
    image.setAttribute("alt", pokemon.name);

    const name = document.createElement("h3");
    name.textContent = pokemon.name;

    if (winner) {
        name.style.color = "green";
    }

    const types = document.createElement("p");
    types.textContent = "Types: " + pokemon.types
        .map(item => item.type.name).join(", ");

    const stats = document.createElement("p");
    stats.textContent = "Total stats: " + totalStats(pokemon);

    container.append(image, name, types, stats);

    return container;
}

function addBattle(first, second) {
    const firstTotal = totalStats(first);
    const secondTotal = totalStats(second);

    const battle = document.createElement("div");
    battle.className = "battle";

    const result = document.createElement("h3");

    if (firstTotal > secondTotal) {
        result.textContent = `${first.name} wins!`;
    } else if (secondTotal > firstTotal) {
        result.textContent = `${second.name} wins!`;
    } else {
        result.textContent = "It's a tie!";
    }

    const container = document.createElement("div");
    container.className = "pokemon-container";

    container.append(
        createPokemon(first, firstTotal > secondTotal),
        createPokemon(second, secondTotal > firstTotal)
    );

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", function () {
        battle.remove();
        updateCount();
    });

    battle.append(result, container, removeButton);
    battleLog.append(battle);

    updateCount();
}

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const firstName = input1.value.trim().toLowerCase();
    const secondName = input2.value.trim().toLowerCase();

    if (!firstName || !secondName) {
        message.textContent = "Please enter both Pokemon names.";
        return;
    }

    if (firstName === secondName) {
        message.textContent = "Please enter two different Pokemon.";
        return;
    }

    input1.value = "";
    input2.value = "";
    message.textContent = "";

    try {
        const first = await getPokemon(firstName);
        const second = await getPokemon(secondName);

        addBattle(first, second);
        message.textContent = "";
    } catch (error) {
        if (error instanceof TypeError) {
            message.textContent = "PokeAPI could not be reached.";
        } else {
            message.textContent = error.message;
        }

        console.error(error);
    }
});

clearAll.addEventListener("click", function () {
    battleLog.replaceChildren();
    message.textContent = "";
    updateCount();
});
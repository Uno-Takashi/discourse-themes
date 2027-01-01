/** Shows the picture that belongs to the four choices, and keeps them in the address. */
import { pages, themes } from "./data.js";

const choices = {
    theme: themes.map(({ name, title }) => [name, title]),
    page: pages,
    scheme: [
        ["light", "Light"],
        ["dark", "Dark"]
    ],
    screen: [
        ["desktop", "Desktop"],
        ["phone", "Phone"]
    ]
};
const form = document.getElementById("choices");
const picture = document.getElementById("picture");

for (const [name, options] of Object.entries(choices))
    form.querySelector(`[data-name="${name}"]`).append(
        ...options.map(([value, text]) => {
            const input = Object.assign(document.createElement("input"), { type: "radio", name, value });
            const label = document.createElement("label");
            label.append(input, text);
            return label;
        })
    );

const source = ({ theme, page, scheme, screen }) =>
    `pictures/${theme}-${page}-${scheme}${screen === "phone" ? "-phone" : ""}.webp`;

const first = () => ({
    theme: choices.theme[0][0],
    page: choices.page[0][0],
    scheme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    screen: matchMedia("(max-width: 40rem)").matches ? "phone" : "desktop"
});

/** What the address asks for, as far as it exists. */
function read() {
    const asked = new URLSearchParams(location.hash.slice(1));
    const chosen = first();
    for (const [name, options] of Object.entries(choices))
        if (options.some(([value]) => value === asked.get(name))) chosen[name] = asked.get(name);
    return chosen;
}

function show(chosen) {
    for (const [name, value] of Object.entries(chosen)) form.elements[name].value = value;
    // On a phone the choices lie in rows that may be pushed sideways.
    for (const input of form.querySelectorAll(":checked"))
        input.parentElement.scrollIntoView({ block: "nearest", inline: "nearest" });
    const { title, home } = themes.find(({ name }) => name === chosen.theme);
    const [, page] = pages.find(([name]) => name === chosen.page);
    const text = `${title}: ${page.toLowerCase()}, ${chosen.scheme}${chosen.screen === "phone" ? ", on a phone" : ""}`;
    Object.assign(document.documentElement.dataset, { scheme: chosen.scheme, screen: chosen.screen });
    Object.assign(picture, { src: source(chosen), alt: text });
    document.getElementById("caption").textContent = `${text}.`;
    Object.assign(document.getElementById("library"), { href: home, textContent: `About ${title}` });
}

form.addEventListener("change", () => {
    const chosen = Object.fromEntries(new FormData(form));
    history.replaceState(null, "", `#${new URLSearchParams(chosen)}`);
    show(chosen);
    // The same page in the other themes is the likely next choice.
    for (const { name } of themes) new Image().src = source({ ...chosen, theme: name });
});
addEventListener("hashchange", () => show(read()));
show(read());

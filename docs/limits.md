# Limits

What the themes do not do, and what was decided on purpose.

## Styles only

- The markup stays Discourse's. Parts a library draws with extra elements are missing, such as Beer CSS's ripples or the menu
  of Basecoat's select.
- No other server is asked for anything. A font a library names (Geist, Roboto, Inter) is used where the reader has it, or
  the one Discourse is set to; the system's font otherwise.
- E-mails, the chat and plugins that are not part of Discourse get the colours, and nothing was made for them.

## What is the library's, and what only has its colours

| Part                                            | Comes from                                     |
| ----------------------------------------------- | ---------------------------------------------- |
| Buttons, text fields, selects, check marks      | the library's rules                            |
| Messages (`.alert`), tags, numbers of new posts | the library's rules, where it has such a part  |
| Header, sidebar, lists, posts, menus, dialogs   | Discourse's rules with the library's variables |
| Icons, icon buttons, toolbars                   | Discourse                                      |

Primer CSS 22 has no classes for messages and labels any more; they have Primer's variables.

## Differences from the libraries

The comparison (`tests/e2e/fidelity.spec.ts`) covers the main button, the second button and the text field. On purpose, these
differ:

| Theme           | Difference                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| All             | The fields of the login and sign-up pages keep Discourse's height: their label lies inside.                  |
| All             | Links in messages have the colour of the message and are underlined.                                         |
| All             | The space around a part, and how wide a field is, are Discourse's.                                           |
| Basecoat, Oat   | Less important text is a little darker: theirs is too faint on a tint.                                       |
| Oat             | The text of an error is a little darker; on its tint Oat's red has 4.4:1.                                    |
| Tabler          | The text of a chosen row is a little darker; on its tint Tabler's blue has 4.4:1.                            |
| Basecoat        | The red of the button for deleting is a little darker; on its tint Basecoat's has 4.0:1.                     |
| Bootstrap       | The second button has the colour of text in the dark scheme; Bootstrap's is too dark to read there (3.3:1).  |
| Bulma           | Less important text is darker than Bulma's "weak" text.                                                      |
| daisyUI, Tabler | Red and green text is mixed with the colour of text where the library's is too faint.                        |
| daisyUI         | In the dark scheme the text on the main button is white instead of a very light blue, and links are lighter. |

## Contrast

Text has at least 4.5:1 on every tested page, and the buttons also while the pointer is on them. Discourse's own shades for
less important text have 3.2:1 on white; the themes set the library's muted colour instead. One exception: Primer's main
button has 4.1:1 while the pointer is on it in the dark scheme; the colour is Primer's own. Axe cannot judge text over
pictures.

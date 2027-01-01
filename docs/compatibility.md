# Compatibility

| Discourse       | State                                                               |
| --------------- | ------------------------------------------------------------------- |
| 2027.1 (latest) | tested, all pages in all themes                                     |
| 2026.7 (ESR)    | tested, all pages in all themes                                     |
| older           | refused at the import (`minimum_discourse_version` in `about.json`) |

Discourse's class names are no public interface: after an update of Discourse a part may look like Discourse's own again until
the theme follows. Nothing stops working, as a theme has only styles.

| Browser  | State  |
| -------- | ------ |
| Chromium | tested |
| Firefox  | tested |
| WebKit   | tested |

## The pages that are tested

Lists of topics (signed in and not), categories, a topic, login, sign-up, composer, user menu, search, profile, preferences, a
dialog, the page for a wrong address, buttons and forms of the style guide, and the first page of the admin interface.

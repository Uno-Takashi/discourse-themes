/** Discourse's side of the maps: the elements a library's components are moved to. See docs/development.md. */

/**
 * Buttons that look like buttons. Discourse also has the class `btn` on icons of toolbars, rows of menus, links and the
 * handles of its own controls; those stay as they are, in the colours of the theme.
 */
const plain =
    ":not(.btn-flat, .btn-transparent, .btn-link, .btn-icon, .no-text, .select-kit-header, .toolbar__button, .btn-social, .fk-d-menu__trigger.btn-icon, .dropdown-menu .btn, .d-header-icons .btn, .post-controls .btn, .sidebar-wrapper .btn, .d-toggle-switch .btn, .modal-close)";

export const primary = `.btn-primary${plain}`;
export const dangerButton = `.btn-danger${plain}`;
export const secondary = `.btn-default${plain}:not(.btn-primary, .btn-danger, .btn-success)`;
/** All three, in fewer letters than one after the other. */
export const button = `:is(.btn-primary, .btn-danger, .btn-default:not(.btn-success))${plain}`;

const typed =
    '[type="text"], [type="password"], [type="email"], [type="number"], [type="url"], [type="tel"], [type="search"]';
/** Fields that Discourse draws as a part of something: inside a frame (search, tags), or with an icon in them. */
const framed =
    ":not(#reply-title, .sidebar-search__input, .sidebar__edit-navigation-menu__filter-input-field, .topic-query-filter__filter-term, .search-menu input, .select-kit input, .filter-input, .multi-select-header input, .d-multi-select input, .ace_text-input, .d-editor-textarea-wrapper *)";
export const input = `input:is(${typed})${framed}`;
export const textarea = `textarea${framed}:not(.d-editor-input, .chat-composer__input)`;
export const select = "select:not(.pika-select, .flatpickr-monthDropdown-months)";
export const field = [input, textarea, select];
/** What Discourse says with `!important` about its fields. */
export const firm = { elements: field, properties: /^(padding|border(?!.*radius))/ };
/** Where a part lies is up to the page: the space around it, and how wide a field is. */
export const outer = [
    { properties: /^margin/ },
    { elements: field, properties: /^((min|max)-)?(width|inline-size)$/ }
];
/** What a select is in most places: a button that opens a list. */
export const chooser =
    ".select-kit:is(.combo-box, .multi-select) > .select-kit-header:not(.btn-flat, .btn-icon)";

export const checkbox = 'input[type="checkbox"]:not(.d-toggle-switch__checkbox, .topic-list input)';
export const radio = 'input[type="radio"]';
export const checkInput = [checkbox, radio];
/** In the preferences the same class is a heading over several fields. */
export const label = [
    ".form-kit__container-title",
    ".control-group > .control-label:not(.user-preferences *)"
];

export const alert = [".alert", ".form-kit__alert"];
export const info = [".alert.alert-info", ".form-kit__alert.alert-info"];
export const success = [".alert.alert-success", ".form-kit__alert.alert-success"];
export const warning = [".alert.alert-warning", ".form-kit__alert.alert-warning"];
export const danger = [".alert.alert-error", ".form-kit__alert.alert-error"];

/** Boxes that lie on the page or above it. */
export const dialog = ".d-modal__container";
export const card = [dialog, ".user-card .card-content", ".group-card .card-content"];
/** Lists that open under a button. */
export const menu = [".fk-d-menu__inner-content", ".select-kit-body", ".menu-panel.drop-down"];

/** `Latest`, `Hot`, `Categories` over the list of topics. */
export const tabs = ".nav-pills";
export const tab = ".nav-pills > li > a";
export const activeTab = ".nav-pills > li > a.active";

export const tag = ".discourse-tag.box";
/** The number of new or unread things in a list. Those on the header's icons are placed by Discourse. */
export const badge = ".badge-notification:not(.new-topic, .d-header *)";

/** What `*` is: the elements above, and no other of Discourse. */
export const all = [button, ...field, ...checkInput, ...alert, tag];

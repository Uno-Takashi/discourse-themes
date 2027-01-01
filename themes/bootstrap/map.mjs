import * as dc from "../../scripts/elements.mjs";

/** Bootstrap's names, which Tabler shares. */
export const map = {
    ".btn": dc.button,
    ".btn-primary": dc.primary,
    ".btn-outline-secondary": dc.secondary,
    ".btn-danger": dc.dangerButton,
    ".form-control": [dc.input, dc.textarea],
    ".form-select": dc.select,
    ".form-label": dc.label,
    ".form-check-input": dc.checkInput,
    ".alert": dc.alert,
    ".alert-info": dc.info,
    ".alert-success": dc.success,
    ".alert-warning": dc.warning,
    ".alert-danger": dc.danger,
    ".badge": [dc.badge, dc.tag]
};

export const skip = /btn-check|form-floating|\[type="?(date|time|month|week|color|range)/;

/** The same components as the documentation of the library writes them. */
export const samples = {
    button: '<button class="btn btn-primary">Log in</button>',
    secondary: '<button class="btn btn-outline-secondary">Use a key</button>',
    field: '<input type="text" class="form-control">'
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_MESSAGE_LENGTH = 10;
const FIELD_NAMES = ["name", "email", "message"];
const MAX_LENGTHS = {
  name: 100,
  email: 160,
  message: 2000,
};

const FALLBACK_STRINGS = {
  "errors.nameRequired": "Please enter your name.",
  "errors.emailRequired": "Please enter your email address.",
  "errors.emailInvalid": "Please enter a valid email address (for example, name@example.com).",
  "errors.messageRequired": "Please enter a message.",
  "errors.messageTooShort": "Please write at least 10 characters so your message has enough context.",
  "contact.form.previewHeader": "Message for Seitbek Arnur (via arnur-folio)",
  "contact.form.previewNameLabel": "From",
  "contact.form.previewEmailLabel": "Reply Email",
  "contact.form.previewMessageLabel": "Message",
  "contact.form.copiedSuccess": "Copied to clipboard.",
  "contact.form.copiedFallback": "Clipboard access was blocked; please copy the formatted text manually.",
};

/**
 * Client-side contact form validator and safe message preview / clipboard handoff.
 * Stores active error translation keys so switching languages immediately updates visible errors.
 */
export class ContactFormValidator {
  /**
   * @param {HTMLFormElement|null} formEl
   * @param {import("./i18n.js").I18nManager} i18n
   */
  constructor(formEl, i18n) {
    this.formEl = formEl;
    this.i18n = i18n;
    this.activeErrors = new Map();
    this.lastSubmittedData = null;
    this.copyStatusKey = "";

    const query = (selector) => (this.formEl ? this.formEl.querySelector(selector) : null);

    this.fields = {};
    for (const fieldKey of FIELD_NAMES) {
      const inputEl = query(`#contact-${fieldKey}`);
      if (inputEl) {
        inputEl.maxLength = MAX_LENGTHS[fieldKey];
      }
      this.fields[fieldKey] = {
        input: inputEl,
        error: query(`#contact-${fieldKey}-error`),
      };
    }

    this.resultEl = query("#contact-result");
    this.previewEl = query("#contact-preview");
    this.copyBtn = query("#copy-message-btn");
    this.copyStatusEl = query("#copy-status");
  }

  bindSubmit() {
    if (!this.formEl) {
      return;
    }

    this.formEl.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = this.readFieldValues();
      const validation = this.validateFields(data.name, data.email, data.message);
      this.renderErrors(validation.errors);

      if (validation.valid) {
        this.handleSafeSubmit(data);
      } else {
        this.focusFirstInvalidField(validation.errors);
      }
    });

    for (const [fieldKey, parts] of Object.entries(this.fields)) {
      if (!parts.input) {
        continue;
      }
      parts.input.addEventListener("input", () => {
        if (!this.activeErrors.has(fieldKey)) {
          return;
        }
        const data = this.readFieldValues();
        const recheck = this.validateFields(data.name, data.email, data.message);
        if (recheck.errors.has(fieldKey)) {
          this.activeErrors.set(fieldKey, recheck.errors.get(fieldKey));
        } else {
          this.activeErrors.delete(fieldKey);
        }
        this.applyFieldErrorState(fieldKey, this.activeErrors.get(fieldKey) || "");
      });
    }

    if (this.copyBtn) {
      this.copyBtn.addEventListener("click", () => {
        this.copyPreparedMessage();
      });
    }
  }

  /**
   * Trims and enforces upper-bound character caps matching HTML maxlength.
   * @param {string} value
   * @param {"name"|"email"|"message"} fieldKey
   * @returns {string}
   */
  clampField(value, fieldKey) {
    if (typeof value !== "string") {
      return "";
    }
    return value.trim().slice(0, MAX_LENGTHS[fieldKey]);
  }

  /**
   * @returns {{ name: string, email: string, message: string }}
   */
  readFieldValues() {
    return {
      name: this.clampField(this.fields.name?.input?.value || "", "name"),
      email: this.clampField(this.fields.email?.input?.value || "", "email"),
      message: this.clampField(this.fields.message?.input?.value || "", "message"),
    };
  }

  /**
   * Validates contact fields and returns translation keys for any errors.
   * @param {string} name
   * @param {string} email
   * @param {string} message
   * @returns {{ valid: boolean, errors: Map<string, string> }}
   */
  validateFields(name, email, message) {
    const errors = new Map();
    const cleanName = this.clampField(name, "name");
    const cleanEmail = this.clampField(email, "email");
    const cleanMessage = this.clampField(message, "message");

    if (!cleanName) {
      errors.set("name", "errors.nameRequired");
    }

    if (!cleanEmail) {
      errors.set("email", "errors.emailRequired");
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      errors.set("email", "errors.emailInvalid");
    }

    if (!cleanMessage) {
      errors.set("message", "errors.messageRequired");
    } else if (cleanMessage.length < MIN_MESSAGE_LENGTH) {
      errors.set("message", "errors.messageTooShort");
    }

    return { valid: errors.size === 0, errors };
  }

  /**
   * Renders error messages into field alert containers via textContent.
   * @param {Map<string, string>} errors
   */
  renderErrors(errors) {
    this.activeErrors = new Map(errors);

    for (const fieldKey of Object.keys(this.fields)) {
      const errorKey = this.activeErrors.get(fieldKey) || "";
      this.applyFieldErrorState(fieldKey, errorKey);
    }

    if (this.activeErrors.size > 0 && this.resultEl) {
      this.resultEl.hidden = true;
      this.lastSubmittedData = null;
      this.copyStatusKey = "";
      if (this.copyStatusEl) {
        this.copyStatusEl.textContent = "";
      }
    }
  }

  /**
   * Formats a safe message preview using localized labels (no backend submission).
   * @param {{ name: string, email: string, message: string }} data
   */
  handleSafeSubmit(data) {
    this.lastSubmittedData = {
      name: this.clampField(data?.name || "", "name"),
      email: this.clampField(data?.email || "", "email"),
      message: this.clampField(data?.message || "", "message"),
    };
    this.copyStatusKey = "";

    if (this.copyStatusEl) {
      this.copyStatusEl.textContent = "";
    }

    this.renderFormattedPreview();

    if (this.resultEl) {
      this.resultEl.hidden = false;
    }
  }

  /**
   * Re-renders active inline validation errors, preview box, and copy status
   * immediately when the visitor switches UI languages.
   */
  refreshLocalization() {
    for (const [fieldKey, errorKey] of this.activeErrors.entries()) {
      this.applyFieldErrorState(fieldKey, errorKey);
    }

    if (this.resultEl && !this.resultEl.hidden && this.lastSubmittedData) {
      this.renderFormattedPreview();
    }

    if (this.copyStatusEl && this.copyStatusKey) {
      this.copyStatusEl.textContent = this.translate(this.copyStatusKey);
    }
  }

  /**
   * @param {string} fieldKey
   * @param {string} errorKey
   */
  applyFieldErrorState(fieldKey, errorKey) {
    const parts = this.fields[fieldKey];
    if (!parts || !parts.input || !parts.error) {
      return;
    }

    if (errorKey) {
      parts.error.textContent = this.translate(errorKey);
      parts.input.classList.add("is-invalid");
      parts.input.setAttribute("aria-invalid", "true");
    } else {
      parts.error.textContent = "";
      parts.input.classList.remove("is-invalid");
      parts.input.removeAttribute("aria-invalid");
    }
  }

  renderFormattedPreview() {
    if (!this.previewEl || !this.lastSubmittedData) {
      return;
    }

    const header = this.translate("contact.form.previewHeader");
    const nameLabel = this.translate("contact.form.previewNameLabel");
    const emailLabel = this.translate("contact.form.previewEmailLabel");
    const msgLabel = this.translate("contact.form.previewMessageLabel");

    const lines = [
      header,
      `${nameLabel}: ${this.lastSubmittedData.name}`,
      `${emailLabel}: ${this.lastSubmittedData.email}`,
      `${msgLabel}:`,
      this.lastSubmittedData.message,
    ];

    this.previewEl.textContent = lines.join("\n");
  }

  async copyPreparedMessage() {
    if (!this.previewEl || !this.copyStatusEl) {
      return;
    }
    const text = this.previewEl.textContent || "";
    if (!text) {
      return;
    }

    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(text);
      this.copyStatusKey = "contact.form.copiedSuccess";
      this.copyStatusEl.textContent = this.translate(this.copyStatusKey);
    } catch {
      this.copyStatusKey = "contact.form.copiedFallback";
      this.copyStatusEl.textContent = this.translate(this.copyStatusKey);
    }
  }

  /**
   * @param {Map<string, string>} errors
   */
  focusFirstInvalidField(errors) {
    for (const fieldKey of FIELD_NAMES) {
      if (errors.has(fieldKey) && this.fields[fieldKey]?.input) {
        this.fields[fieldKey].input.focus();
        return;
      }
    }
  }

  /**
   * @param {string} key
   * @returns {string}
   */
  translate(key) {
    return this.i18n.t(key) || FALLBACK_STRINGS[key] || "";
  }
}

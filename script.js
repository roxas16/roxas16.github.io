const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector("#header nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    nav.classList.toggle("is-open");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
    });
  });
}

const contactForm = document.querySelector(".contact-form");
const submitButton = contactForm?.querySelector("button[type=\"submit\"]");
const contactType = contactForm?.querySelector("#type");
const companyLabel = contactForm?.querySelector("#company-label");
const companyInput = contactForm?.querySelector("#company");
const formStatus = contactForm?.querySelector("#form-status");

if (contactForm && submitButton) {
  const fields = [...contactForm.querySelectorAll("input[required], select[required], textarea[required]")];

  const getErrorMessage = (field) => {
    if (field.validity.valueMissing) {
      return field.tagName === "SELECT" ? "お問い合わせ種別を選択してください。" : "入力してください。";
    }

    if (field.validity.typeMismatch) {
      return "正しいメールアドレスを入力してください。";
    }

    return "";
  };

  const updateFieldError = (field, showError) => {
    const error = document.getElementById(`${field.id}-error`);
    if (!error) {
      return;
    }

    const message = showError ? getErrorMessage(field) : "";
    error.textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
  };

  const updateSubmitState = () => {
    submitButton.disabled = !contactForm.checkValidity();
  };

  const updateCompanyLabel = () => {
    if (!contactType || !companyLabel || !companyInput) {
      return;
    }

    const labels = {
      student: ["学校名（任意）", "学校名（任意）"],
      company: ["会社名（任意）", "会社名（任意）"],
      other: ["会社名・学校名（任意）", "会社名・学校名（任意）"]
    };
    const [label, placeholder] = labels[contactType.value] || labels.other;
    companyLabel.textContent = label;
    companyInput.placeholder = placeholder;
  };

  fields.forEach((field) => {
    field.addEventListener("blur", () => updateFieldError(field, true));
    field.addEventListener("input", () => {
      updateFieldError(field, true);
      updateSubmitState();
    });
    field.addEventListener("change", () => {
      updateFieldError(field, true);
      updateSubmitState();
    });
  });

  contactForm.addEventListener("submit", (event) => {
    let isValid = true;

    fields.forEach((field) => {
      const fieldIsValid = field.checkValidity();
      updateFieldError(field, true);
      isValid = fieldIsValid && isValid;
    });

    if (!isValid) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    submitButton.disabled = true;
    if (formStatus) {
      formStatus.textContent = "送信しています…";
      formStatus.className = "form-status";
    }

    fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Form submission failed");
        }

        contactForm.innerHTML = `
          <div class="form-success">
            <h3>お問い合わせありがとうございます。</h3>
            <p>内容を確認のうえ、担当者よりご連絡いたします。</p>
          </div>
        `;
      })
      .catch(() => {
        submitButton.disabled = false;
        if (formStatus) {
          formStatus.textContent = "送信に失敗しました。時間をおいて再度お試しください。";
          formStatus.className = "form-status is-error";
        }
      });
  });

  contactType?.addEventListener("change", updateCompanyLabel);
  updateCompanyLabel();
  updateSubmitState();
}

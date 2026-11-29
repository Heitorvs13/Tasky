let feedbackTimeout;

function ensureFeedbackElement() {
    let el = document.getElementById("api-feedback");
    if (!el) {
        el = document.createElement("div");
        el.id = "api-feedback";
        el.setAttribute("role", "status");
        el.setAttribute("aria-live", "polite");
        document.body.appendChild(el);
    }
    return el;
}

export function showLoading(message = "Sincronizando com o servidor...") {
    clearTimeout(feedbackTimeout);
    const el = ensureFeedbackElement();
    el.className = "api-feedback loading visible";
    el.textContent = message;
}

export function showSuccess(message) {
    clearTimeout(feedbackTimeout);
    const el = ensureFeedbackElement();
    el.className = "api-feedback success visible";
    el.textContent = message;

    feedbackTimeout = setTimeout(() => {
        el.classList.remove("visible");
    }, 3000);
}

export function showError(message) {
    clearTimeout(feedbackTimeout);
    const el = ensureFeedbackElement();
    el.className = "api-feedback error visible";
    el.textContent = message;

    feedbackTimeout = setTimeout(() => {
        el.classList.remove("visible");
    }, 5000);
}

export function hideFeedback() {
    const el = document.getElementById("api-feedback");
    if (el) {
        el.classList.remove("visible");
    }
}
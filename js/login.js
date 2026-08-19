(() => {
  let mode = "signin";
  const form = document.getElementById("auth-form");
  const nameField = document.getElementById("name-field");
  const nameInput = document.getElementById("auth-name");
  const title = document.getElementById("auth-title");
  const subtitle = document.getElementById("auth-subtitle");
  const submit = document.getElementById("auth-submit");
  const modeLink = document.getElementById("mode-link");
  const error = document.getElementById("auth-error");
  modeLink.addEventListener("click", () => {
    mode = mode === "signin" ? "signup" : "signin";
    const signup = mode === "signup";
    nameField.style.display = signup ? "block" : "none";
    nameInput.required = signup;
    title.textContent = signup ? "Create your account" : "Welcome back";
    subtitle.textContent = signup ? "Create your BookHaven account in seconds." : "Sign in to continue your reading journey.";
    submit.querySelector("span:last-child").textContent = signup ? "Create customer account" : "Sign in & shop books";
    modeLink.textContent = signup ? "Already have an account? Sign in" : "New here? Create an account";
    error.textContent = "";
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault(); error.textContent = "";
    try {
      const email = document.getElementById("auth-email").value;
      const password = document.getElementById("auth-password").value;
      if (mode === "signup") await Auth.signUp(nameInput.value, email, password, "customer");
      else await Auth.signIn(email, password);
      location.href = "index.html";
    } catch (err) { error.textContent = err.message || "Something went wrong. Please try again."; }
  });
})();

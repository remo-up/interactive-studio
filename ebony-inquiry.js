const form = document.querySelector("#inquiry-form");
if (form) {
  let step = 0;
  const panels = [...form.querySelectorAll(".form-step")],
    dots = [...form.querySelectorAll(".progress span")];
  panels.forEach((panel, index) => {
    const error = panel.querySelector(".error");
    if (error) {
      error.id = `step-${index + 1}-error`;
      panel
        .querySelectorAll("[required]")
        .forEach((input) => input.setAttribute("aria-describedby", error.id));
    }
    const heading = panel.querySelector("h2");
    if (heading) heading.tabIndex = -1;
  });

  function show(n, moveFocus = true) {
    step = Math.max(0, Math.min(n, panels.length - 1));
    panels.forEach((p, i) => (p.hidden = i !== step));
    dots.forEach((d, i) => d.classList.toggle("active", i <= step));
    form.querySelector(".step-count").textContent =
      `0${step + 1} / 0${panels.length}`;
    if (moveFocus) panels[step].querySelector("h2")?.focus();
  }
  function valid() {
    const inputs = [...panels[step].querySelectorAll("[required]")];
    let ok = true;
    inputs.forEach((i) => {
      const group =
        i.type === "radio"
          ? [...panels[step].querySelectorAll(`[name="${i.name}"]`)]
          : [i];
      const pass =
        i.type === "radio" ? group.some((x) => x.checked) : i.checkValidity();
      group.forEach((x) => x.setAttribute("aria-invalid", String(!pass)));
      ok = ok && pass;
    });
    const err = panels[step].querySelector(".error");
    if (err) {
      err.textContent = ok
        ? ""
        : "Please complete this step before continuing.";
    }
    return ok;
  }
  form.addEventListener("click", (e) => {
    if (e.target.matches("[data-next]") && valid()) show(step + 1);
    if (e.target.matches("[data-back]")) show(step - 1);
  });
  form.addEventListener("input", (e) => {
    if (e.target.matches("input,select,textarea")) {
      e.target.removeAttribute("aria-invalid");
      const error = panels[step].querySelector(".error");
      if (error) error.textContent = "";
    }
  });
  form.addEventListener("submit", () => {
    form.querySelector("[type=submit]").disabled = true;
    form.querySelector("[type=submit]").textContent = "Sending…";
  });
  show(0, false);
}

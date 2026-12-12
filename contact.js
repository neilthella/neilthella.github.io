// Sends the "Get in touch" form. Only neilthella.com can receive it; elsewhere it suggests email.
(function () {
  var form = document.getElementById("contact-form");
  var status = form.querySelector(".contact-status");
  var button = form.querySelector("button");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    button.disabled = true;
    status.textContent = "Sending…";
    form.dataset.state = "sending";
    fetch("/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Contact": "1" },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) throw new Error(data.error);
        form.reset();
        status.textContent = "Thanks, your message was sent.";
        form.dataset.state = "sent";
      });
    }).catch(function (error) {
      form.dataset.state = "error";
      status.textContent = (error instanceof SyntaxError || error instanceof TypeError || !error.message)
        ? "Could not send. Please use the email link at the bottom of the page."
        : error.message;
    }).finally(function () { button.disabled = false; });
  });
})();

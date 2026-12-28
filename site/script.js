// Two small jobs: keep the footer year current, and turn the contact form into an email.
// The pages work without this file: the year stays as written and the form still opens an email.
(function () {
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  var form = document.querySelector("form[data-mail]");
  if (!form) return;
  var audit = form.querySelector("[name=audit]");
  // "Free audit" buttons link to /contact/#audit, so tick the box for people who arrive that way.
  if (audit && location.hash === "#audit") audit.checked = true;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var data = new FormData(form);
    var lines = [data.get("message"), "", "Name: " + data.get("name")];
    if (data.get("business")) lines.push("Business or website: " + data.get("business"));
    if (data.get("audit")) lines.push("I would like the free audit.");
    var subject = data.get("audit") ? "Free audit request" : "Message from your website";
    location.href = "mailto:" + form.getAttribute("data-mail") +
      "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
  });
})();

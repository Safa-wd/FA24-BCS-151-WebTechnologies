const form = $("auth-form");
const mode = form.dataset.mode;
const nextPage = new URLSearchParams(location.search).get("next") === "cart" ? "?next=cart" : "";
$("other-page").href += nextPage;
if (mode === "login" && new URLSearchParams(location.search).has("registered")) {
    $("auth-message").classList.replace("text-danger", "text-success");
    $("auth-message").textContent = "Account created successfully! Please log in.";
}

if (mode === "login" && sessionStorage.getItem("token")) {
    form.hidden = true;
    $("account").hidden = false;
    $("welcome").textContent = "Welcome, " + sessionStorage.getItem("userName");
}
$("logout").onclick = () => {
    sessionStorage.clear();
    location.href = "login.html" + nextPage;
};

form.onsubmit = async event => {
    event.preventDefault();
    $("auth-message").classList.remove("text-success");
    $("auth-message").classList.add("text-danger");
    $("auth-message").textContent = "";
    try {
        const response = await fetch("/api/auth/" + mode, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        if (mode === "register") {
            sessionStorage.clear();
            location.href = "login.html?registered=1" + (nextPage ? "&next=cart" : "");
        } else {
            sessionStorage.setItem("token", data.token);
            sessionStorage.setItem("userName", data.name);
            location.href = nextPage ? "cart.html" : "index.html";
        }
    } catch (error) {
        $("auth-message").textContent = error.message;
    }
};

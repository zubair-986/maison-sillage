window.MaisonAuth = (() => {
  const endpoint = "https://nyc.cloud.appwrite.io/v1";
  const projectId = "6b0d5a6c0014ebd126b8";

  let accountPromise;

  function getAccountClient() {
    if (!accountPromise) {
      accountPromise = import("https://cdn.jsdelivr.net/npm/appwrite/+esm")
        .then(({ Client, Account }) => {
          const client = new Client()
            .setEndpoint(endpoint)
            .setProject(projectId);

          return new Account(client);
        });
    }

    return accountPromise;
  }

  async function getProfile() {
    const account = await getAccountClient();

    try {
      return await account.get();
    } catch (error) {
      if (error.code === 401) return null;
      throw error;
    }
  }

  async function isSignedIn() {
    return Boolean(await getProfile());
  }

  async function signIn(email, password) {
    const account = await getAccountClient();

    await account.createEmailPasswordSession({
      email: email.trim(),
      password,
    });
  }

  async function signOut() {
    const account = await getAccountClient();
    await account.deleteSession({ sessionId: "current" });
    window.location.assign("index.html");
  }

  async function setupSignIn() {
    const form = document.getElementById("signin-form");
    if (!form) return;

    const email = document.getElementById("signin-email");
    const password = document.getElementById("signin-password");
    const button = document.getElementById("signin-button");
    const errorBox = document.getElementById("signin-error");

    function showError(message) {
      errorBox.textContent = message;
      errorBox.hidden = !message;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      button.disabled = true;
      button.textContent = "Signing in…";
      showError("");

      try {
        await signIn(email.value, password.value);
        window.location.assign("dashboard.html");
      } catch (error) {
        if (error.code === 401) {
          showError("Check your email and password and try again.");
        } else if (error.code === 429) {
          showError("Too many attempts. Wait a moment and try again.");
        } else {
          showError("Sign-in is unavailable. Please try again.");
        }

        button.disabled = false;
        button.textContent = "Sign In";
      } finally {
        password.value = "";
      }
    });

    try {
      if (await isSignedIn()) {
        window.location.replace("dashboard.html");
        return;
      }

      button.disabled = false;
    } catch {
      showError("Could not connect to Appwrite. Reload the page and try again.");
    }
  }

  void setupSignIn();

  return { getProfile, isSignedIn, signIn, signOut };
})();
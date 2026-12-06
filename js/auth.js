window.MaisonAuth = (() => {
  const APPWRITE_ENDPOINT = "https://nyc.cloud.appwrite.io/v1";
  const APPWRITE_PROJECT_ID = "6b0d5a6c0014ebd126b8";
  const APPWRITE_SDK_URL = "https://cdn.jsdelivr.net/npm/appwrite/+esm";

  const signInErrors = new Map([
    [401, "Check your email and password and try again."],
    [429, "Too many attempts. Wait a moment and try again."],
  ]);

  let accountPromise;

  async function createAccountClient() {
    const { Client, Account } = await import(APPWRITE_SDK_URL);
    const client = new Client();

    client.setEndpoint(APPWRITE_ENDPOINT);
    client.setProject(APPWRITE_PROJECT_ID);

    return new Account(client);
  }

  function getAccountClient() {
    accountPromise ??= createAccountClient();
    return accountPromise;
  }

  async function getProfile() {
    const account = await getAccountClient();

    try {
      return await account.get();
    } catch (error) {
      if (error?.code === 401) {
        return null;
      }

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

    const emailInput = document.getElementById("signin-email");
    const passwordInput = document.getElementById("signin-password");
    const submitButton = document.getElementById("signin-button");
    const errorBox = document.getElementById("signin-error");

    function setError(message = "") {
      errorBox.textContent = message;
      errorBox.hidden = message === "";
    }

    async function handleSubmit(event) {
      event.preventDefault();

      if (submitButton.disabled) return;

      submitButton.disabled = true;
      submitButton.textContent = "Signing in…";
      setError();

      try {
        await signIn(emailInput.value, passwordInput.value);
        window.location.assign("dashboard.html");
      } catch (error) {
        const message =
          signInErrors.get(error?.code) ??
          "Sign-in is unavailable. Please try again.";

        setError(message);
        submitButton.textContent = "Sign In";
        submitButton.disabled = false;
      } finally {
        passwordInput.value = "";
      }
    }

    form.addEventListener("submit", handleSubmit);

    try {
      if (await isSignedIn()) {
        window.location.replace("dashboard.html");
      } else {
        submitButton.disabled = false;
      }
    } catch {
      setError("Could not connect to Appwrite. Reload the page and try again.");
    }
  }

  void setupSignIn();

  return { getProfile, isSignedIn, signIn, signOut };
})();

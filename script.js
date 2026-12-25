// G Square Momentum - front-end interactions + HubSpot Forms demo integration
// Add your WhatsApp/call number and HubSpot form IDs below before testing.

const PROJECT_PHONE = "918454093361"; // Country code + number, digits only. Example: 919876543210
const HUBSPOT_PORTAL_ID = "248531527";
const HUBSPOT_FORM_ID = "4993720a-ac9d-4c96-8681-c84f2dce6c36";

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});

// Call and WhatsApp buttons use the same number you add above.
const callButton = document.getElementById("callButton");
const whatsappButton = document.getElementById("whatsappButton");
const validProjectPhone = /^\d{10,15}$/.test(PROJECT_PHONE) && !PROJECT_PHONE.includes("X");

if (validProjectPhone) {
  callButton.href = `tel:+${PROJECT_PHONE}`;
  whatsappButton.href = `https://wa.me/${PROJECT_PHONE}?text=${encodeURIComponent("Hello, I am interested in G Square Momentum. Please share the project details and enquiry information.")}`;
  whatsappButton.target = "_blank";
  whatsappButton.rel = "noopener noreferrer";
} else {
  callButton.href = "#enquiry";
  whatsappButton.href = "#enquiry";
  callButton.addEventListener("click", (event) => {
    event.preventDefault();
    document.getElementById("enquiry").scrollIntoView({ behavior: "smooth" });
  });
  whatsappButton.addEventListener("click", (event) => {
    event.preventDefault();
    document.getElementById("enquiry").scrollIntoView({ behavior: "smooth" });
  });
}

// Read campaign attribution from the current page URL.
const urlParams = new URLSearchParams(window.location.search);
const campaignData = {
  utm_source: urlParams.get("utm_source") || "",
  utm_medium: urlParams.get("utm_medium") || "",
  utm_campaign: urlParams.get("utm_campaign") || "",
  utm_term: urlParams.get("utm_term") || "",
  utm_content: urlParams.get("utm_content") || ""
};
window.gSquareCampaignData = campaignData;

function getHubSpotCookie() {
  const match = document.cookie.match(/(?:^|; )hubspotutk=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}

const form = document.getElementById("enquiryForm");
const message = document.getElementById("formMessage");
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  const name = document.getElementById("name");
  const phone = document.getElementById("phone");
  const email = document.getElementById("email");
  [name, phone, email].forEach((field) => field.classList.remove("invalid"));

  const phonePattern = /^[6-9]\d{9}$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let valid = true;
  if (name.value.trim().length < 2) { name.classList.add("invalid"); valid = false; }
  if (!phonePattern.test(phone.value.trim())) { phone.classList.add("invalid"); valid = false; }
  if (!emailPattern.test(email.value.trim())) { email.classList.add("invalid"); valid = false; }

  if (!valid) {
    message.style.color = "#b84b42";
    message.textContent = "Please enter a valid name, 10-digit mobile number and email address.";
    return;
  }

  // HubSpot's public Forms submission endpoint needs a HubSpot form to exist first.
  // It uses a public form ID, not a private app token. Never put a private token in this file.
  const hubspotConfigured =
    /^\d+$/.test(HUBSPOT_PORTAL_ID) &&
    HUBSPOT_FORM_ID !== "YOUR_HUBSPOT_FORM_GUID" &&
    HUBSPOT_FORM_ID.trim().length > 10;

  if (!hubspotConfigured) {
    message.style.color = "#b84b42";
    message.textContent = "Demo mode: add your HubSpot Portal ID and Form ID in script.js to send this enquiry to HubSpot.";
    return;
  }

  const nameParts = name.value.trim().split(/\s+/);
  const firstName = nameParts.shift() || "";
  const lastName = nameParts.join(" ");
  const fields = [
    { name: "firstname", value: firstName },
    { name: "lastname", value: lastName },
    { name: "phone", value: phone.value.trim() },
    { name: "email", value: email.value.trim() }
  ];

  const payload = {
    fields,
    context: {
      hutk: getHubSpotCookie(),
      pageUri: window.location.href,
      pageName: document.title
    }
  };

  submitButton.disabled = true;
  const originalButtonText = submitButton.innerHTML;
  submitButton.textContent = "Submitting...";

  try {
    const response = await fetch(
      `https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_ID}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();
      console.error("HubSpot form submission failed:", response.status, errorDetails);
      throw new Error("HubSpot could not accept the enquiry. Check your Portal ID, Form ID and form fields.");
    }

    message.style.color = "#236443";
    message.textContent = "Thank you! Your enquiry has been submitted to HubSpot CRM.";
    form.reset();
  } catch (error) {
    message.style.color = "#b84b42";
    message.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonText;
  }
});

// Project phone number
const PROJECT_PHONE = "918454093361";

// HubSpot CRM details
const HUBSPOT_PORTAL_ID = "248531527";
const HUBSPOT_FORM_ID = "4993720a-ac9d-4c96-8681-c84f2dce6c36";


// Get mobile menu elements from HTML
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

// Open and close mobile menu
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});

// Close menu after clicking a link
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});


// Get Call and WhatsApp buttons from HTML
const callButton = document.getElementById("callButton");
const whatsappButton = document.getElementById("whatsappButton");

// Check if phone number is valid
const validProjectPhone = /^\d{10,15}$/.test(PROJECT_PHONE) && !PROJECT_PHONE.includes("X");

// Set Call and WhatsApp links
if (validProjectPhone) {
  callButton.href = `tel:+${PROJECT_PHONE}`;

  whatsappButton.href = `https://wa.me/${PROJECT_PHONE}?text=${encodeURIComponent("Hello, I am interested in G Square Momentum. Please share the project details and enquiry information.")}`;

  whatsappButton.target = "_blank";
  whatsappButton.rel = "noopener noreferrer";

} else {
  // Open enquiry section if phone number is unavailable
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


// Get HubSpot tracking cookie
function getHubSpotCookie() {
  const match = document.cookie.match(/(?:^|; )hubspotutk=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}


// Connect enquiry form with HTML
const form = document.getElementById("enquiryForm");
const message = document.getElementById("formMessage");
const submitButton = form.querySelector('button[type="submit"]');


// Handle form submission
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  message.textContent = "";

  // Get values from HTML input fields
  const name = document.getElementById("name");
  const phone = document.getElementById("phone");
  const email = document.getElementById("email");

  // Remove previous error styles
  [name, phone, email].forEach((field) => field.classList.remove("invalid"));

  // Validate phone number and email
  const phonePattern = /^[6-9]\d{9}$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  let valid = true;

  if (name.value.trim().length < 2) {
    name.classList.add("invalid");
    valid = false;
  }

  if (!phonePattern.test(phone.value.trim())) {
    phone.classList.add("invalid");
    valid = false;
  }

  if (!emailPattern.test(email.value.trim())) {
    email.classList.add("invalid");
    valid = false;
  }

  // Show error if details are incorrect
  if (!valid) {
    message.style.color = "#b84b42";
    message.textContent = "Please enter a valid name, 10-digit mobile number and email address.";
    return;
  }


  // Check HubSpot account details
  const hubspotConfigured =
    /^\d+$/.test(HUBSPOT_PORTAL_ID) &&
    HUBSPOT_FORM_ID !== "YOUR_HUBSPOT_FORM_GUID" &&
    HUBSPOT_FORM_ID.trim().length > 10;

  if (!hubspotConfigured) {
    message.style.color = "#b84b42";
    message.textContent = "Please configure HubSpot details.";
    return;
  }


  // Prepare visitor details for HubSpot
  const nameParts = name.value.trim().split(/\s+/);
  const firstName = nameParts.shift() || "";
  const lastName = nameParts.join(" ");

  const fields = [
    { name: "firstname", value: firstName },
    { name: "lastname", value: lastName },
    { name: "phone", value: phone.value.trim() },
    { name: "email", value: email.value.trim() }
  ];

  // Prepare data for HubSpot
  const payload = {
    fields,
    context: {
      hutk: getHubSpotCookie(),
      pageUri: window.location.href,
      pageName: document.title
    }
  };


  // Show submitting message
  submitButton.disabled = true;
  const originalButtonText = submitButton.innerHTML;
  submitButton.textContent = "Submitting...";


  // Send enquiry details to HubSpot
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
      throw new Error("HubSpot could not accept the enquiry. Check your form details.");
    }

    // Show success message and reset form
    message.style.color = "#236443";
    message.textContent = "Thank you! Your enquiry has been submitted to HubSpot CRM.";
    form.reset();

  } catch (error) {
    // Show error if submission fails
    message.style.color = "#b84b42";
    message.textContent = error.message || "Something went wrong. Please try again.";

  } finally {
    // Enable submit button again
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonText;
  }
});

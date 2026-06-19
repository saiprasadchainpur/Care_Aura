let generatedOTP = null;

function sendOTP(e) {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const mobile = document.getElementById("mobile").value.trim();

  if (mobile.length !== 10) {
    showToast("Enter a valid 10-digit mobile number");
    return;
  }

  generatedOTP = Math.floor(1000 + Math.random() * 9000);
  console.log("Demo OTP:", generatedOTP); // Check in console for demo
  showToast(`OTP sent to +91-${mobile}`);
  document.getElementById("otpSection").style.display = "block";
}

function verifyOTP() {
  const entered = document.getElementById("otp").value.trim();
  if (entered === generatedOTP?.toString()) {
    showToast("✅ Verified successfully!");
    setTimeout(() => {
      localStorage.setItem("care_user", document.getElementById("name").value);
      window.location.href = "app.html";
    }, 1200);
  } else {
    showToast("❌ Incorrect OTP. Try again!");
  }
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

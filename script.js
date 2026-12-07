const qrimg = document.getElementById("qrimgId");
const generateQr = document.getElementById("generateQr");
const urlInput = document.getElementById("urlenteredid");
const errorMsg = document.getElementById("errorMsg");
const qrbox = document.querySelector(".qrbox");

const downloadBtn = document.getElementById("downloadBtn");
const shareBtn = document.getElementById("shareBtn");

let qrGenerated = false;

// Hide error while typing
urlInput.addEventListener("input", () => {
    if (urlInput.value.trim() !== "") {
        errorMsg.style.display = "none";
    }
});

// Generate QR
generateQr.addEventListener("click", () => {

    const url = urlInput.value.trim();

    if (url === "") {
        errorMsg.style.display = "block";
        return;
    }

    errorMsg.style.display = "none";

    // Remove previous QR
    qrimg.innerHTML = "";

    new QRCode(qrimg, {
        text: url,
        width: 180,
        height: 180
    });

    qrGenerated = true;

    // Show QR section once
    qrbox.style.display = "flex";

    setTimeout(() => {
        qrbox.classList.add("show");
    }, 20);

});

// Download QR Image
downloadBtn.addEventListener("click", () => {

    if (!qrGenerated) return;

    const canvas = qrimg.querySelector("canvas");
    const image = qrimg.querySelector("img");

    let imageURL;

    if (canvas) {
        imageURL = canvas.toDataURL("image/png");
    } else if (image) {
        imageURL = image.src;
    } else {
        return;
    }

    const link = document.createElement("a");

    link.href = imageURL;
    link.download = "qr-code.png";

    link.click();

});

// Copy URL
shareBtn.addEventListener("click", async () => {

    if (!qrGenerated) return;

    try {

        await navigator.clipboard.writeText(urlInput.value.trim());

        shareBtn.innerHTML = `
            Copied ✓
        `;

        setTimeout(() => {

            shareBtn.innerHTML = `
                Share
                <img src="resources/shareicon.png" width="18">
            `;

        }, 2000);

    } catch (err) {
        alert("Failed to copy URL.");
    }

});
urlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        generateQr.click();
    }
});
//for decoding
const uploadButton = document.querySelector(".scanqr-btn");
const qrImageInput = document.getElementById("qrImageInput");
const decodeResult = document.getElementById("decodeResult");
const decodedText = document.getElementById("decodedText");
const decodeStatus = document.getElementById("decodeStatus");
const copyDecodedBtn = document.getElementById("copyDecodedBtn");
const searchGoogleBtn = document.getElementById("searchGoogleBtn");
let decodedQrContent = null;

uploadButton.addEventListener("click", () => qrImageInput.click());

copyDecodedBtn.addEventListener("click", async () => {
    if (decodedQrContent === null) return;

    try {
        await navigator.clipboard.writeText(decodedQrContent);
        decodeStatus.textContent = "Copied to clipboard.";
    } catch (error) {
        console.error("Could not copy the decoded QR content:", error);
        decodeStatus.textContent = "Copy failed. Select the text above and copy it manually.";
    }
});

qrImageInput.addEventListener("change", async () => {
    const file = qrImageInput.files[0];
    if (!file) return;

    decodeResult.hidden = false;
    decodedText.hidden = true;
    decodedText.textContent = "";
    decodeStatus.textContent = "Scanning image...";
    decodedQrContent = null;
    copyDecodedBtn.disabled = true;
    searchGoogleBtn.disabled = true;

    try {
        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;

        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) {
            bitmap.close();
            throw new Error("Could not read the image.");
        }

        context.drawImage(bitmap, 0, 0);
        bitmap.close();

        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const qr = jsQR(imageData.data, imageData.width, imageData.height);

        if (qr) {
            decodedQrContent = qr.data;
            decodedText.textContent = qr.data;
            decodedText.hidden = false;
            copyDecodedBtn.disabled = false;
            searchGoogleBtn.disabled = false;
            decodeStatus.textContent = "QR code decoded successfully.";
        } else {
            decodeStatus.textContent = "No QR code was found in that image.";
        }
    } catch (error) {
        console.error("Could not decode the selected image:", error);
        decodeStatus.textContent = "Could not read that image. Please try another.";
    } finally {
        qrImageInput.value = "";
    }
});
//for passing the text to search engine
searchGoogleBtn.addEventListener("click", () => {
    if (decodedQrContent === null) return;

    const searchUrl =
        `https://www.google.com/search?q=${encodeURIComponent(decodedQrContent)}`;

    window.open(searchUrl, "_blank", "noopener,noreferrer");
});
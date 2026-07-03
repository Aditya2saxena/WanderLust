const fs = require("fs/promises");
const path = require("path");

const { cloudinary, hasCloudinaryConfig } = require("../config/cloudinary.js");

const defaultImageUrl =
  "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGdvYXxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60";
const defaultImageFilename = "default:listingimage";
const uploadsDir = path.join(__dirname, "../public/uploads");

function buildImageData(imageUrl = "") {
  const trimmedUrl = String(imageUrl || "").trim();

  if (!trimmedUrl) {
    return {
      url: defaultImageUrl,
      filename: defaultImageFilename,
    };
  }

  return {
    url: trimmedUrl,
    filename: "external:listingimage",
  };
}

function isDefaultImage(image = {}) {
  return image.filename === defaultImageFilename;
}

function isCloudinaryImage(image = {}) {
  return typeof image.filename === "string" && image.filename.startsWith("cloudinary:");
}

function isLocalImage(image = {}) {
  return typeof image.filename === "string" && image.filename.startsWith("local:");
}

async function safeUnlink(filePath) {
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== "ENOENT") {
      throw err;
    }
  }
}

async function uploadImage(file) {
  if (!file) {
    return null;
  }

  if (hasCloudinaryConfig) {
    const uploadedImage = await cloudinary.uploader.upload(file.path, {
      folder: "wanderlust/listings",
    });

    await safeUnlink(file.path);

    return {
      url: uploadedImage.secure_url,
      filename: `cloudinary:${uploadedImage.public_id}`,
    };
  }

  return {
    url: `/uploads/${path.basename(file.path)}`,
    filename: `local:${path.basename(file.path)}`,
  };
}

async function deleteStoredImage(image = {}) {
  if (!image || isDefaultImage(image) || image.filename === "external:listingimage") {
    return;
  }

  if (isCloudinaryImage(image) && hasCloudinaryConfig) {
    const publicId = image.filename.replace("cloudinary:", "");
    await cloudinary.uploader.destroy(publicId);
    return;
  }

  if (isLocalImage(image)) {
    const localFilename = image.filename.replace("local:", "");
    await safeUnlink(path.join(uploadsDir, localFilename));
  }
}

module.exports = {
  buildImageData,
  defaultImageFilename,
  defaultImageUrl,
  deleteStoredImage,
  uploadImage,
};

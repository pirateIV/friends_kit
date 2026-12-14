import { randomUUID } from "node:crypto";
import { unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

// Check the file's first bytes; the name and MIME type can be faked.
function extensionOf(buffer) {
  if (buffer.subarray(0, 4).toString("hex") === "89504e47") return "png";
  if (buffer.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  return null;
}

export async function saveImage(buffer) {
  const extension = extensionOf(buffer);
  if (!extension || buffer.length > MAX_IMAGE_BYTES) {
    const error = new Error("Image must be a JPG or PNG under 3MB");
    error.status = 400;
    throw error;
  }
  const name = `${randomUUID()}.${extension}`;
  await writeFile(path.join(config.uploadDir, name), buffer);
  return name;
}

export const removeImage = (name) =>
  name && unlink(path.join(config.uploadDir, name)).catch(() => {});

import { fail } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";
import nodemailer from "nodemailer";
import type { Actions } from "./$types";

const supportEmail = "support@hostingqr.com";
const maxFiles = 5;
const maxFileBytes = 8 * 1024 * 1024;
const maxTotalFileBytes = 20 * 1024 * 1024;
const allowedFileTypes = new Set([
  "application/pdf",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function invalidLength(value: string, maxLength: number) {
  return value.length > maxLength;
}

async function hasValidFileSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ascii = String.fromCharCode(...bytes);

  return file.type === "application/pdf"
    ? ascii.startsWith("%PDF-")
    : file.type === "image/jpeg"
      ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      : file.type === "image/png"
        ? [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value)
        : file.type === "image/webp"
          ? ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP"
          : file.type === "image/gif"
            ? ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a")
            : false;
}

export const actions: Actions = {
  default: async ({ request }) => {
    const formData = await request.formData();

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const plan = String(formData.get("plan") ?? "").trim();
    const billingCycle = String(formData.get("billingCycle") ?? "").trim();
    const needsLanguages = formData.get("needsLanguages") === "on";
    const languages = String(formData.get("languages") ?? "").trim();
    const website = String(formData.get("website") ?? "").trim();
    const files = (formData.getAll("files") as File[]).filter(
      (file) => file.name !== "undefined" && file.size > 0,
    );

    if (website) {
      return { success: true };
    }

    if (!name || !email || !message) {
      return fail(400, {
        success: false,
        message: "Please fill in your name, email, and message.",
      });
    }

    if (
      invalidLength(name, 100) ||
      invalidLength(email, 254) ||
      invalidLength(message, 4_000) ||
      invalidLength(languages, 500)
    ) {
      return fail(400, {
        success: false,
        message: "Some information is too long. Please shorten it and try again.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail(400, {
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (needsLanguages && !languages) {
      return fail(400, {
        success: false,
        message: "Please tell us which languages you need.",
      });
    }

    if (files.length > maxFiles) {
      return fail(400, {
        success: false,
        message: `Upload up to ${maxFiles} files at a time.`,
      });
    }

    const totalFileBytes = files.reduce((total, file) => total + file.size, 0);
    if (files.some((file) => file.size > maxFileBytes) || totalFileBytes > maxTotalFileBytes) {
      return fail(400, {
        success: false,
        message: "Each file must be 8 MB or smaller, with a 20 MB total limit.",
      });
    }

    if (files.some((file) => !allowedFileTypes.has(file.type))) {
      return fail(400, {
        success: false,
        message: "Only JPG, PNG, WebP, GIF, and PDF files are supported.",
      });
    }

    if (!(await Promise.all(files.map(hasValidFileSignature))).every(Boolean)) {
      return fail(400, {
        success: false,
        message: "One or more files do not match their declared file type.",
      });
    }

    if (!env.EMAIL_USER || !env.EMAIL_PASS) {
      return fail(500, {
        success: false,
        message:
          "Email sending is not configured yet. Please try again later.",
      });
    }

    const attachments = await Promise.all(
      files
        .map(async (file) => ({
          filename: file.name.replace(/[\r\n]/g, "_").slice(0, 200),
          content: Buffer.from(await file.arrayBuffer()),
        })),
    );

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      },
    });

    try {
      await transporter.sendMail({
        from: `"HostingQr Support" <${env.EMAIL_USER}>`,
        to: supportEmail,
        replyTo: email,
        subject: `HostingQr request from ${name}`,
        text: [
          "New HostingQr contact request:",
          "",
          `Name: ${name}`,
          `Email: ${email}`,
          `Selected plan: ${plan || "Not selected"}`,
          `Billing cycle: ${billingCycle || "Not selected"}`,
          `Needs multiple languages: ${needsLanguages ? "Yes" : "No"}`,
          `Languages: ${needsLanguages ? languages : "Not requested"}`,
          `Uploaded files: ${attachments.length}`,
          attachments.length > 0
            ? `File names: ${attachments.map((file) => file.filename).join(", ")}`
            : "File names: None",
          "",
          "Message:",
          message,
        ].join("\n"),
        attachments,
        disableFileAccess: true,
        disableUrlAccess: true,
      });

      return {
        success: true,
        message:
          "We received your request and will be contacting you shortly. Watch for an email from us.",
      };
    } catch (error) {
      console.error("Contact form email error:", error);
      return fail(500, {
        success: false,
        message: "We could not send your request right now. Please try again.",
      });
    }
  },
};

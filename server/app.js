import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signAdminToken,
  verifyPassword,
} from "./auth.js";
import { ensureDbReady, execute, getDbMode, queryAll, queryOne } from "./db.js";
import {
  deleteStoredFile,
  getLocalFilePathFromUrl,
  getStorageMode,
  uploadFile,
} from "./storage.js";

const app = express();

const SKILL_CATEGORIES = [
  "Frontend Development",
  "Backend Development",
  "Database",
  "Programming Languages",
  "Tools and Technologies",
];

const PROJECT_CATEGORIES = ["Web", "Mobile"];

app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map((s) => s.trim()) : true,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

const uploadsDir = path.resolve(process.cwd(), "uploads");
if (fs.existsSync(uploadsDir)) {
  app.use("/uploads", express.static(uploadsDir));
}

// Ensure DB tables & seed exist before any API request (essential for Vercel serverless)
app.use("/api", async (_req, res, next) => {
  if (_req.method === "POST" && _req.path === "/contact") return next();
  try {
    await ensureDbReady();
    // Dynamically serve uploads directory in local dev if created after boot
    return next();
  } catch (err) {
    console.error("[db] Initialization failed:", err);
    return res.status(500).json({ error: "Database connection failed." });
  }
});

// Ensure /uploads works even if created after boot in local mode
app.use("/uploads", (req, res, next) => {
  express.static(uploadsDir)(req, res, next);
});

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, WebP, and GIF images are allowed (max 5MB)."));
    }
  },
});

const cvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOC, and DOCX files are allowed for CV uploads (max 10MB)."));
    }
  },
});

function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw.filter(Boolean).map(String);
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(Boolean).map(String) : [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

function toBool(val) {
  return val === true || val === 1 || val === "1" || val === "true";
}

function isValidOptionalUrl(url) {
  if (!url || !url.trim()) return true;
  if (url.startsWith("/uploads/")) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function formatProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name || "Nahom Eshetu",
    title: row.title || "Full-Stack Developer",
    availability_text: row.availability_text || "OPEN TO OPPORTUNITIES",
    is_available: toBool(row.is_available),
    location: row.location || "",
    hero_intro: row.hero_intro || "",
    bio: row.bio || "",
    education: row.education || "",
    interests: row.interests || "",
    career_goals: row.career_goals || "",
    years_experience: row.years_experience || "1+",
    completed_projects_override:
      row.completed_projects_override !== null && row.completed_projects_override !== undefined
        ? Number(row.completed_projects_override)
        : null,
    profile_photo_url: row.profile_photo_url || "",
    cv_url: row.cv_url || "",
    cv_filename: row.cv_filename || "",
    cv_updated_at: row.cv_updated_at || "",
    email: row.email || "",
    whatsapp: row.whatsapp || "",
    github_url: row.github_url || "",
    linkedin_url: row.linkedin_url || "",
    updated_at: row.updated_at || "",
  };
}

function formatProject(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category || "Web",
    description: row.description || "",
    image_url: row.image_url || "",
    technologies: parseJsonArray(row.technologies),
    live_url: row.live_url || "",
    github_url: row.github_url || "",
    is_featured: toBool(row.is_featured),
    display_order: Number(row.display_order || 0),
    created_at: row.created_at,
  };
}

function formatExperience(row) {
  return {
    id: row.id,
    organization: row.organization,
    position: row.position,
    employment_type: row.employment_type || "Full-time",
    start_date: row.start_date,
    end_date: row.end_date || "",
    is_current: toBool(row.is_current),
    description: row.description || "",
    responsibilities: parseJsonArray(row.responsibilities),
    technologies: parseJsonArray(row.technologies),
    display_order: Number(row.display_order || 0),
    created_at: row.created_at,
  };
}

function formatSkill(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    icon: row.icon || "code",
    proficiency: Number(row.proficiency ?? 80),
    level_label: row.level_label || "Proficient",
    display_order: Number(row.display_order || 0),
    created_at: row.created_at,
  };
}

function formatCertificate(row) {
  return {
    id: row.id,
    title: row.title,
    issuer: row.issuer,
    issue_date: row.issue_date || "",
    credential_url: row.credential_url || "",
    image_url: row.image_url || "",
    display_order: Number(row.display_order || 0),
    created_at: row.created_at,
  };
}

function formatMessage(row) {
  return {
    id: row.id,
    sender_name: row.sender_name,
    sender_email: row.sender_email,
    subject: row.subject || "",
    message: row.message,
    is_read: toBool(row.is_read),
    created_at: row.created_at,
  };
}

// ---------------- PUBLIC ROUTES ----------------

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    dbMode: getDbMode(),
    storageMode: getStorageMode(),
  });
});

app.get("/api/portfolio", async (_req, res) => {
  try {
    const [profileRow, expRows, skillRows, projectRows, certRows] = await Promise.all([
      queryOne("SELECT * FROM portfolio_profile WHERE id = 1"),
      queryAll("SELECT * FROM experiences ORDER BY display_order ASC, id DESC"),
      queryAll("SELECT * FROM skills ORDER BY display_order ASC, id ASC"),
      queryAll("SELECT * FROM projects ORDER BY display_order ASC, id DESC"),
      queryAll("SELECT * FROM certificates ORDER BY display_order ASC, id DESC"),
    ]);

    const profile = formatProfile(profileRow);
    const projects = projectRows.map(formatProject);
    const experiences = expRows.map(formatExperience);
    const skills = skillRows.map(formatSkill);
    const certificates = certRows.map(formatCertificate);

    res.json({
      profile,
      experiences,
      skills,
      projects,
      certificates,
      stats: {
        totalProjects:
          profile?.completed_projects_override !== null
            ? profile.completed_projects_override
            : projects.length,
        yearsExperience: profile?.years_experience || "1+",
        totalSkills: skills.length,
        totalCertificates: certificates.length,
        totalExperiences: experiences.length,
      },
    });
  } catch (err) {
    console.error("[portfolio] GET error:", err);
    res.status(500).json({ error: "Failed to load portfolio data." });
  }
});

app.get("/api/cv/download", async (_req, res) => {
  try {
    const profileRow = await queryOne("SELECT cv_url, cv_filename FROM portfolio_profile WHERE id = 1");
    if (!profileRow?.cv_url) {
      return res.status(404).json({ error: "CV has not been uploaded yet." });
    }
    const cvUrl = profileRow.cv_url;
    const filename = profileRow.cv_filename || "Nahom-Eshetu-CV.pdf";

    if (cvUrl.startsWith("/uploads/")) {
      const localPath = getLocalFilePathFromUrl(cvUrl);
      if (!localPath || !fs.existsSync(localPath)) {
        return res.status(404).json({ error: "CV file could not be found on server." });
      }
      return res.download(localPath, filename);
    }

    const separator = cvUrl.includes("?") ? "&" : "?";
    return res.redirect(`${cvUrl}${separator}download=${encodeURIComponent(filename)}`);
  } catch (err) {
    console.error("[cv] download error:", err);
    return res.status(500).json({ error: "Failed to download CV." });
  }
});

app.post("/api/contact", async (req, res) => {
  const senderName = String(req.body?.name || "").trim();
  const senderEmail = String(req.body?.email || "").trim();
  const subject = String(req.body?.subject || "").trim();
  const message = String(req.body?.message || "").trim();
  const honeypot = String(req.body?.website || "").trim();

  if (honeypot) {
    return res.status(400).json({ error: "Unable to send your message." });
  }
  if (senderName.length < 2 || senderName.length > 100) {
    return res.status(400).json({ error: "Please enter a name between 2 and 100 characters." });
  }
  if (senderEmail.length > 254 || !isValidEmail(senderEmail)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (subject.length > 160) {
    return res.status(400).json({ error: "Subject must be 160 characters or fewer." });
  }
  if (message.length < 10 || message.length > 5000) {
    return res.status(400).json({ error: "Please write a message between 10 and 5000 characters." });
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID?.trim();
  const templateId = process.env.EMAILJS_TEMPLATE_ID?.trim();
  const publicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();
  const missingEmailJsConfig = [
    ["EMAILJS_SERVICE_ID", serviceId],
    ["EMAILJS_TEMPLATE_ID", templateId],
    ["EMAILJS_PUBLIC_KEY", publicKey],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missingEmailJsConfig.length) {
    console.error("[contact] Missing EmailJS configuration:", missingEmailJsConfig);
    return res.status(503).json({
      error: "The contact email service is not configured. Please contact me by email instead.",
      code: "EMAILJS_CONFIG_MISSING",
    });
  }

  const payload = {
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    template_params: {
      to_email: process.env.CONTACT_EMAIL?.trim() || "nahomeshetu674@gmail.com",
      from_name: senderName,
      from_email: senderEmail,
      reply_to: senderEmail,
      subject,
      message,
    },
  };
  const privateKey = process.env.EMAILJS_PRIVATE_KEY?.trim();
  if (privateKey) payload.accessToken = privateKey;

  const configuredOrigins = process.env.CLIENT_URL?.split(",").map((origin) => origin.trim()) || [];
  const requestOrigin = String(req.get("origin") || "").trim();
  const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const productionOrigin = productionUrl
    ? `${productionUrl.startsWith("http") ? "" : "https://"}${productionUrl}`
    : null;
  const emailJsOrigin = configuredOrigins.includes(requestOrigin)
    ? requestOrigin
    : productionOrigin ||
      configuredOrigins.find((origin) => origin.startsWith("https://")) ||
      "https://nahom-portfolio-sjm4.vercel.app";

  let emailResponse;
  try {
    console.info("[contact] Sending contact message to EmailJS.");
    emailResponse = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: emailJsOrigin },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
  } catch (err) {
    console.error("[contact] EmailJS transport failed.", {
      name: err instanceof Error ? err.name : "UnknownError",
    });
    return res.status(502).json({
      error: "Unable to deliver your message right now. Please try again later.",
      code: "EMAILJS_TRANSPORT_FAILED",
    });
  }

  if (!emailResponse.ok) {
    let responseText = "";
    try {
      responseText = await emailResponse.text();
    } catch (err) {
      console.error("[contact] Could not read the EmailJS rejection response.", {
        name: err instanceof Error ? err.name : "UnknownError",
      });
    }

    const responseSummary = responseText.toLowerCase();
    let errorCode = `EMAILJS_HTTP_${emailResponse.status}`;
    if (/\b(origin|domain|referer|referrer)\b/.test(responseSummary)) {
      errorCode = "EMAILJS_ORIGIN_RESTRICTED";
    } else if (/(public key|private key|access.?token|unauthori[sz]ed|user.?id|credential)/.test(responseSummary)) {
      errorCode = "EMAILJS_AUTH_REJECTED";
    } else if (/\b(template|service)\b/.test(responseSummary)) {
      errorCode = "EMAILJS_RESOURCE_REJECTED";
    }
    console.error("[contact] EmailJS rejected the message.", {
      status: emailResponse.status,
      code: errorCode,
    });
    return res.status(502).json({
      error: "Unable to deliver your message right now. Please try again later.",
      code: errorCode,
    });
  }
  console.info("[contact] EmailJS accepted the contact message.");

  try {
    await ensureDbReady();
    await execute(
      "INSERT INTO contact_messages (sender_name, sender_email, subject, message) VALUES ($1, $2, $3, $4)",
      [senderName, senderEmail, subject, message]
    );
    return res.status(201).json({
      ok: true,
      message: "Message sent successfully!",
    });
  } catch (err) {
    console.error("[contact] Email delivered, but inbox archival failed.", {
      name: err instanceof Error ? err.name : "UnknownError",
    });
    return res.status(201).json({
      ok: true,
      message: "Message sent successfully!",
      warning: "It could not be saved to the admin inbox.",
    });
  }
});

// ---------------- AUTH ROUTES ----------------

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const admin = await queryOne("SELECT id, email, password_hash FROM admin_users WHERE email = $1", [
      email,
    ]);
    if (!admin || !verifyPassword(password, admin.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = signAdminToken(admin);
    setAuthCookie(res, token);
    return res.json({
      admin: { id: admin.id, email: admin.email },
    });
  } catch (err) {
    console.error("[auth] login error:", err);
    return res.status(500).json({ error: "Login failed. Please try again." });
  }
});

app.post("/api/auth/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ admin: req.admin });
});

// ---------------- ADMIN PROTECTED ROUTES ----------------

app.get("/api/admin/dashboard", requireAuth, async (_req, res) => {
  try {
    const [projRow, skillRow, certRow, expRow, msgTotalRow, msgUnreadRow, profileRow] =
      await Promise.all([
        queryOne("SELECT COUNT(*) AS count FROM projects"),
        queryOne("SELECT COUNT(*) AS count FROM skills"),
        queryOne("SELECT COUNT(*) AS count FROM certificates"),
        queryOne("SELECT COUNT(*) AS count FROM experiences"),
        queryOne("SELECT COUNT(*) AS count FROM contact_messages"),
        queryOne("SELECT COUNT(*) AS count FROM contact_messages WHERE is_read = $1", [false]),
        queryOne("SELECT cv_url, cv_filename, cv_updated_at FROM portfolio_profile WHERE id = 1"),
      ]);

    res.json({
      counts: {
        projects: Number(projRow?.count || 0),
        skills: Number(skillRow?.count || 0),
        certificates: Number(certRow?.count || 0),
        experiences: Number(expRow?.count || 0),
        messages: Number(msgTotalRow?.count || 0),
        unreadMessages: Number(msgUnreadRow?.count || 0),
      },
      cv: {
        hasCv: Boolean(profileRow?.cv_url),
        filename: profileRow?.cv_filename || "",
        updatedAt: profileRow?.cv_updated_at || "",
      },
      system: {
        dbMode: getDbMode(),
        storageMode: getStorageMode(),
      },
    });
  } catch (err) {
    console.error("[admin] dashboard error:", err);
    res.status(500).json({ error: "Failed to load dashboard metrics." });
  }
});

app.put("/api/admin/profile", requireAuth, async (req, res) => {
  try {
    const existing = await queryOne("SELECT * FROM portfolio_profile WHERE id = 1");
    if (!existing) {
      return res.status(404).json({ error: "Profile record not found." });
    }

    const name = String(req.body?.name ?? existing.name).trim();
    const title = String(req.body?.title ?? existing.title).trim();
    if (!name || !title) {
      return res.status(400).json({ error: "Name and professional title are required." });
    }

    const email = String(req.body?.email ?? existing.email ?? "").trim();
    if (email && !isValidEmail(email)) {
      return res.status(400).json({ error: "Please enter a valid contact email." });
    }

    const githubUrl = String(req.body?.github_url ?? existing.github_url ?? "").trim();
    const linkedinUrl = String(req.body?.linkedin_url ?? existing.linkedin_url ?? "").trim();
    const profilePhotoUrl = String(
      req.body?.profile_photo_url ?? existing.profile_photo_url ?? ""
    ).trim();

    if (!isValidOptionalUrl(githubUrl) || !isValidOptionalUrl(linkedinUrl) || !isValidOptionalUrl(profilePhotoUrl)) {
      return res.status(400).json({ error: "One or more URLs are invalid (must start with http:// or https://)." });
    }

    if (
      existing.profile_photo_url &&
      profilePhotoUrl !== existing.profile_photo_url
    ) {
      await deleteStoredFile(existing.profile_photo_url, "media");
    }

    const overrideRaw = req.body?.completed_projects_override;
    let completedProjectsOverride;
    if (overrideRaw === undefined) {
      completedProjectsOverride = existing.completed_projects_override ?? null;
    } else if (overrideRaw === "" || overrideRaw === null) {
      completedProjectsOverride = null;
    } else {
      completedProjectsOverride = Number.isFinite(Number(overrideRaw))
        ? Number(overrideRaw)
        : null;
    }

    await execute(
      `UPDATE portfolio_profile SET
        name = $1,
        title = $2,
        availability_text = $3,
        is_available = $4,
        location = $5,
        hero_intro = $6,
        bio = $7,
        education = $8,
        interests = $9,
        career_goals = $10,
        years_experience = $11,
        completed_projects_override = $12,
        profile_photo_url = $13,
        email = $14,
        whatsapp = $15,
        github_url = $16,
        linkedin_url = $17,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = 1`,
      [
        name,
        title,
        String(req.body?.availability_text ?? existing.availability_text ?? "").trim(),
        req.body?.is_available !== undefined ? Boolean(req.body.is_available) : toBool(existing.is_available),
        String(req.body?.location ?? existing.location ?? "").trim(),
        String(req.body?.hero_intro ?? existing.hero_intro ?? "").trim(),
        String(req.body?.bio ?? existing.bio ?? "").trim(),
        String(req.body?.education ?? existing.education ?? "").trim(),
        String(req.body?.interests ?? existing.interests ?? "").trim(),
        String(req.body?.career_goals ?? existing.career_goals ?? "").trim(),
        String(req.body?.years_experience ?? existing.years_experience ?? "1+").trim(),
        completedProjectsOverride,
        profilePhotoUrl,
        email,
        String(req.body?.whatsapp ?? existing.whatsapp ?? "").trim(),
        githubUrl,
        linkedinUrl,
      ]
    );

    const updated = await queryOne("SELECT * FROM portfolio_profile WHERE id = 1");
    return res.json({ profile: formatProfile(updated) });
  } catch (err) {
    console.error("[admin] profile PUT error:", err);
    return res.status(500).json({ error: "Failed to update profile." });
  }
});

app.post("/api/admin/upload/image", requireAuth, (req, res) => {
  imageUpload.single("file")(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ error: uploadErr.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided." });
    }
    try {
      const folder = String(req.body?.folder || "general").replace(/[^a-z0-9-_]/gi, "") || "general";
      const result = await uploadFile(req.file, "media", folder);
      return res.status(201).json(result);
    } catch (err) {
      console.error("[admin] image upload error:", err);
      return res.status(500).json({ error: err.message || "Image upload failed." });
    }
  });
});

app.post("/api/admin/cv", requireAuth, (req, res) => {
  cvUpload.single("file")(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ error: uploadErr.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No CV file provided." });
    }
    try {
      const existing = await queryOne("SELECT cv_url FROM portfolio_profile WHERE id = 1");
      const uploaded = await uploadFile(req.file, "cv", "resume");
      const nowIso = new Date().toISOString();

      await execute(
        `UPDATE portfolio_profile SET cv_url = $1, cv_filename = $2, cv_updated_at = $3, updated_at = CURRENT_TIMESTAMP WHERE id = 1`,
        [uploaded.url, uploaded.filename, nowIso]
      );

      if (existing?.cv_url) {
        await deleteStoredFile(existing.cv_url, "cv");
      }

      const updated = await queryOne("SELECT * FROM portfolio_profile WHERE id = 1");
      return res.status(201).json({ profile: formatProfile(updated) });
    } catch (err) {
      console.error("[admin] CV upload error:", err);
      return res.status(500).json({ error: err.message || "CV upload failed." });
    }
  });
});

app.delete("/api/admin/cv", requireAuth, async (_req, res) => {
  try {
    const existing = await queryOne("SELECT cv_url FROM portfolio_profile WHERE id = 1");
    if (existing?.cv_url) {
      await deleteStoredFile(existing.cv_url, "cv");
    }
    await execute(
      `UPDATE portfolio_profile SET cv_url = '', cv_filename = '', cv_updated_at = '', updated_at = CURRENT_TIMESTAMP WHERE id = 1`
    );
    const updated = await queryOne("SELECT * FROM portfolio_profile WHERE id = 1");
    return res.json({ profile: formatProfile(updated) });
  } catch (err) {
    console.error("[admin] CV delete error:", err);
    return res.status(500).json({ error: "Failed to delete CV." });
  }
});

// ---------------- PROJECTS CRUD ----------------

app.get("/api/admin/projects", requireAuth, async (_req, res) => {
  const rows = await queryAll("SELECT * FROM projects ORDER BY display_order ASC, id DESC");
  res.json({ projects: rows.map(formatProject) });
});

app.post("/api/admin/projects", requireAuth, async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim();
    const category = PROJECT_CATEGORIES.includes(req.body?.category) ? req.body.category : "Web";
    const description = String(req.body?.description || "").trim();
    const imageUrl = String(req.body?.image_url || "").trim();
    const liveUrl = String(req.body?.live_url || "").trim();
    const githubUrl = String(req.body?.github_url || "").trim();
    const technologies = parseJsonArray(req.body?.technologies);
    const isFeatured = Boolean(req.body?.is_featured);
    const displayOrder = Number(req.body?.display_order || 0);

    if (!title) {
      return res.status(400).json({ error: "Project title is required." });
    }
    if (!isValidOptionalUrl(imageUrl) || !isValidOptionalUrl(liveUrl) || !isValidOptionalUrl(githubUrl)) {
      return res.status(400).json({ error: "One or more project URLs are invalid." });
    }

    const result = await execute(
      `INSERT INTO projects (title, category, description, image_url, technologies, live_url, github_url, is_featured, display_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [
        title,
        category,
        description,
        imageUrl,
        JSON.stringify(technologies),
        liveUrl,
        githubUrl,
        isFeatured,
        displayOrder,
      ]
    );
    return res.status(201).json({ project: formatProject(result.rows[0]) });
  } catch (err) {
    console.error("[admin] project POST error:", err);
    return res.status(500).json({ error: "Failed to create project." });
  }
});

app.put("/api/admin/projects/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne("SELECT * FROM projects WHERE id = $1", [id]);
    if (!existing) {
      return res.status(404).json({ error: "Project not found." });
    }

    const title = String(req.body?.title ?? existing.title).trim();
    if (!title) {
      return res.status(400).json({ error: "Project title is required." });
    }
    const category = PROJECT_CATEGORIES.includes(req.body?.category)
      ? req.body.category
      : existing.category || "Web";
    const imageUrl = String(req.body?.image_url ?? existing.image_url ?? "").trim();
    const liveUrl = String(req.body?.live_url ?? existing.live_url ?? "").trim();
    const githubUrl = String(req.body?.github_url ?? existing.github_url ?? "").trim();

    if (!isValidOptionalUrl(imageUrl) || !isValidOptionalUrl(liveUrl) || !isValidOptionalUrl(githubUrl)) {
      return res.status(400).json({ error: "One or more project URLs are invalid." });
    }

    if (existing.image_url && imageUrl !== existing.image_url) {
      await deleteStoredFile(existing.image_url, "media");
    }

    const technologies =
      req.body?.technologies !== undefined
        ? parseJsonArray(req.body.technologies)
        : parseJsonArray(existing.technologies);

    const result = await execute(
      `UPDATE projects SET
        title = $1,
        category = $2,
        description = $3,
        image_url = $4,
        technologies = $5,
        live_url = $6,
        github_url = $7,
        is_featured = $8,
        display_order = $9
       WHERE id = $10 RETURNING *`,
      [
        title,
        category,
        String(req.body?.description ?? existing.description ?? "").trim(),
        imageUrl,
        JSON.stringify(technologies),
        liveUrl,
        githubUrl,
        req.body?.is_featured !== undefined ? Boolean(req.body.is_featured) : toBool(existing.is_featured),
        req.body?.display_order !== undefined ? Number(req.body.display_order) : Number(existing.display_order || 0),
        id,
      ]
    );
    return res.json({ project: formatProject(result.rows[0]) });
  } catch (err) {
    console.error("[admin] project PUT error:", err);
    return res.status(500).json({ error: "Failed to update project." });
  }
});

app.delete("/api/admin/projects/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne("SELECT * FROM projects WHERE id = $1", [id]);
    if (!existing) {
      return res.status(404).json({ error: "Project not found." });
    }
    if (existing.image_url) {
      await deleteStoredFile(existing.image_url, "media");
    }
    await execute("DELETE FROM projects WHERE id = $1", [id]);
    return res.json({ ok: true });
  } catch (err) {
    console.error("[admin] project DELETE error:", err);
    return res.status(500).json({ error: "Failed to delete project." });
  }
});

// ---------------- SKILLS CRUD ----------------

app.get("/api/admin/skills", requireAuth, async (_req, res) => {
  const rows = await queryAll("SELECT * FROM skills ORDER BY display_order ASC, id ASC");
  res.json({ skills: rows.map(formatSkill) });
});

app.post("/api/admin/skills", requireAuth, async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const category = String(req.body?.category || "").trim();
    const icon = String(req.body?.icon || "code").trim();
    const proficiency = Math.min(100, Math.max(1, Number(req.body?.proficiency ?? 80)));
    const levelLabel = String(req.body?.level_label || "Proficient").trim();
    const displayOrder = Number(req.body?.display_order || 0);

    if (!name) {
      return res.status(400).json({ error: "Skill name is required." });
    }
    if (!SKILL_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: "Please select a valid skill category." });
    }

    const result = await execute(
      `INSERT INTO skills (name, category, icon, proficiency, level_label, display_order)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, category, icon, proficiency, levelLabel, displayOrder]
    );
    return res.status(201).json({ skill: formatSkill(result.rows[0]) });
  } catch (err) {
    console.error("[admin] skill POST error:", err);
    return res.status(500).json({ error: "Failed to create skill." });
  }
});

app.put("/api/admin/skills/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne("SELECT * FROM skills WHERE id = $1", [id]);
    if (!existing) {
      return res.status(404).json({ error: "Skill not found." });
    }

    const name = String(req.body?.name ?? existing.name).trim();
    const category = String(req.body?.category ?? existing.category).trim();
    if (!name) {
      return res.status(400).json({ error: "Skill name is required." });
    }
    if (!SKILL_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: "Please select a valid skill category." });
    }

    const proficiency = Math.min(
      100,
      Math.max(1, Number(req.body?.proficiency ?? existing.proficiency ?? 80))
    );

    const result = await execute(
      `UPDATE skills SET name = $1, category = $2, icon = $3, proficiency = $4, level_label = $5, display_order = $6
       WHERE id = $7 RETURNING *`,
      [
        name,
        category,
        String(req.body?.icon ?? existing.icon ?? "code").trim(),
        proficiency,
        String(req.body?.level_label ?? existing.level_label ?? "Proficient").trim(),
        req.body?.display_order !== undefined ? Number(req.body.display_order) : Number(existing.display_order || 0),
        id,
      ]
    );
    return res.json({ skill: formatSkill(result.rows[0]) });
  } catch (err) {
    console.error("[admin] skill PUT error:", err);
    return res.status(500).json({ error: "Failed to update skill." });
  }
});

app.delete("/api/admin/skills/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await execute("DELETE FROM skills WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Skill not found." });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error("[admin] skill DELETE error:", err);
    return res.status(500).json({ error: "Failed to delete skill." });
  }
});

// ---------------- EXPERIENCE CRUD ----------------

app.get("/api/admin/experiences", requireAuth, async (_req, res) => {
  const rows = await queryAll("SELECT * FROM experiences ORDER BY display_order ASC, id DESC");
  res.json({ experiences: rows.map(formatExperience) });
});

app.post("/api/admin/experiences", requireAuth, async (req, res) => {
  try {
    const organization = String(req.body?.organization || "").trim();
    const position = String(req.body?.position || "").trim();
    const employmentType = String(req.body?.employment_type || "Full-time").trim();
    const startDate = String(req.body?.start_date || "").trim();
    const isCurrent = Boolean(req.body?.is_current);
    const endDate = isCurrent ? "Present" : String(req.body?.end_date || "").trim();
    const description = String(req.body?.description || "").trim();
    const responsibilities = parseJsonArray(req.body?.responsibilities);
    const technologies = parseJsonArray(req.body?.technologies);
    const displayOrder = Number(req.body?.display_order || 0);

    if (!organization || !position || !startDate) {
      return res.status(400).json({
        error: "Organization, position, and start date are required.",
      });
    }

    const result = await execute(
      `INSERT INTO experiences (
        organization, position, employment_type, start_date, end_date, is_current,
        description, responsibilities, technologies, display_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [
        organization,
        position,
        employmentType,
        startDate,
        endDate,
        isCurrent,
        description,
        JSON.stringify(responsibilities),
        JSON.stringify(technologies),
        displayOrder,
      ]
    );
    return res.status(201).json({ experience: formatExperience(result.rows[0]) });
  } catch (err) {
    console.error("[admin] experience POST error:", err);
    return res.status(500).json({ error: "Failed to create experience record." });
  }
});

app.put("/api/admin/experiences/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne("SELECT * FROM experiences WHERE id = $1", [id]);
    if (!existing) {
      return res.status(404).json({ error: "Experience record not found." });
    }

    const organization = String(req.body?.organization ?? existing.organization).trim();
    const position = String(req.body?.position ?? existing.position).trim();
    const startDate = String(req.body?.start_date ?? existing.start_date).trim();
    if (!organization || !position || !startDate) {
      return res.status(400).json({
        error: "Organization, position, and start date are required.",
      });
    }

    const isCurrent =
      req.body?.is_current !== undefined ? Boolean(req.body.is_current) : toBool(existing.is_current);
    const endDate = isCurrent
      ? "Present"
      : String(req.body?.end_date ?? existing.end_date ?? "").trim();

    const responsibilities =
      req.body?.responsibilities !== undefined
        ? parseJsonArray(req.body.responsibilities)
        : parseJsonArray(existing.responsibilities);
    const technologies =
      req.body?.technologies !== undefined
        ? parseJsonArray(req.body.technologies)
        : parseJsonArray(existing.technologies);

    const result = await execute(
      `UPDATE experiences SET
        organization = $1,
        position = $2,
        employment_type = $3,
        start_date = $4,
        end_date = $5,
        is_current = $6,
        description = $7,
        responsibilities = $8,
        technologies = $9,
        display_order = $10
       WHERE id = $11 RETURNING *`,
      [
        organization,
        position,
        String(req.body?.employment_type ?? existing.employment_type ?? "Full-time").trim(),
        startDate,
        endDate,
        isCurrent,
        String(req.body?.description ?? existing.description ?? "").trim(),
        JSON.stringify(responsibilities),
        JSON.stringify(technologies),
        req.body?.display_order !== undefined ? Number(req.body.display_order) : Number(existing.display_order || 0),
        id,
      ]
    );
    return res.json({ experience: formatExperience(result.rows[0]) });
  } catch (err) {
    console.error("[admin] experience PUT error:", err);
    return res.status(500).json({ error: "Failed to update experience record." });
  }
});

app.delete("/api/admin/experiences/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await execute("DELETE FROM experiences WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Experience record not found." });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error("[admin] experience DELETE error:", err);
    return res.status(500).json({ error: "Failed to delete experience record." });
  }
});

// ---------------- CERTIFICATES CRUD ----------------

app.get("/api/admin/certificates", requireAuth, async (_req, res) => {
  const rows = await queryAll("SELECT * FROM certificates ORDER BY display_order ASC, id DESC");
  res.json({ certificates: rows.map(formatCertificate) });
});

app.post("/api/admin/certificates", requireAuth, async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim();
    const issuer = String(req.body?.issuer || "").trim();
    const issueDate = String(req.body?.issue_date || "").trim();
    const credentialUrl = String(req.body?.credential_url || "").trim();
    const imageUrl = String(req.body?.image_url || "").trim();
    const displayOrder = Number(req.body?.display_order || 0);

    if (!title || !issuer) {
      return res.status(400).json({ error: "Certificate title and issuing organization are required." });
    }
    if (!isValidOptionalUrl(credentialUrl) || !isValidOptionalUrl(imageUrl)) {
      return res.status(400).json({ error: "Invalid certificate URL." });
    }

    const result = await execute(
      `INSERT INTO certificates (title, issuer, issue_date, credential_url, image_url, display_order)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, issuer, issueDate, credentialUrl, imageUrl, displayOrder]
    );
    return res.status(201).json({ certificate: formatCertificate(result.rows[0]) });
  } catch (err) {
    console.error("[admin] certificate POST error:", err);
    return res.status(500).json({ error: "Failed to create certificate." });
  }
});

app.put("/api/admin/certificates/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne("SELECT * FROM certificates WHERE id = $1", [id]);
    if (!existing) {
      return res.status(404).json({ error: "Certificate not found." });
    }

    const title = String(req.body?.title ?? existing.title).trim();
    const issuer = String(req.body?.issuer ?? existing.issuer).trim();
    const credentialUrl = String(req.body?.credential_url ?? existing.credential_url ?? "").trim();
    const imageUrl = String(req.body?.image_url ?? existing.image_url ?? "").trim();

    if (!title || !issuer) {
      return res.status(400).json({ error: "Certificate title and issuing organization are required." });
    }
    if (!isValidOptionalUrl(credentialUrl) || !isValidOptionalUrl(imageUrl)) {
      return res.status(400).json({ error: "Invalid certificate URL." });
    }

    if (existing.image_url && imageUrl !== existing.image_url) {
      await deleteStoredFile(existing.image_url, "media");
    }

    const result = await execute(
      `UPDATE certificates SET title = $1, issuer = $2, issue_date = $3, credential_url = $4, image_url = $5, display_order = $6
       WHERE id = $7 RETURNING *`,
      [
        title,
        issuer,
        String(req.body?.issue_date ?? existing.issue_date ?? "").trim(),
        credentialUrl,
        imageUrl,
        req.body?.display_order !== undefined ? Number(req.body.display_order) : Number(existing.display_order || 0),
        id,
      ]
    );
    return res.json({ certificate: formatCertificate(result.rows[0]) });
  } catch (err) {
    console.error("[admin] certificate PUT error:", err);
    return res.status(500).json({ error: "Failed to update certificate." });
  }
});

app.delete("/api/admin/certificates/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne("SELECT * FROM certificates WHERE id = $1", [id]);
    if (!existing) {
      return res.status(404).json({ error: "Certificate not found." });
    }
    if (existing.image_url) {
      await deleteStoredFile(existing.image_url, "media");
    }
    await execute("DELETE FROM certificates WHERE id = $1", [id]);
    return res.json({ ok: true });
  } catch (err) {
    console.error("[admin] certificate DELETE error:", err);
    return res.status(500).json({ error: "Failed to delete certificate." });
  }
});

// ---------------- CONTACT MESSAGES ----------------

app.get("/api/admin/messages", requireAuth, async (_req, res) => {
  const rows = await queryAll("SELECT * FROM contact_messages ORDER BY id DESC");
  res.json({ messages: rows.map(formatMessage) });
});

app.patch("/api/admin/messages/:id/read", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const isRead = req.body?.is_read !== undefined ? Boolean(req.body.is_read) : true;
    const result = await execute("UPDATE contact_messages SET is_read = $1 WHERE id = $2 RETURNING *", [
      isRead,
      id,
    ]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Message not found." });
    }
    return res.json({ message: formatMessage(result.rows[0]) });
  } catch (err) {
    console.error("[admin] message PATCH error:", err);
    return res.status(500).json({ error: "Failed to update message." });
  }
});

app.delete("/api/admin/messages/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await execute("DELETE FROM contact_messages WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Message not found." });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error("[admin] message DELETE error:", err);
    return res.status(500).json({ error: "Failed to delete message." });
  }
});

export default app;

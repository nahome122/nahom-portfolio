import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { hashPassword } from "./auth.js";

const { Pool } = pg;

let pgPool = null;
let sqliteDb = null;
let initPromise = null;

export function getDbMode() {
  return process.env.DATABASE_URL?.trim() ? "postgresql" : "sqlite";
}

function toSqliteSql(sql) {
  return sql.replace(/\$\d+/g, "?");
}

function normalizeParamForSqlite(val) {
  if (val === undefined) return null;
  if (typeof val === "boolean") return val ? 1 : 0;
  return val;
}

async function getPgPool() {
  if (!pgPool) {
    const connStr = process.env.DATABASE_URL.trim();
    const isLocal = connStr.includes("localhost") || connStr.includes("127.0.0.1");
    pgPool = new Pool({
      connectionString: connStr,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return pgPool;
}

async function getSqliteDb() {
  if (!sqliteDb) {
    const { DatabaseSync } = await import("node:sqlite");
    const dataDir = path.resolve(process.cwd(), "data");
    fs.mkdirSync(dataDir, { recursive: true });
    sqliteDb = new DatabaseSync(path.join(dataDir, "portfolio.db"));
    sqliteDb.exec("PRAGMA journal_mode = WAL;");
  }
  return sqliteDb;
}

export async function queryAll(sql, params = []) {
  if (getDbMode() === "postgresql") {
    const pool = await getPgPool();
    const res = await pool.query(sql, params);
    return res.rows;
  }
  const db = await getSqliteDb();
  const stmt = db.prepare(toSqliteSql(sql));
  return stmt.all(...params.map(normalizeParamForSqlite));
}

export async function queryOne(sql, params = []) {
  const rows = await queryAll(sql, params);
  return rows[0] || null;
}

export async function execute(sql, params = []) {
  if (getDbMode() === "postgresql") {
    const pool = await getPgPool();
    const res = await pool.query(sql, params);
    return {
      rowCount: res.rowCount ?? 0,
      rows: res.rows ?? [],
    };
  }
  const db = await getSqliteDb();
  const sqliteSql = toSqliteSql(sql);
  const normalized = params.map(normalizeParamForSqlite);
  if (/RETURNING\s+/i.test(sqliteSql)) {
    const stmt = db.prepare(sqliteSql);
    const rows = stmt.all(...normalized);
    return { rowCount: rows.length, rows };
  }
  const stmt = db.prepare(sqliteSql);
  const info = stmt.run(...normalized);
  return {
    rowCount: Number(info.changes ?? 0),
    lastInsertRowid: Number(info.lastInsertRowid ?? 0),
    rows: [],
  };
}

async function createPostgresTables() {
  const pool = await getPgPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS portfolio_profile (
      id INTEGER PRIMARY KEY DEFAULT 1,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      availability_text TEXT DEFAULT 'OPEN TO OPPORTUNITIES',
      is_available BOOLEAN DEFAULT TRUE,
      location TEXT DEFAULT 'Ethiopia',
      hero_intro TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      education TEXT DEFAULT '',
      interests TEXT DEFAULT '',
      career_goals TEXT DEFAULT '',
      years_experience TEXT DEFAULT '1+',
      completed_projects_override INTEGER,
      profile_photo_url TEXT DEFAULT '',
      cv_url TEXT DEFAULT '',
      cv_filename TEXT DEFAULT '',
      cv_updated_at TEXT DEFAULT '',
      email TEXT DEFAULT '',
      whatsapp TEXT DEFAULT '',
      github_url TEXT DEFAULT '',
      linkedin_url TEXT DEFAULT '',
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id SERIAL PRIMARY KEY,
      organization TEXT NOT NULL,
      position TEXT NOT NULL,
      employment_type TEXT NOT NULL DEFAULT 'Full-time',
      start_date TEXT NOT NULL,
      end_date TEXT DEFAULT '',
      is_current BOOLEAN DEFAULT FALSE,
      description TEXT DEFAULT '',
      responsibilities TEXT DEFAULT '[]',
      technologies TEXT DEFAULT '[]',
      display_order INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS skills (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      icon TEXT DEFAULT 'code',
      proficiency INTEGER DEFAULT 80,
      level_label TEXT DEFAULT 'Proficient',
      display_order INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Web',
      description TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      technologies TEXT DEFAULT '[]',
      live_url TEXT DEFAULT '',
      github_url TEXT DEFAULT '',
      is_featured BOOLEAN DEFAULT FALSE,
      display_order INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL,
      issue_date TEXT DEFAULT '',
      credential_url TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      display_order INTEGER DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id SERIAL PRIMARY KEY,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT DEFAULT '',
      message TEXT NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

async function createSqliteTables() {
  const db = await getSqliteDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS portfolio_profile (
      id INTEGER PRIMARY KEY DEFAULT 1,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      availability_text TEXT DEFAULT 'OPEN TO OPPORTUNITIES',
      is_available INTEGER DEFAULT 1,
      location TEXT DEFAULT 'Ethiopia',
      hero_intro TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      education TEXT DEFAULT '',
      interests TEXT DEFAULT '',
      career_goals TEXT DEFAULT '',
      years_experience TEXT DEFAULT '1+',
      completed_projects_override INTEGER,
      profile_photo_url TEXT DEFAULT '',
      cv_url TEXT DEFAULT '',
      cv_filename TEXT DEFAULT '',
      cv_updated_at TEXT DEFAULT '',
      email TEXT DEFAULT '',
      whatsapp TEXT DEFAULT '',
      github_url TEXT DEFAULT '',
      linkedin_url TEXT DEFAULT '',
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization TEXT NOT NULL,
      position TEXT NOT NULL,
      employment_type TEXT NOT NULL DEFAULT 'Full-time',
      start_date TEXT NOT NULL,
      end_date TEXT DEFAULT '',
      is_current INTEGER DEFAULT 0,
      description TEXT DEFAULT '',
      responsibilities TEXT DEFAULT '[]',
      technologies TEXT DEFAULT '[]',
      display_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      icon TEXT DEFAULT 'code',
      proficiency INTEGER DEFAULT 80,
      level_label TEXT DEFAULT 'Proficient',
      display_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Web',
      description TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      technologies TEXT DEFAULT '[]',
      live_url TEXT DEFAULT '',
      github_url TEXT DEFAULT '',
      is_featured INTEGER DEFAULT 0,
      display_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL,
      issue_date TEXT DEFAULT '',
      credential_url TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      display_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT DEFAULT '',
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

async function seedInitialData() {
  // 1. Admin user from environment variables (never hardcoded in frontend)
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  if (adminEmail && adminPassword) {
    const existingByEmail = await queryOne(
      "SELECT id FROM admin_users WHERE email = $1",
      [adminEmail]
    );
    const passwordHash = hashPassword(adminPassword);
    if (existingByEmail) {
      await execute("UPDATE admin_users SET password_hash = $1 WHERE id = $2", [
        passwordHash,
        existingByEmail.id,
      ]);
    } else {
      await execute(
        "INSERT INTO admin_users (email, password_hash) VALUES ($1, $2)",
        [adminEmail, passwordHash]
      );
    }
  }

  // 2. Portfolio profile
  const profile = await queryOne("SELECT id FROM portfolio_profile WHERE id = 1");
  if (!profile) {
    await execute(
      `INSERT INTO portfolio_profile (
        id, name, title, availability_text, is_available, location,
        hero_intro, bio, education, interests, career_goals,
        years_experience, completed_projects_override,
        profile_photo_url, cv_url, cv_filename, cv_updated_at,
        email, whatsapp, github_url, linkedin_url
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11,
        $12, $13,
        $14, $15, $16, $17,
        $18, $19, $20, $21
      )`,
      [
        1,
        "Nahom Eshetu",
        "Full-Stack Developer",
        "OPEN TO OPPORTUNITIES",
        true,
        "Ethiopia",
        "I build reliable, responsive web applications across frontend interfaces, backend APIs, and relational databases.",
        "I'm Nahom Eshetu, a Full-Stack Developer focused on building practical web systems that solve real problems. Complete biography details can be updated anytime from the Admin Panel.",
        "Update your educational background via the Admin Panel.",
        "Full-stack web architecture, REST APIs, database design, and responsive user interfaces.",
        "Delivering production-ready software for organizations and collaborating with engineering teams worldwide.",
        "1+",
        null,
        "",
        "",
        "",
        "",
        "",
        "",
        "https://github.com/nahome122",
        "",
      ]
    );
  }

  // 3. Initial skills (factual skills from existing repository organized into the 5 categories)
  const existingSkills = await queryAll("SELECT id FROM skills LIMIT 1");
  if (existingSkills.length === 0) {
    const initialSkills = [
      ["HTML & CSS", "Frontend Development", "layout", 85, "Core", 1],
      ["React", "Frontend Development", "component", 85, "Core", 2],
      ["Node.js & Express", "Backend Development", "server", 80, "Proficient", 3],
      ["MySQL", "Database", "database", 80, "Proficient", 4],
      ["JavaScript", "Programming Languages", "code", 85, "Core", 5],
      ["Git & GitHub", "Tools and Technologies", "git-branch", 85, "Core", 6],
    ];
    for (const skill of initialSkills) {
      await execute(
        "INSERT INTO skills (name, category, icon, proficiency, level_label, display_order) VALUES ($1, $2, $3, $4, $5, $6)",
        skill
      );
    }
  }

  // 4. Initial projects (factual only — no invented descriptions or achievements)
  const existingProjects = await queryAll("SELECT id FROM projects LIMIT 1");
  if (existingProjects.length === 0) {
    await execute(
      `INSERT INTO projects (
        title, category, description, image_url, technologies, live_url, github_url, is_featured, display_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        "Wachale Woreda Education Bureau Management System",
        "Web",
        "A teacher and staff management system concept for organizing school information, employee records, attendance, and reports.",
        "",
        JSON.stringify(["React", "Node.js", "Express", "MySQL"]),
        "",
        "https://github.com/nahome122/education-bureau",
        true,
        1,
      ]
    );

    await execute(
      `INSERT INTO projects (
        title, category, description, image_url, technologies, live_url, github_url, is_featured, display_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        "Ethiopia Lottery Platform",
        "Web",
        "Project details will be updated via the Admin Panel.",
        "",
        JSON.stringify([]),
        "",
        "",
        true,
        2,
      ]
    );
  }
}

export async function ensureDbReady() {
  if (!initPromise) {
    initPromise = (async () => {
      if (process.env.VERCEL && getDbMode() !== "postgresql") {
        throw new Error(
          "DATABASE_URL (PostgreSQL / Supabase) must be configured when running on Vercel."
        );
      }
      if (getDbMode() === "postgresql") {
        await createPostgresTables();
      } else {
        await createSqliteTables();
      }
      await seedInitialData();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

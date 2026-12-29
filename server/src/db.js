import pg from "pg";
import dotenv from "dotenv";
import { pool } from "./db.js";

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("error", (err) => {
  console.error("Unexpected database error:", err);
});
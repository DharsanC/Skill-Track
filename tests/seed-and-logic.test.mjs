import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read seed JSON
const seedPath = path.join(__dirname, "../lib/seed/seed_data.json");
const seedData = JSON.parse(fs.readFileSync(seedPath, "utf8"));

test("1. Seed Data Curriculum Integrity", async (t) => {
  await t.test("contains exactly 12 weeks", () => {
    assert.equal(seedData.weeks.length, 12);
  });

  await t.test("contains exactly 84 days (12 weeks * 7 days)", () => {
    const totalDays = seedData.weeks.reduce((acc, w) => acc + w.days.length, 0);
    assert.equal(totalDays, 84);
  });

  await t.test("contains exactly 144 daily problems (12 weeks * 6 days * 2 problems)", () => {
    const totalProblems = seedData.weeks.reduce(
      (acc, w) => acc + w.days.reduce((dAcc, d) => dAcc + d.problems.length, 0),
      0
    );
    assert.equal(totalProblems, 144);
  });

  await t.test("contains exactly 36 weekly mini tasks / projects (12 weeks * 3 tasks)", () => {
    const totalProjects = seedData.weeks.reduce(
      (acc, w) => acc + w.projects.length,
      0
    );
    assert.equal(totalProjects, 36);
  });

  await t.test("contains 26 foundational AI Engineer skills", () => {
    assert.equal(seedData.skills.length, 26);
  });

  await t.test("every problem has non-empty scenario and complete_when criteria", () => {
    for (const week of seedData.weeks) {
      for (const day of week.days) {
        for (const prob of day.problems) {
          assert.ok(prob.title && prob.title.trim().length > 0, `Missing title in W${week.week_number} D${day.day_number}`);
          assert.ok(prob.scenario && prob.scenario.trim().length > 0, `Missing scenario in ${prob.title}`);
          assert.ok(prob.complete_when && prob.complete_when.trim().length > 0, `Missing complete_when in ${prob.title}`);
        }
      }
    }
  });

  await t.test("every weekly project has title and description", () => {
    for (const week of seedData.weeks) {
      assert.equal(week.projects.length, 3, `Week ${week.week_number} must have 3 projects`);
      for (const proj of week.projects) {
        assert.ok(proj.title && proj.title.trim().length > 0);
        assert.ok(proj.description && proj.description.trim().length > 0);
      }
    }
  });
});

test("2. Date and Cadence Logic Tests", async (t) => {
  // computeDayDate test
  const startDate = "2026-01-01";

  function computeDayDate(start, week, day) {
    const s = new Date(start);
    const dayOffset = (week - 1) * 7 + (day - 1);
    const targetDate = new Date(s.getTime() + dayOffset * 24 * 60 * 60 * 1000);
    return targetDate.toISOString().split("T")[0];
  }

  await t.test("computes Week 1 Day 1 date correctly", () => {
    assert.equal(computeDayDate(startDate, 1, 1), "2026-01-01");
  });

  await t.test("computes Week 1 Day 7 date correctly", () => {
    assert.equal(computeDayDate(startDate, 1, 7), "2026-01-07");
  });

  await t.test("computes Week 2 Day 1 date correctly", () => {
    assert.equal(computeDayDate(startDate, 2, 1), "2026-01-08");
  });

  await t.test("computes Week 12 Day 7 date correctly", () => {
    assert.equal(computeDayDate(startDate, 12, 7), "2026-03-25");
  });
});

test("3. SQL Schema & Seed Script Verification", async (t) => {
  const schemaPath = path.join(__dirname, "../supabase/schema.sql");
  const seedSqlPath = path.join(__dirname, "../supabase/seed.sql");

  await t.test("supabase/schema.sql exists and contains all required tables and RLS", () => {
    assert.ok(fs.existsSync(schemaPath));
    const content = fs.readFileSync(schemaPath, "utf8");
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS profiles"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS plan_weeks"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS plan_days"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS problems"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS weekly_projects"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS skills"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS evidence"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS submissions"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS share_links"));
    assert.ok(content.includes("CREATE TABLE IF NOT EXISTS activity_log"));
    assert.ok(content.includes("ENABLE ROW LEVEL SECURITY"));
    assert.ok(content.includes("get_shared_plan_data"));
  });

  await t.test("supabase/seed.sql exists and contains seed templates", () => {
    assert.ok(fs.existsSync(seedSqlPath));
    const content = fs.readFileSync(seedSqlPath, "utf8");
    assert.ok(content.includes("INSERT INTO template_skills"));
    assert.ok(content.includes("INSERT INTO template_weeks"));
    assert.ok(content.includes("INSERT INTO template_days"));
    assert.ok(content.includes("INSERT INTO template_problems"));
    assert.ok(content.includes("INSERT INTO template_projects"));
  });
});

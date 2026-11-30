import test from "node:test";
import assert from "node:assert/strict";
import { pool } from "../src/database.js";
import { searchSchools } from "../src/school-service.js";

test("school search binds location filters and returns pagination metadata", async () => {
  const originalQuery = pool.query;
  const calls = [];
  pool.query = async (sql, values) => {
    calls.push({ sql, values });
    return sql.includes("count(*)")
      ? { rows: [{ total: 21 }] }
      : { rows: [{ id: "7", name: "Sample Government School" }] };
  };

  try {
    const result = await searchSchools({
      q: "' OR 1=1 --",
      state: "Uttar Pradesh",
      district: "Kanpur Nagar",
      city: "Kanpur",
      type: "Primary",
      page: 2,
      pageSize: 5,
    });

    assert.deepEqual(result, {
      schools: [{ id: "7", name: "Sample Government School" }],
      pagination: { page: 2, pageSize: 5, total: 21, totalPages: 5 },
    });
    assert.equal(calls.length, 2);
    assert.equal(calls[0].values[1], "%' OR 1=1 --%");
    assert.deepEqual(calls[0].values.slice(2, 5), ["Uttar Pradesh", "Kanpur Nagar", "Kanpur"]);
    assert.equal(calls[1].values[7], 5);
    assert.equal(calls[1].values[8], 5);
    assert.ok(calls.every(({ sql }) => !sql.includes("' OR 1=1 --")));
    assert.ok(calls.every(({ sql }) => sql.includes("s.school_type ILIKE 'Government%'")));
  } finally {
    pool.query = originalQuery;
  }
});

test("school search returns an empty page cleanly", async () => {
  const originalQuery = pool.query;
  pool.query = async (sql) => sql.includes("count(*)")
    ? { rows: [{ total: 0 }] }
    : { rows: [] };

  try {
    const result = await searchSchools({ city: "Unsupported city" });
    assert.deepEqual(result, {
      schools: [],
      pagination: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
    });
  } finally {
    pool.query = originalQuery;
  }
});

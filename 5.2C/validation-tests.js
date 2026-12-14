
/**
 * SIT725 - 5.3D Validation Tests
 * Tests safe-write endpoints and Mongoose validation.
 */

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const API_BASE = "/api/books";

// =============================
// INTERNAL STATE (DO NOT MODIFY)
// =============================

const results = [];

const coverageTracker = {
  CREATE_FAIL: 0,
  UPDATE_FAIL: 0,
  TYPE: 0,
  REQUIRED: 0,
  BOUNDARY: 0,
  LENGTH: 0,
  TEMPORAL: 0,
  UNKNOWN_CREATE: 0,
  UNKNOWN_UPDATE: 0,
  IMMUTABLE: 0,
};

// =============================
// OUTPUT FORMAT (DO NOT MODIFY)
// =============================

function logHeader(uniqueId) {
  console.log("SIT725_VALIDATION_TESTS");
  console.log(`BASE_URL=${BASE_URL}`);
  console.log(`API_BASE=${API_BASE}`);
  console.log(`INFO|Generated uniqueId=${uniqueId}`);
}

function logResult(r) {
  console.log(
    `TEST|${r.id}|${r.name}|${r.method}|${r.path}|expected=${r.expected}|actual=${r.actual}|pass=${r.pass ? "Y" : "N"}`
  );
}

function logSummary() {
  const failed = results.filter(r => !r.pass).length;
  console.log(
    `SUMMARY|pass=${failed === 0 ? "Y" : "N"}|failed=${failed}|total=${results.length}`
  );
  return failed === 0;
}

function logCoverage() {
  console.log(
    `COVERAGE|CREATE_FAIL=${coverageTracker.CREATE_FAIL}` +
    `|UPDATE_FAIL=${coverageTracker.UPDATE_FAIL}` +
    `|TYPE=${coverageTracker.TYPE}` +
    `|REQUIRED=${coverageTracker.REQUIRED}` +
    `|BOUNDARY=${coverageTracker.BOUNDARY}` +
    `|LENGTH=${coverageTracker.LENGTH}` +
    `|TEMPORAL=${coverageTracker.TEMPORAL}` +
    `|UNKNOWN_CREATE=${coverageTracker.UNKNOWN_CREATE}` +
    `|UNKNOWN_UPDATE=${coverageTracker.UNKNOWN_UPDATE}` +
    `|IMMUTABLE=${coverageTracker.IMMUTABLE}`
  );
}

// =============================
// HTTP HELPER
// =============================

async function http(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  return { status: res.status, text };
}

// =============================
// TEST REGISTRATION FUNCTION
// =============================

async function test({ id, name, method, path, expected, body, tags }) {

  const { status } = await http(method, path, body);
  const pass = status === expected;

  const result = { id, name, method, path, expected, actual: status, pass };
  results.push(result);
  logResult(result);

  const safeTags = Array.isArray(tags) ? tags : [];

  safeTags.forEach(tag => {
    if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
      coverageTracker[tag]++;
    }
  });
}

// =============================
// VALID PAYLOAD FUNCTIONS
// =============================

function makeValidBook(id) {
  return {
    id,
    title: "Valid Test Book",
    author: "Valid Test Author",
    year: 2020,
    genre: "Testing",
    summary: "A valid test summary containing more than twenty characters.",
    price: "9.99"
  };
}

function makeValidUpdate() {
  return {
    title: "Updated Test Book",
    author: "Updated Test Author",
    year: 2021,
    genre: "Testing",
    summary: "An updated summary containing more than twenty characters.",
    price: "10.50"
  };
}

// =============================
// REQUIRED BASE TESTS
// =============================

async function run() {

  const uniqueId = `b${Date.now()}`;
  logHeader(uniqueId);

  const createPath = API_BASE;
  const updatePath = (id) => `${API_BASE}/${id}`;

  // T01 - Valid CREATE
  await test({
    id: "T01",
    name: "Valid create",
    method: "POST",
    path: createPath,
    expected: 201,
    body: makeValidBook(uniqueId),
    tags: []
  });

  // T02 - Duplicate ID
  await test({
    id: "T02",
    name: "Duplicate ID",
    method: "POST",
    path: createPath,
    expected: 409,
    body: makeValidBook(uniqueId),
    tags: ["CREATE_FAIL"]
  });

  // T03 - Immutable ID
  await test({
    id: "T03",
    name: "Immutable ID on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), id: "b999" },
    tags: ["UPDATE_FAIL", "IMMUTABLE"]
  });

  // T04 - Unknown field CREATE
  await test({
    id: "T04",
    name: "Unknown field CREATE",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`b${Date.now()+1}`), hack: true },
    tags: ["CREATE_FAIL", "UNKNOWN_CREATE"]
  });

  // T05 - Unknown field UPDATE
  await test({
    id: "T05",
    name: "Unknown field UPDATE",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), hack: true },
    tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"]
  });

  // =============================
  // CREATE VALIDATION TESTS
  // =============================

  // T06 - Missing title
  await test({
    id: "T06", name: "Missing required title", method: "POST",
    path: createPath, expected: 400,
    body: (() => {
      const b = makeValidBook(`b${Date.now()+2}`);
      delete b.title;
      return b;
    })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // T07 - Missing author
  await test({
    id: "T07", name: "Missing required author", method: "POST",
    path: createPath, expected: 400,
    body: (() => {
      const b = makeValidBook(`b${Date.now()+3}`);
      delete b.author;
      return b;
    })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // T08 - Missing year
  await test({
    id: "T08", name: "Missing required year", method: "POST",
    path: createPath, expected: 400,
    body: (() => {
      const b = makeValidBook(`b${Date.now()+4}`);
      delete b.year;
      return b;
    })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // T09 - Missing genre
  await test({
    id: "T09", name: "Missing required genre", method: "POST",
    path: createPath, expected: 400,
    body: (() => {
      const b = makeValidBook(`b${Date.now()+5}`);
      delete b.genre;
      return b;
    })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // T10 - Missing summary
  await test({
    id: "T10", name: "Missing required summary", method: "POST",
    path: createPath, expected: 400,
    body: (() => {
      const b = makeValidBook(`b${Date.now()+6}`);
      delete b.summary;
      return b;
    })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // T11 - Missing price
  await test({
    id: "T11", name: "Missing required price", method: "POST",
    path: createPath, expected: 400,
    body: (() => {
      const b = makeValidBook(`b${Date.now()+7}`);
      delete b.price;
      return b;
    })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // T12 - Invalid year type
  await test({
    id: "T12", name: "Invalid year data type", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+8}`), year: "not-a-year" },
    tags: ["CREATE_FAIL", "TYPE"]
  });

  // T13 - Year below minimum
  await test({
    id: "T13", name: "Year below minimum boundary", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+9}`), year: 999 },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  // T14 - Future year
  await test({
    id: "T14", name: "Future publication year", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+10}`), year: 3000 },
    tags: ["CREATE_FAIL", "TEMPORAL"]
  });

  // T15 - Title too short
  await test({
    id: "T15", name: "Title below minimum length", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+11}`), title: "A" },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // T16 - Title too long
  await test({
    id: "T16", name: "Title above maximum length", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+12}`), title: "T".repeat(151) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // T17 - Author too short
  await test({
    id: "T17", name: "Author below minimum length", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+13}`), author: "A" },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // T18 - Genre too long
  await test({
    id: "T18", name: "Genre above maximum length", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+14}`), genre: "G".repeat(51) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // T19 - Summary too short
  await test({
    id: "T19", name: "Summary below minimum length", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+15}`), summary: "Too short" },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // T20 - Summary too long
  await test({
    id: "T20", name: "Summary above maximum length", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+16}`), summary: "S".repeat(1001) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // T21 - Price precision
  await test({
    id: "T21", name: "Price with more than two decimal places", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+17}`), price: "12.345" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  // T22 - Zero price
  await test({
    id: "T22", name: "Zero price rejected", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+18}`), price: "0.00" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  // T23 - Invalid ID format
  await test({
    id: "T23", name: "Invalid book ID format", method: "POST",
    path: createPath, expected: 400,
    body: makeValidBook(`invalid-${Date.now()}`),
    tags: ["CREATE_FAIL", "TYPE"]
  });

  // =============================
  // UPDATE VALIDATION TESTS
  // =============================

  // T24 - Invalid year type on UPDATE
  await test({
    id: "T24", name: "Invalid year type on UPDATE", method: "PUT",
    path: updatePath(uniqueId), expected: 400,
    body: { year: "not-a-year" },
    tags: ["UPDATE_FAIL", "TYPE"]
  });

  // T25 - Year below minimum on UPDATE
  await test({
    id: "T25", name: "Year below minimum on UPDATE", method: "PUT",
    path: updatePath(uniqueId), expected: 400,
    body: { year: 999 },
    tags: ["UPDATE_FAIL", "BOUNDARY"]
  });

  // T26 - Future year on UPDATE
  await test({
    id: "T26", name: "Future year on UPDATE", method: "PUT",
    path: updatePath(uniqueId), expected: 400,
    body: { year: 3000 },
    tags: ["UPDATE_FAIL", "TEMPORAL"]
  });

  // T27 - Short summary on UPDATE
  await test({
    id: "T27", name: "Short summary on UPDATE", method: "PUT",
    path: updatePath(uniqueId), expected: 400,
    body: { summary: "Too short" },
    tags: ["UPDATE_FAIL", "LENGTH"]
  });

  // T28 - Long title on UPDATE
  await test({
    id: "T28", name: "Long title on UPDATE", method: "PUT",
    path: updatePath(uniqueId), expected: 400,
    body: { title: "T".repeat(151) },
    tags: ["UPDATE_FAIL", "LENGTH"]
  });

  // T29 - Invalid price precision on UPDATE
  await test({
    id: "T29", name: "Invalid price precision on UPDATE", method: "PUT",
    path: updatePath(uniqueId), expected: 400,
    body: { price: "12.345" },
    tags: ["UPDATE_FAIL", "BOUNDARY"]
  });

  // T30 - Zero price on UPDATE
  await test({
    id: "T30", name: "Zero price on UPDATE", method: "PUT",
    path: updatePath(uniqueId), expected: 400,
    body: { price: "0.00" },
    tags: ["UPDATE_FAIL", "BOUNDARY"]
  });

  // T31 - Missing ID
  await test({
    id: "T31", name: "Missing required book ID", method: "POST",
    path: createPath, expected: 400,
    body: (() => {
      const b = makeValidBook(`b${Date.now()+19}`);
      delete b.id;
      return b;
    })(),
    tags: ["CREATE_FAIL", "REQUIRED"]
  });

  // T32 - Author too long
  await test({
    id: "T32", name: "Author above maximum length", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+20}`), author: "A".repeat(101) },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // T33 - Genre too short
  await test({
    id: "T33", name: "Genre below minimum length", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+21}`), genre: "G" },
    tags: ["CREATE_FAIL", "LENGTH"]
  });

  // T34 - Negative price
  await test({
    id: "T34", name: "Negative price rejected", method: "POST",
    path: createPath, expected: 400,
    body: { ...makeValidBook(`b${Date.now()+22}`), price: "-1.00" },
    tags: ["CREATE_FAIL", "BOUNDARY"]
  });

  // T35 - Author too long on UPDATE
  await test({
    id: "T35", name: "Author above maximum on UPDATE", method: "PUT",
    path: updatePath(uniqueId), expected: 400,
    body: { author: "A".repeat(101) },
    tags: ["UPDATE_FAIL", "LENGTH"]
  });

  // =============================
  // SUMMARY AND COVERAGE
  // =============================

  const pass = logSummary();
  logCoverage();

  process.exit(pass ? 0 : 1);
}

run().catch(err => {
  console.error("ERROR", err);
  process.exit(2);
});

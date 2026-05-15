import fs from "node:fs";
import process from "node:process";
import { MongoClient } from "mongodb";

const DEFAULT_DB_NAME = "musicgpt_ai";
const PLACEHOLDER_PATTERN = /<db_password>|%3Cdb_password%3E|YOUR_URL_ENCODED_PASSWORD/i;

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const content = fs.readFileSync(filePath, "utf8");

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line || line.startsWith("#")) {
      continue;
    }

    const match = rawLine.match(/^\s*([^=]+?)\s*=\s*(.*)\s*$/);

    if (!match) {
      continue;
    }

    let value = match[2];

    if (
      (value.startsWith("\"") && value.endsWith("\"")) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[match[1].trim()] = value;
  }
}

function redactMongoUri(uri) {
  const schemeEnd = uri.indexOf("://");

  if (schemeEnd === -1) {
    return "<redacted invalid uri>";
  }

  const authStart = schemeEnd + 3;
  const authEnd = uri.lastIndexOf("@");

  if (authEnd === -1 || authEnd < authStart) {
    return `${uri.slice(0, authStart)}<redacted>${uri.slice(authStart)}`;
  }

  return `${uri.slice(0, authStart)}<redacted>${uri.slice(authEnd)}`;
}

function assertNoUnescapedAtInCredentials(uri) {
  const schemeEnd = uri.indexOf("://");
  const authEnd = uri.lastIndexOf("@");

  if (schemeEnd === -1 || authEnd === -1) {
    return;
  }

  const authStart = schemeEnd + 3;
  const credentials = uri.slice(authStart, authEnd);

  if (credentials.includes("@")) {
    throw new Error("MONGODB_URI contains an unescaped @ in the credentials. Replace @ with %40 in the username or password.");
  }
}

function getMongoConfig() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error("MONGODB_URI is missing from .env.local");
  }

  if (PLACEHOLDER_PATTERN.test(uri)) {
    throw new Error(
      "MONGODB_URI still contains a placeholder password. Replace it with the URL-encoded MongoDB database user password.",
    );
  }

  assertNoUnescapedAtInCredentials(uri);

  let parsedUri;

  try {
    parsedUri = new URL(uri);
  } catch {
    throw new Error("MONGODB_URI is not a valid connection string");
  }

  const isMongoProtocol = parsedUri.protocol === "mongodb:" || parsedUri.protocol === "mongodb+srv:";

  if (!isMongoProtocol) {
    throw new Error("MONGODB_URI must start with mongodb:// or mongodb+srv://");
  }

  if (!parsedUri.username || !parsedUri.password) {
    throw new Error("MONGODB_URI must include both username and password");
  }

  const databaseFromUri = decodeURIComponent(parsedUri.pathname.replace(/^\/+/, "")) || undefined;

  return {
    uri,
    dbName: process.env.MONGODB_DB?.trim() || databaseFromUri || DEFAULT_DB_NAME,
  };
}

async function main() {
  loadEnvFile(".env.local");

  const { uri, dbName } = getMongoConfig();
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });

  console.log(`uri: ${redactMongoUri(uri)}`);
  console.log(`database: ${dbName}`);

  try {
    await client.connect();
    const db = client.db(dbName);
    await db.command({ ping: 1 });
    const collections = await db.listCollections({}, { nameOnly: true }).toArray();

    console.log("status: connected");
    console.log(`collections: ${collections.map((collection) => collection.name).join(", ") || "(none)"}`);
  } finally {
    await client.close().catch(() => {});
  }
}

main().catch((error) => {
  console.error("status: failed");
  console.error(`error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});

import { MongoClient, type Db, type Collection, type Document } from "mongodb";

const DEFAULT_DB_NAME = "musicgpt_ai";
const MONGODB_URI_PLACEHOLDER = /<db_password>|%3Cdb_password%3E|YOUR_URL_ENCODED_PASSWORD/i;

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

function assertNoUnescapedAtInCredentials(uri: string) {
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
    throw new Error("MONGODB_URI is not defined in environment variables");
  }

  if (MONGODB_URI_PLACEHOLDER.test(uri)) {
    throw new Error("MONGODB_URI still contains a placeholder password. Replace it with the URL-encoded MongoDB database user password.");
  }

  assertNoUnescapedAtInCredentials(uri);

  let databaseFromUri: string | undefined;

  try {
    const parsedUri = new URL(uri);
    const isMongoProtocol = parsedUri.protocol === "mongodb:" || parsedUri.protocol === "mongodb+srv:";

    if (!isMongoProtocol) {
      throw new Error("MONGODB_URI must start with mongodb:// or mongodb+srv://");
    }

    if (!parsedUri.username || !parsedUri.password) {
      throw new Error("MONGODB_URI must include both username and password");
    }

    databaseFromUri = decodeURIComponent(parsedUri.pathname.replace(/^\/+/, "")) || undefined;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("MONGODB_URI")) {
      throw error;
    }

    throw new Error("MONGODB_URI is not a valid MongoDB connection string");
  }

  return {
    uri,
    dbName: process.env.MONGODB_DB?.trim() || databaseFromUri || DEFAULT_DB_NAME,
  };
}

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const { uri, dbName } = getMongoConfig();
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });

  await client.connect();
  const db = client.db(dbName);

  cachedClient = client;
  cachedDb = db;

  return { client, db };
}

export async function getCollection(collectionName: string): Promise<Collection<Document>> {
  const { db } = await connectToDatabase();
  return db.collection(collectionName);
}

export async function saveToHistory(event: {
  type: string;
  title: string;
  payload?: Record<string, unknown>;
}) {
  try {
    const collection = await getCollection("studio_history");
    await collection.insertOne({
      ...event,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("[MongoDB] Failed to save history:", error);
  }
}

export async function saveGeneratedSong(data: {
  prompt: string;
  genre: string;
  mood: string;
  duration: number;
  audioBase64?: string;
  provider: string;
}) {
  try {
    const collection = await getCollection("generated_songs");
    const result = await collection.insertOne({
      ...data,
      createdAt: new Date(),
    });
    return result.insertedId.toString();
  } catch (error) {
    console.error("[MongoDB] Failed to save song:", error);
    return null;
  }
}

export async function saveGeneratedLyrics(data: {
  prompt: string;
  genre: string;
  language: string;
  mood: string;
  lyrics: string;
  provider: string;
}) {
  try {
    const collection = await getCollection("generated_lyrics");
    const result = await collection.insertOne({
      ...data,
      createdAt: new Date(),
    });
    return result.insertedId.toString();
  } catch (error) {
    console.error("[MongoDB] Failed to save lyrics:", error);
    return null;
  }
}

export async function saveGeneratedImage(data: {
  prompt: string;
  style: string;
  mood: string;
  imageBase64?: string;
  provider: string;
}) {
  try {
    const collection = await getCollection("generated_images");
    const result = await collection.insertOne({
      ...data,
      createdAt: new Date(),
    });
    return result.insertedId.toString();
  } catch (error) {
    console.error("[MongoDB] Failed to save image:", error);
    return null;
  }
}

export async function getRecentHistory(limit = 40) {
  try {
    const collection = await getCollection("studio_history");
    return await collection.find({}).sort({ createdAt: -1 }).limit(limit).toArray();
  } catch (error) {
    console.error("[MongoDB] Failed to get history:", error);
    return [];
  }
}

export async function getGeneratedSongs(limit = 20) {
  try {
    const collection = await getCollection("generated_songs");
    return await collection.find({}).sort({ createdAt: -1 }).limit(limit).toArray();
  } catch (error) {
    console.error("[MongoDB] Failed to get songs:", error);
    return [];
  }
}

export async function getGeneratedLyrics(limit = 20) {
  try {
    const collection = await getCollection("generated_lyrics");
    return await collection.find({}).sort({ createdAt: -1 }).limit(limit).toArray();
  } catch (error) {
    console.error("[MongoDB] Failed to get lyrics:", error);
    return [];
  }
}

export async function getGeneratedImages(limit = 20) {
  try {
    const collection = await getCollection("generated_images");
    return await collection.find({}).sort({ createdAt: -1 }).limit(limit).toArray();
  } catch (error) {
    console.error("[MongoDB] Failed to get images:", error);
    return [];
  }
}

export async function getDashboardStats() {
  try {
    const { db } = await connectToDatabase();
    const [songs, lyrics, images, history] = await Promise.all([
      db.collection("generated_songs").countDocuments(),
      db.collection("generated_lyrics").countDocuments(),
      db.collection("generated_images").countDocuments(),
      db.collection("studio_history").countDocuments(),
    ]);
    return { songs, lyrics, images, sessions: history };
  } catch (error) {
    console.error("[MongoDB] Failed to get stats:", error);
    return { songs: 0, lyrics: 0, images: 0, sessions: 0 };
  }
}

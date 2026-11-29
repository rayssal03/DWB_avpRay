import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/index.js";

const databaseUrlValue = process.env.DATABASE_URL;

if (!databaseUrlValue) {
  throw new Error("DATABASE_URL deve estar definida no arquivo .env.");
}

const databaseUrl = new URL(databaseUrlValue);

if (!["mysql:", "mariadb:"].includes(databaseUrl.protocol)) {
  throw new Error("DATABASE_URL deve usar o protocolo mysql:// ou mariadb://.");
}

const database = decodeURIComponent(databaseUrl.pathname.slice(1));

if (!database) {
  throw new Error("DATABASE_URL deve incluir o nome do banco de dados.");
}

const adapter = new PrismaMariaDb({
  host: databaseUrl.hostname,
  port: Number(databaseUrl.port || 3306),
  user: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  database,
  connectionLimit: 5,
  prepareCacheLength: 0
});

const prisma = new PrismaClient({ adapter });

export default prisma;

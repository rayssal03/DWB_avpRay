import "dotenv/config";
import app from "./src/app.js";
import prisma from "./src/config/prisma.js";

const port = 3000;

if (!process.env.JWT_SECRET) {
  throw new Error("A variável JWT_SECRET deve estar definida.");
}

try {
  await prisma.$connect();

  console.log("Banco de dados conectado!");
  app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
  });
} catch (error) {
  console.error("Erro ao conectar banco ao banco: ", error.message);

  await prisma.$disconnect();

  process.exitCode = -1;
}

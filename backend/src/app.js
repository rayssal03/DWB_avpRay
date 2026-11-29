import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";
import livrosRoutes from "./routes/livrosRoutes.js";
import usuariosRoutes from "./routes/usuariosRoutes.js";

const app = express();

app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.json({
    mensagem: "Servidor Express funcionando!",
    disciplina: "Desenvolvimento de Websites",
    bimestre: "3º bimestre"
  });
});

app.use("/livros", livrosRoutes);
app.use("/usuarios", usuariosRoutes);

app.use((req, res) => {
  res.status(404).json({
    mensagem: "Rota não encontrada"
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      mensagem: "O corpo da requisição deve conter um JSON válido"
    });
  }

  if (error.code === "P2025") {
    return res.status(404).json({
      mensagem: "Registro não encontrado"
    });
  }

  console.error("Erro interno na API:", error.name || "Error");

  res.status(500).json({
    mensagem: "Erro interno do servidor"
  });
});

export default app;

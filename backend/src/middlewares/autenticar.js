import jwt from "jsonwebtoken";

export default function autenticar(req, res, next) {
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.match(/^Bearer\s+(\S+)$/i);

  if (!bearer) {
    return res.status(401).json({
      erro: "Acesso não autorizado. Token ausente ou inválido"
    });
  }

  try {
    const payload = jwt.verify(bearer[1], process.env.JWT_SECRET);

    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return res.status(401).json({
        erro: "Acesso não autorizado. Token ausente ou inválido"
      });
    }

    req.usuarioId = payload.sub;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        erro: "Acesso não autorizado. Token ausente ou inválido"
      });
    }

    return next(error);
  }
}

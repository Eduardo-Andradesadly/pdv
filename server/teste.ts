import express from 'express';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

app.get('/produtos', async (req, res) => {
  try {
    const produtos = await prisma.product.findMany();
    res.json(produtos);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar produtos" });
  }
});

app.listen(3001, () => {
  console.log("🚀 BACKEND PDV: http://localhost:3001/produtos");
});
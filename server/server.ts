import express from 'express';
import cors from 'cors'; // Certifique-se de que instalou: npm install cors
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

// ESTA LINHA É A CHAVE DA SINTONIA:
app.use(cors()); 
app.use(express.json());

app.get('/produtos', async (req, res) => {
  const produtos = await prisma.product.findMany();
  res.json(produtos);
});

app.listen(3001, () => console.log("🚀 Servidor em sintonia na porta 3001"));
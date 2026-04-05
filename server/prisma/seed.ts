import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const categorias = ['Bebida', 'Alimento', 'Higiene', 'Limpeza', 'Padaria'];
  const nomes = ['Coca Cola', 'Arroz', 'Feijão', 'Sabonete', 'Pão', 'Cerveja', 'Café', 'Açúcar', 'Leite', 'Chocolate'];
  const tamanhos = ['350ml', '1kg', '500g', '2L', 'Unidade', 'Lata', 'Pacote'];

  console.log('🚀 Semeando 50 produtos...');

  for (let i = 1; i <= 50; i++) {
    const categoria = categorias[i % categorias.length];
    const nomeBase = nomes[i % nomes.length];
    const tamanho = tamanhos[i % tamanhos.length];
    
    await prisma.product.create({
      data: {
        name: `${nomeBase} Especial ${tamanho} - Mod ${i}`,
        price: parseFloat((Math.random() * (25 - 2) + 2).toFixed(2)),
        description: `${categoria} | Ref: ${1000 + i}`
      }
    });
  }

  console.log('✅ Sucesso! 50 produtos inseridos no banco.');
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
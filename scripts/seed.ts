import { loadEnvConfig } from '@next/env';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../src/db/schema';
import { gerarPedidosDemo, seedBase } from '../src/db/seed-data';

loadEnvConfig(process.cwd());

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema });

  const criouBase = await seedBase(db);
  console.log(criouBase ? '✔ Usuários, cardápio e clientes criados' : '• Dados base já existem — mantidos');

  const temPedidos = await db.select({ id: schema.pedidos.id }).from(schema.pedidos).limit(1);
  if (temPedidos.length === 0 || process.argv.includes('--pedidos')) {
    const n = await gerarPedidosDemo(db);
    console.log(`✔ ${n} pedidos de demonstração gerados`);
  } else {
    console.log('• Pedidos já existem — mantidos (use "npm run db:seed -- --pedidos" para regenerar)');
  }

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

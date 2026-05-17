const express = require('express');
const app = express();
app.use(express.json());

// Simula conexão com banco
const db = { conexoes: 3, fechar: () => { db.conexoes = 0; console.log('DB fechado'); } };

// BUG: sem graceful shutdown
// Ao receber SIGTERM, processo termina abruptamente
// - Requisições em andamento são abortadas
// - Conexões de banco ficam abertas/pendentes
// - Dados em processamento podem ser perdidos

app.get('/lento', async (req, res) => {
  await new Promise(r => setTimeout(r, 3000)); // simula operação lenta
  res.json({ resultado: 'completo' });
});

app.get('/rapido', (req, res) => {
  res.json({ ok: true });
});

// TODO: implementar SIGTERM handler com graceful shutdown:
// 1. Parar de aceitar novas conexões (server.close())
// 2. Aguardar requisições em andamento terminarem
// 3. Fechar conexões de banco (db.fechar())
// 4. Encerrar o processo com exit(0)

const server = app.listen(3000, () => console.log('Servidor iniciado'));

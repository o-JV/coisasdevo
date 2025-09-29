const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Configuração do MySQL
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'coisas_de_vo'
});

// Endpoint para buscar produtos
app.get('/produtos', (req, res) => {
  connection.query('SELECT * FROM pratos', (error, results) => {
    if (error) {
      console.error('Erro ao buscar produtos:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
      return;
    }
    res.json(results);
  });
});

// Novo endpoint para finalizar compra (simulado)
app.post('/finalizar-compra', (req, res) => {
  const { itens, total } = req.body;
  
  // Aqui você implementaria a lógica real de processamento do pedido
  console.log('Compra recebida:', { itens, total });
  
  // Simular processamento
  setTimeout(() => {
    res.json({ 
      success: true, 
      message: 'Compra realizada com sucesso!',
      numeroPedido: Math.random().toString(36).substr(2, 9).toUpperCase()
    });
  }, 2000);
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
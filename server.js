const http = require('http');
const url = require('url');
const pool = require('./db');

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    if (pathname === '/tasks' && method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const { title, description, status } = JSON.parse(body);
          const [result] = await pool.execute(
            'INSERT INTO tasks (title, description, status) VALUES (?, ?, ?)',
            [title, description, status || 'pending']
          );
          res.writeHead(201);
          res.end(JSON.stringify({ id: result.insertId, title, description, status }));
        } catch (error) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Invalid JSON or missing fields' }));
        }
      });
      return;

    } else if (pathname === '/tasks' && method === 'GET') {
      const [rows] = await pool.execute('SELECT * FROM tasks ORDER BY created_at DESC');
      res.writeHead(200);
      res.end(JSON.stringify(rows));

    } else if (pathname.match(/^\/tasks\/\d+$/) && method === 'GET') {
      const id = pathname.split('/')[2];
      const [rows] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [id]);
      if (rows.length === 0) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Task not found' }));
      } else {
        res.writeHead(200);
        res.end(JSON.stringify(rows[0]));
      }

    } else if (pathname.match(/^\/tasks\/\d+$/) && method === 'PUT') {
      const id = pathname.split('/')[2];
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const { title, description, status } = JSON.parse(body);
          const [result] = await pool.execute(
            'UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?',
            [title, description, status, id]
          );
          if (result.affectedRows === 0) {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Task not found' }));
          } else {
            res.writeHead(200);
            res.end(JSON.stringify({ id, title, description, status }));
          }
        } catch (error) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Invalid JSON or missing fields' }));
        }
      });
      return;

    } else if (pathname.match(/^\/tasks\/\d+$/) && method === 'DELETE') {
      const id = pathname.split('/')[2];
      const [result] = await pool.execute('DELETE FROM tasks WHERE id = ?', [id]);
      if (result.affectedRows === 0) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Task not found' }));
      } else {
        res.writeHead(200);
        res.end(JSON.stringify({ message: 'Task deleted successfully' }));
      }

    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Endpoint not found' }));
    }

  } catch (error) {
    console.error('Server error:', error);
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

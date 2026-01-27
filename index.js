require('dotenv').config();
const express = require('express');
const pool = require('./db');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
app.use(express.json());
// permitir chamadas cross-origin para facilitar desenvolvimento (Live Server, etc.)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});
// Servir arquivos estáticos da pasta `assets` e `public`
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use(express.static(path.join(__dirname, 'public')));
const Usuario = require('./models/Usuario');
const auth = require('./middleware/auth');
const jwt = require('jsonwebtoken');
const Produto = require('./models/Produto');
const Banner = require('./models/Banner');
const HomeSectionItem = require('./models/HomeSectionItem');
const Categoria = require('./models/Categoria');
const Subcategoria = require('./models/Subcategoria');
const SocialLink = require('./models/SocialLink');

// Uploads
const uploadCsv = multer({ storage: multer.memoryStorage() });

const bannerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'assets', 'images', 'banners');
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e) {
      // ignore se já existir
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const name = `banner_${Date.now()}${ext}`;
    cb(null, name);
  }
});

const produtoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'assets', 'images', 'produtos');
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e) {
      // ignore se já existir
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const name = `produto_${Date.now()}${ext}`;
    cb(null, name);
  }
});

const uploadBannerImage = multer({ storage: bannerStorage });
const uploadHomeImage = multer({ storage: bannerStorage });
const uploadProdutoImage = multer({ storage: produtoStorage });

app.get('/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Banners
app.get('/banners', async (req, res) => {
  try {
    const banners = await Banner.listarAtivos();
    res.json(banners);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin/banners', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const banners = await Banner.listarTodos();
    res.json(banners);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/admin/banners', auth, uploadBannerImage.single('imagem'), async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const data = { ...req.body };
    if (req.file) {
      data.imagem_url = `/assets/images/banners/${req.file.filename}`;
    }
    const b = new Banner(data);
    await b.salvar();
    res.status(201).json(b);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/admin/banners/:id', auth, uploadBannerImage.single('imagem'), async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const existente = await Banner.findById(req.params.id);
    if (!existente) return res.status(404).json({ error: 'Banner não encontrado' });
    const changes = { ...req.body };
    if (req.file) {
      changes.imagem_url = `/assets/images/banners/${req.file.filename}`;
    }
    await existente.atualizar(changes);
    res.json(existente);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/admin/banners/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const existente = await Banner.findById(req.params.id);
    if (!existente) return res.status(404).json({ error: 'Banner não encontrado' });
    await existente.desativar();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Itens de seções da home (Instagram, novidades, coleções, encantos)
app.get('/secoes-home', async (req, res) => {
  try {
    const { secao } = req.query;
    if (!secao) {
      const todos = await HomeSectionItem.listarTodas();
      return res.json(todos);
    }
    const itens = await HomeSectionItem.listarPorSecao(secao, { incluirInativos: false });
    res.json(itens);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin/secoes-home', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { secao } = req.query;
    if (secao) {
      const itens = await HomeSectionItem.listarPorSecao(secao, { incluirInativos: true });
      return res.json(itens);
    }
    const todos = await HomeSectionItem.listarTodas({ incluirInativos: true });
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/admin/secoes-home', auth, uploadHomeImage.single('imagem'), async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const data = { ...req.body };
    if (req.file) {
      data.imagem_url = `/assets/images/banners/${req.file.filename}`;
    }
    const ativo = String(data.ativo) === 'false' ? false : true;
    const ordem = data.ordem ? Number(data.ordem) : 1;
    const item = new HomeSectionItem({
      secao: data.secao,
      titulo: data.titulo || '',
      subtitulo: data.subtitulo || '',
      descricao: data.descricao || '',
      imagem_url: data.imagem_url || '',
      link_url: data.link_url || '',
      ordem,
      ativo
    });
    await item.salvar();
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/admin/secoes-home/:id', auth, uploadHomeImage.single('imagem'), async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const existente = await HomeSectionItem.findById(req.params.id);
    if (!existente) return res.status(404).json({ error: 'Item não encontrado' });
    const data = { ...req.body };
    if (req.file) {
      data.imagem_url = `/assets/images/banners/${req.file.filename}`;
    }
    if (data.ativo !== undefined) data.ativo = String(data.ativo) === 'false' ? false : true;
    if (data.ordem !== undefined) data.ordem = Number(data.ordem) || existente.ordem;
    await existente.atualizar(data);
    res.json(existente);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/admin/secoes-home/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const existente = await HomeSectionItem.findById(req.params.id);
    if (!existente) return res.status(404).json({ error: 'Item não encontrado' });
    await existente.desativar();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Produtos
app.get('/produtos', async (req, res) => {
  try {
    const { categoriaId, subcategoriaId, tamanho } = req.query;

    if (categoriaId || subcategoriaId || tamanho) {
      const params = [];
      let where = 'p.ativo = true';

      if (subcategoriaId) {
        params.push(Number(subcategoriaId));
        where += ` AND p.subcategoria_id = $${params.length}`;
      } else if (categoriaId) {
        params.push(Number(categoriaId));
        where += ` AND s.categoria_id = $${params.length}`;
      }

      if (tamanho) {
        params.push(String(tamanho));
        where += ` AND p.tamanho = $${params.length}`;
      }

      const q = `
        SELECT p.*
        FROM produto p
        LEFT JOIN subcategoria s ON s.id = p.subcategoria_id
        WHERE ${where}
        ORDER BY p.id
      `;
      const result = await pool.query(q, params);
      return res.json(result.rows);
    }

    const result = await pool.query('SELECT * FROM produto WHERE ativo = true ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/produtos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const produto = await Produto.findById(id);
    if (!produto) return res.status(404).json({ error: 'Produto não encontrado' });
    res.json(produto);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/produtos', auth, uploadProdutoImage.single('imagem'), async (req, res) => {
  try {
    // somente ADMIN
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const data = { ...req.body };
    // normalizar e validar campos básicos
    if (data.nome) data.nome = String(data.nome).trim();
    if (!data.nome) {
      return res.status(400).json({ error: 'Nome do produto é obrigatório' });
    }
    if (data.descricao === undefined) data.descricao = '';
    if (data.preco !== undefined) data.preco = Number(data.preco) || 0;
    if (data.estoque !== undefined) data.estoque = Number(data.estoque) || 0;
    if (data.subcategoria_id !== undefined) data.subcategoria_id = Number(data.subcategoria_id) || null;
    if (data.preco_atacado !== undefined) data.preco_atacado = data.preco_atacado === '' ? null : (Number(data.preco_atacado) || null);
    if (data.custo_adicional !== undefined) data.custo_adicional = data.custo_adicional === '' ? null : (Number(data.custo_adicional) || null);
    if (data.juros !== undefined) data.juros = data.juros === '' ? null : (Number(data.juros) || null);
    if (data.custo_fixo !== undefined) data.custo_fixo = data.custo_fixo === '' ? null : (Number(data.custo_fixo) || null);
    if (data.custo_total !== undefined) data.custo_total = data.custo_total === '' ? null : (Number(data.custo_total) || null);
    if (data.margem !== undefined) data.margem = data.margem === '' ? null : (Number(data.margem) || null);
    if (req.file) {
      data.imagem_url = `/assets/images/produtos/${req.file.filename}`;
    }
    const p = new Produto(data);
    await p.cadastrar();
    res.status(201).json(p);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Importação em lote via CSV exportado do Excel
app.post('/produtos/import', auth, uploadCsv.single('file'), async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    if (!req.file) return res.status(400).json({ error: 'Arquivo não enviado' });

    const text = req.file.buffer.toString('utf8');
    const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length < 2) return res.status(400).json({ error: 'Arquivo vazio' });

    const headerLine = lines[0];
    const sep = (headerLine.match(/;/g) || []).length >= (headerLine.match(/,/g) || []).length ? ';' : ',';

    function parseCsvLine(line, separator) {
      const out = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === separator && !inQuotes) {
          out.push(current);
          current = '';
        } else {
          current += ch;
        }
      }
      out.push(current);
      return out;
    }

    function normalizeHeader(val) {
      if (!val) return '';
      let s = String(val)
        .replace(/\u00A0/g, ' ') // espaço não-quebrável
        .trim()
        .toUpperCase();
      // remover acentos
      s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      // colapsar espaços
      s = s.replace(/\s+/g, ' ');
      return s;
    }

    const rawHeaders = parseCsvLine(headerLine, sep);
    const headers = rawHeaders.map(h => normalizeHeader(h));

    const map = {
      'NOME DO PRODUTO': 'nome',
      'TAMANHO': 'tamanho',
      'QUANTIDADE': 'quantidade',
      'PRECO UNITARIO ATACADO': 'preco_atacado',
      'CUSTO ADICIONAL': 'custo_adicional',
      'JUROS': 'juros',
      'CUSTO FIXO': 'custo_fixo',
      'CUSTO TOTAL': 'custo_total',
      'MARGEM': 'margem',
      'PRECO DE VENDA': 'preco_venda'
    };

    function parseNumber(val) {
      if (val == null) return null;
      const s = String(val).trim();
      if (!s) return null;
      // remove símbolos como R$, %, espaço, etc.
      const cleaned = s.replace(/[^0-9,.-]/g, '');
      if (!cleaned) return null;
      const norm = cleaned.replace(/\./g, '').replace(',', '.');
      const n = Number(norm);
      return Number.isNaN(n) ? null : n;
    }

    let imported = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i], sep).map(c => c.trim());
      if (cols.length === 0 || !cols[0]) continue;

      const row = {};
      headers.forEach((h, idx) => {
        const key = map[h];
        if (!key) return;
        row[key] = cols[idx] ?? '';
      });

      if (!row.nome) continue;
      if (row.nome && normalizeHeader(row.nome) === 'TOTAL') continue;

      const produtoData = {
        nome: row.nome,
        descricao: '',
        preco: parseNumber(row.preco_venda) ?? 0,
        estoque: parseNumber(row.quantidade) ?? 0,
        ativo: true,
        subcategoria_id: null,
        imagem_url: null,
        tamanho: row.tamanho || null,
        preco_atacado: parseNumber(row.preco_atacado),
        custo_adicional: parseNumber(row.custo_adicional),
        juros: parseNumber(row.juros),
        custo_fixo: parseNumber(row.custo_fixo),
        custo_total: parseNumber(row.custo_total),
        margem: parseNumber(row.margem)
      };

      const p = new Produto(produtoData);
      await p.cadastrar();
      imported++;
    }

    res.json({ success: true, imported });
  } catch (err) {
    console.error('Erro ao importar produtos:', err);
    res.status(500).json({ error: 'Erro ao importar produtos' });
  }
});

app.put('/produtos/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const produto = await Produto.findById(id);
    if (!produto) return res.status(404).json({ error: 'Produto não encontrado' });
    if (req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    await produto.editar(req.body);
    res.json(produto);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/produtos/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const produto = await Produto.findById(id);
    if (!produto) return res.status(404).json({ error: 'Produto não encontrado' });
    if (req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    await produto.desativar();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Usuários
app.post('/usuarios', async (req, res) => {
  try {
    const u = new Usuario(req.body);
    await u.cadastrar();
    res.status(201).json({ id: u.id, nome: u.nome, email: u.email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/auth', async (req, res) => {
  try {
    const { email, senha } = req.body;
    const user = await Usuario.findByEmail(email);
    if (!user || !(await user.autenticar(senha))) return res.status(401).json({ error: 'Credenciais inválidas' });
    const payload = { sub: user.id, email: user.email, tipo: user.tipo, nome: user.nome };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Carrinho endpoints ---
app.get('/carrinhos/:usuarioId', async (req, res) => {
  const { usuarioId } = req.params;
  try {
    let r = await pool.query('SELECT * FROM carrinho WHERE usuario_id = $1 LIMIT 1', [usuarioId]);
    if (r.rows.length === 0) {
      const ins = await pool.query('INSERT INTO carrinho (usuario_id, criado_em) VALUES ($1, NOW()) RETURNING *', [usuarioId]);
      r = ins;
    }
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/carrinhos/:usuarioId/items', async (req, res) => {
  const { usuarioId } = req.params;
  try {
    const cart = await pool.query('SELECT id FROM carrinho WHERE usuario_id = $1 LIMIT 1', [usuarioId]);
    if (cart.rows.length === 0) return res.json([]);
    const carrinhoId = cart.rows[0].id;
    const items = await pool.query(`SELECT ic.produto_id, p.nome, ic.quantidade, p.preco AS preco_unitario, (ic.quantidade * p.preco) AS subtotal
      FROM item_carrinho ic
      JOIN produto p ON p.id = ic.produto_id
      WHERE ic.carrinho_id = $1`, [carrinhoId]);
    res.json(items.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/carrinhos/:usuarioId/items', async (req, res) => {
  const { usuarioId } = req.params;
  const { produtoId, quantidade = 1 } = req.body;
  try {
    // ensure cart
    let cart = await pool.query('SELECT id FROM carrinho WHERE usuario_id = $1 LIMIT 1', [usuarioId]);
    if (cart.rows.length === 0) {
      const ins = await pool.query('INSERT INTO carrinho (usuario_id, criado_em) VALUES ($1, NOW()) RETURNING id', [usuarioId]);
      cart = ins;
    }
    const carrinhoId = cart.rows[0].id;
    // upsert item (item_carrinho doesn't store price in this schema)
    const existing = await pool.query('SELECT id, quantidade FROM item_carrinho WHERE carrinho_id = $1 AND produto_id = $2', [carrinhoId, produtoId]);
    if (existing.rows.length > 0) {
      const newQ = existing.rows[0].quantidade + quantidade;
      await pool.query('UPDATE item_carrinho SET quantidade = $1 WHERE id = $2', [newQ, existing.rows[0].id]);
    } else {
      await pool.query('INSERT INTO item_carrinho (carrinho_id, produto_id, quantidade) VALUES ($1,$2,$3)', [carrinhoId, produtoId, quantidade]);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/carrinhos/:usuarioId/items/:produtoId', async (req, res) => {
  const { usuarioId, produtoId } = req.params;
  try {
    const cart = await pool.query('SELECT id FROM carrinho WHERE usuario_id = $1 AND status = $2 LIMIT 1', [usuarioId, 'ABERTO']);
    if (cart.rows.length === 0) return res.status(404).json({ error: 'Carrinho não encontrado' });
    const carrinhoId = cart.rows[0].id;
    await pool.query('DELETE FROM item_carrinho WHERE carrinho_id = $1 AND produto_id = $2', [carrinhoId, produtoId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Finalizar carrinho -> cria pedido, itens do pedido, registra pagamento (PENDENTE)
app.post('/carrinhos/:usuarioId/finalizar', auth, async (req, res) => {
  const { usuarioId } = req.params;
  const client = await pool.connect();
  try {
    // somente o próprio usuário ou admin
    if (req.user.tipo !== 'ADMIN' && String(req.user.sub) !== String(usuarioId)) return res.status(403).json({ error: 'Acesso negado' });
    await client.query('BEGIN');
    const cart = await client.query('SELECT id FROM carrinho WHERE usuario_id = $1 LIMIT 1', [usuarioId]);
    if (cart.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Carrinho não encontrado' });
    }
    const carrinhoId = cart.rows[0].id;
    const items = await client.query('SELECT ic.produto_id, ic.quantidade, p.preco AS preco_unitario FROM item_carrinho ic JOIN produto p ON p.id = ic.produto_id WHERE ic.carrinho_id = $1', [carrinhoId]);
    if (items.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Carrinho vazio' });
    }
    // calcular total
    const totalRows = await client.query('SELECT SUM(ic.quantidade * p.preco) as total FROM item_carrinho ic JOIN produto p ON p.id = ic.produto_id WHERE ic.carrinho_id = $1', [carrinhoId]);
    const total = totalRows.rows[0].total || 0;
    // criar pedido
    const pedidoRes = await client.query('INSERT INTO pedido (usuario_id, subtotal, frete_valor, total, status, criado_em) VALUES ($1,$2,$3,$4,$5,NOW()) RETURNING id', [usuarioId, total, 0, total, 'PAGO']);
    const pedidoId = pedidoRes.rows[0].id;
    // copiar itens
    for (const it of items.rows) {
      await client.query('INSERT INTO item_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES ($1,$2,$3,$4)', [pedidoId, it.produto_id, it.quantidade, it.preco_unitario]);
      // ajustar estoque
      await client.query('UPDATE produto SET estoque = GREATEST(0, estoque - $1) WHERE id = $2', [it.quantidade, it.produto_id]);
    }
    // marcar carrinho finalizado
    // limpar itens do carrinho
    await client.query('DELETE FROM item_carrinho WHERE carrinho_id = $1', [carrinhoId]);
    // criar pagamento pendente
    await client.query('INSERT INTO pagamento (pedido_id, metodo, valor, status) VALUES ($1,$2,$3,$4)', [pedidoId, 'PIX', total, 'PENDENTE']);
    await client.query('COMMIT');
    res.json({ pedidoId });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Pedidos
app.get('/pedidos/:usuarioId', async (req, res) => {
  const { usuarioId } = req.params;
  try {
    const r = await pool.query('SELECT * FROM pedido WHERE usuario_id = $1 ORDER BY criado_em DESC', [usuarioId]);
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Categorias
app.get('/categorias', async (req, res) => {
  try {
    // Se a tabela `subcategoria` existir, retornar categorias com subcategorias estruturadas.
    const check = await pool.query("SELECT to_regclass('public.subcategoria') as exists");
    if (check.rows[0].exists) {
      // buscar top-level categorias (sem '/'), caso tabela `categoria` ainda tenha entradas com '/' elas podem ser ignoradas aqui
      const catsRes = await pool.query("SELECT id, nome, descricao FROM categoria WHERE nome NOT LIKE '%/%' ORDER BY id");
      const cats = catsRes.rows;
      const catIds = cats.map(c => c.id);
      const subs = await pool.query('SELECT id, categoria_id, nome, descricao, parent_id FROM subcategoria WHERE categoria_id = ANY($1::int[]) ORDER BY id', [catIds]);
      // agrupar subcategorias por categoria_id
      const map = {};
      for (const s of subs.rows) {
        map[s.categoria_id] = map[s.categoria_id] || [];
        map[s.categoria_id].push(s);
      }
      const out = cats.map(c => ({ id: c.id, nome: c.nome, descricao: c.descricao, subcategorias: map[c.id] || [] }));
      return res.json(out);
    }
    // fallback: retornar tabela antiga
    const result = await pool.query('SELECT id, nome, descricao FROM categoria ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Administração de categorias (menu principal)
app.get('/admin/categorias', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const result = await pool.query('SELECT id, nome, descricao FROM categoria ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/admin/categorias', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { nome, descricao = '' } = req.body;
    if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });
    const cat = new Categoria({ nome, descricao });
    await cat.cadastrar();
    res.status(201).json(cat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/admin/categorias/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { id } = req.params;
    const result = await pool.query('SELECT id, nome, descricao FROM categoria WHERE id = $1', [id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Categoria não encontrada' });

    const existente = new Categoria(result.rows[0]);
    const changes = {};
    if (req.body.nome !== undefined) changes.nome = req.body.nome;
    if (req.body.descricao !== undefined) changes.descricao = req.body.descricao;

    await existente.editar(changes);
    res.json(existente);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/admin/categorias/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { id } = req.params;

    // impedir exclusão se houver subcategorias ou produtos associados
    const subCount = await pool.query('SELECT COUNT(*)::int AS c FROM subcategoria WHERE categoria_id = $1', [id]);
    if (subCount.rows[0].c > 0) {
      return res.status(400).json({ error: 'Não é possível excluir: existem subcategorias associadas a esta categoria.' });
    }

    const prodCount = await pool.query(
      'SELECT COUNT(*)::int AS c FROM produto p JOIN subcategoria s ON s.id = p.subcategoria_id WHERE s.categoria_id = $1',
      [id]
    );
    if (prodCount.rows[0].c > 0) {
      return res.status(400).json({ error: 'Não é possível excluir: existem produtos associados a esta categoria.' });
    }

    await pool.query('DELETE FROM categoria WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Administração de subcategorias (itens do menu principal ao passar o mouse)
app.get('/admin/subcategorias', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { categoriaId } = req.query;
    let sql = 'SELECT * FROM subcategoria';
    const params = [];
    if (categoriaId) {
      sql += ' WHERE categoria_id = $1';
      params.push(Number(categoriaId));
    }
    sql += ' ORDER BY id';
    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/admin/subcategorias', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { categoria_id, parent_id = null, nome, descricao = null } = req.body;
    if (!categoria_id || !nome) return res.status(400).json({ error: 'categoria_id e nome são obrigatórios' });

    const sub = new Subcategoria({
      categoria_id: Number(categoria_id),
      parent_id: parent_id ? Number(parent_id) : null,
      nome,
      descricao
    });
    await sub.cadastrar();
    res.status(201).json(sub);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/admin/subcategorias/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const existente = await Subcategoria.findById(req.params.id);
    if (!existente) return res.status(404).json({ error: 'Subcategoria não encontrada' });

    const changes = {};
    if (req.body.nome !== undefined) changes.nome = req.body.nome;
    if (req.body.descricao !== undefined) changes.descricao = req.body.descricao;
    if (req.body.parent_id !== undefined) changes.parentId = req.body.parent_id ? Number(req.body.parent_id) : null;
    if (req.body.categoria_id !== undefined) changes.categoriaId = Number(req.body.categoria_id);

    await existente.editar(changes);
    res.json(existente);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/admin/subcategorias/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { id } = req.params;

    // impedir exclusão se houver produtos usando essa subcategoria
    const r = await pool.query('SELECT COUNT(*)::int AS c FROM produto WHERE subcategoria_id = $1', [id]);
    if (r.rows[0].c > 0) {
      return res.status(400).json({ error: 'Não é possível excluir: existem produtos associados a esta subcategoria.' });
    }

    await pool.query('DELETE FROM subcategoria WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Pagamentos
app.post('/pagamentos/:pedidoId', auth, async (req, res) => {
  const { pedidoId } = req.params;
  const { metodo = 'PIX', transacaoId = null, aprovar = true } = req.body;
  const client = await pool.connect();
  try {
    // apenas admin pode aprovar/recusar pagamentos
    if (req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    await client.query('BEGIN');
    const payRes = await client.query('INSERT INTO pagamento (pedido_id, metodo, valor, status, transacao_id, pago_em) VALUES ($1,$2,$3,$4,$5, CASE WHEN $6 THEN NOW() ELSE NULL END) RETURNING *', [pedidoId, metodo, 0, aprovar ? 'APROVADO' : 'RECUSADO', transacaoId, aprovar]);
    if (aprovar) {
      await client.query('UPDATE pedido SET status = $1 WHERE id = $2', ['PAGO', pedidoId]);
    } else {
      await client.query('UPDATE pedido SET status = $1 WHERE id = $2', ['CANCELADO', pedidoId]);
    }
    await client.query('COMMIT');
    res.json(payRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Redes sociais
app.get('/redes-sociais', async (req, res) => {
  try {
    const links = await SocialLink.listarAtivos();
    res.json(links);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin/redes-sociais', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const links = await SocialLink.listarTodos();
    res.json(links);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/admin/redes-sociais', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { nome, label, url, icone = null, ordem = 1, ativo = true } = req.body;
    if (!nome || !label || !url) return res.status(400).json({ error: 'nome, label e url são obrigatórios' });
    const link = new SocialLink({
      nome,
      label,
      url,
      icone,
      ordem: Number(ordem) || 1,
      ativo: String(ativo) === 'false' ? false : true
    });
    await link.salvar();
    res.status(201).json(link);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/admin/redes-sociais/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const existente = await SocialLink.findById(req.params.id);
    if (!existente) return res.status(404).json({ error: 'Link não encontrado' });

    const changes = {};
    if (req.body.nome !== undefined) changes.nome = req.body.nome;
    if (req.body.label !== undefined) changes.label = req.body.label;
    if (req.body.url !== undefined) changes.url = req.body.url;
    if (req.body.icone !== undefined) changes.icone = req.body.icone || null;
    if (req.body.ordem !== undefined) changes.ordem = Number(req.body.ordem) || existente.ordem;
    if (req.body.ativo !== undefined) changes.ativo = String(req.body.ativo) === 'false' ? false : true;

    await existente.atualizar(changes);
    res.json(existente);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/admin/redes-sociais/:id', auth, async (req, res) => {
  try {
    if (!req.user || req.user.tipo !== 'ADMIN') return res.status(403).json({ error: 'Acesso negado' });
    const { id } = req.params;
    await pool.query('DELETE FROM social_link WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

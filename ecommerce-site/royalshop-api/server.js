const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// قاعدة البيانات (ملف واحد في نفس المشروع)
const dbPath = path.join(__dirname, 'royalshop.db');
const db = new sqlite3.Database(dbPath);

// إنشاء الجداول عند بدء التشغيل إذا لم تكن موجودة
const initSql = `
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  sales_count INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  total_amount REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
`;

db.exec(initSql, (err) => {
  if (err) {
    console.error('Error initializing database:', err.message);
  } else {
    console.log('Database initialized');
    seedProductsIfEmpty();
  }
});

function seedProductsIfEmpty() {
  db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
    if (err) {
      console.error('Error counting products:', err.message);
      return;
    }
    if (row.count === 0) {
      const stmt = db.prepare('INSERT INTO products (name, price, sales_count, active) VALUES (?, ?, 0, 1)');
      for (let i = 1; i <= 25; i++) {
        stmt.run(`اسم المنتج ${i}`, 10 + i * 2);
      }
      stmt.finalize(() => console.log('Seeded 25 demo products'));
    }
  });
}

// ==== واجهات API للمتجر (Store) ====

// جلب جميع المنتجات الفعّالة
app.get('/api/products', (req, res) => {
  db.all('SELECT id, name, price, sales_count FROM products WHERE active = 1 ORDER BY id', (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB_ERROR' });
    res.json(rows);
  });
});

// إنشاء طلب جديد وتحديث عدّادات المبيعات
app.post('/api/orders', (req, res) => {
  const { items } = req.body; // [{ productId, quantity }]
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'EMPTY_ORDER' });
  }

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    // اجلب الأسعار من قاعدة البيانات لحساب الإجمالي بأمان
    const productIds = items.map((it) => it.productId);
    const placeholders = productIds.map(() => '?').join(',');
    db.all(
      `SELECT id, price FROM products WHERE id IN (${placeholders})`,
      productIds,
      (err, rows) => {
        if (err || rows.length === 0) {
          db.run('ROLLBACK');
          return res.status(400).json({ error: 'INVALID_PRODUCTS' });
        }

        const priceMap = new Map(rows.map((r) => [r.id, r.price]));
        let total = 0;
        for (const item of items) {
          const price = priceMap.get(item.productId);
          if (!price) {
            db.run('ROLLBACK');
            return res.status(400).json({ error: 'INVALID_PRODUCT_IN_ORDER' });
          }
          total += price * item.quantity;
        }

        const createdAt = new Date().toISOString();
        db.run(
          'INSERT INTO orders (created_at, total_amount) VALUES (?, ?)',
          [createdAt, total],
          function (err2) {
            if (err2) {
              db.run('ROLLBACK');
              return res.status(500).json({ error: 'ORDER_INSERT_FAILED' });
            }
            const orderId = this.lastID;

            const itemStmt = db.prepare(
              'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)' 
            );
            const salesStmt = db.prepare(
              'UPDATE products SET sales_count = sales_count + ? WHERE id = ?'
            );

            for (const item of items) {
              const price = priceMap.get(item.productId);
              itemStmt.run(orderId, item.productId, item.quantity, price);
              salesStmt.run(item.quantity, item.productId);
            }

            itemStmt.finalize();
            salesStmt.finalize((err3) => {
              if (err3) {
                db.run('ROLLBACK');
                return res.status(500).json({ error: 'ORDER_ITEMS_FAILED' });
              }
              db.run('COMMIT');
              res.json({ orderId, total });
            });
          }
        );
      }
    );
  });
});

// ==== واجهات API للوحة التحكم (Admin) ====

// جلب كل المنتجات (بما في ذلك غير الفعّالة)
app.get('/api/admin/products', (req, res) => {
  db.all('SELECT id, name, price, sales_count, active FROM products ORDER BY id', (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB_ERROR' });
    res.json(rows);
  });
});

// إضافة منتج جديد
app.post('/api/admin/products', (req, res) => {
  const { name, price } = req.body;
  if (!name || typeof price !== 'number') {
    return res.status(400).json({ error: 'INVALID_INPUT' });
  }
  db.run(
    'INSERT INTO products (name, price, sales_count, active) VALUES (?, ?, 0, 1)',
    [name, price],
    function (err) {
      if (err) return res.status(500).json({ error: 'DB_ERROR' });
      res.status(201).json({ id: this.lastID, name, price, sales_count: 0, active: 1 });
    }
  );
});

// تحديث منتج
app.put('/api/admin/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, price, active } = req.body;
  db.run(
    'UPDATE products SET name = ?, price = ?, active = ? WHERE id = ?',
    [name, price, active ? 1 : 0, id],
    function (err) {
      if (err) return res.status(500).json({ error: 'DB_ERROR' });
      if (this.changes === 0) return res.status(404).json({ error: 'NOT_FOUND' });
      res.json({ success: true });
    }
  );
});

// حذف منتج
app.delete('/api/admin/products/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM products WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: 'DB_ERROR' });
    if (this.changes === 0) return res.status(404).json({ error: 'NOT_FOUND' });
    res.json({ success: true });
  });
});

// تقارير بسيطة: إجمالي المبيعات وأعلى منتج مبيعاً
app.get('/api/admin/analytics/overview', (req, res) => {
  db.get('SELECT SUM(total_amount) as totalRevenue, COUNT(*) as ordersCount FROM orders', (err, stats) => {
    if (err) return res.status(500).json({ error: 'DB_ERROR' });
    db.get(
      'SELECT id, name, sales_count FROM products ORDER BY sales_count DESC LIMIT 1',
      (err2, top) => {
        if (err2) return res.status(500).json({ error: 'DB_ERROR' });
        res.json({
          totalRevenue: stats.totalRevenue || 0,
          ordersCount: stats.ordersCount || 0,
          topProduct: top || null,
        });
      }
    );
  });
});

app.listen(PORT, () => {
  console.log(`RoyalShop API running on port ${PORT}`);
});

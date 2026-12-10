const express = require('express');
const path = require("path");
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

const SUPABASE_URL = 'https://vskhhrlgsxffhqpepqvq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_9oPNlm3vs__2Dvl6M9M-9Q_klBEpNQq';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// --- PRODUK ---
app.get('/api/products', async (req, res) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: true });
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data });
});

app.post('/api/products', async (req, res) => {
  const { data, error } = await supabase.from('products').insert([req.body]).select();
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data: data[0] });
});

app.put('/api/products/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('products')
    .update(req.body)
    .eq('id', req.params.id)
    .select();
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data: data[0] });
});

app.delete('/api/products/:id', async (req, res) => {
  const { error } = await supabase.from('products').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true });
});

// --- PESANAN ONLINE ---
app.get('/api/orders', async (req, res) => {
  const { data, error } = await supabase.from('orders').select('*');
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data });
});

app.post('/api/orders', async (req, res) => {
  const { data, error } = await supabase.from('orders').insert([req.body]).select();
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data: data[0] });
});

app.patch('/api/orders/:id/status', async (req, res) => {
  const { data, error } = await supabase
    .from('orders')
    .update(req.body)
    .eq('id', req.params.id)
    .select();
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data: data[0] });
});

// --- UTANG / KASBON ---
app.get('/api/debts', async (req, res) => {
  const { data, error } = await supabase.from('debts').select('*');
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data });
});

app.post('/api/debts', async (req, res) => {
  const { data, error } = await supabase.from('debts').insert([req.body]).select();
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data: data[0] });
});

app.put('/api/debts/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('debts')
    .update(req.body)
    .eq('id', req.params.id)
    .select();
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data: data[0] });
});

// --- BARANG RUSAK & PENJUALAN ---
app.get('/api/damaged', async (req, res) => {
  const { data, error } = await supabase.from('damaged_items').select('*');
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data });
});

app.post('/api/damaged', async (req, res) => {
  const { data, error } = await supabase.from('damaged_items').insert([req.body]).select();
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data: data[0] });
});

app.get('/api/sales', async (req, res) => {
  const { data, error } = await supabase.from('sales').select('*');
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data });
});

app.post('/api/sales', async (req, res) => {
  const { data, error } = await supabase.from('sales').insert([req.body]).select();
  if (error) return res.status(500).json({ ok: false, message: error.message });
  res.json({ ok: true, data: data[0] });
});

app.get('/', (req, res) => {
  res.json({ ok: true, message: 'Server HeseaMart aktif!' });
});

app.listen(PORT, () => {
  console.log(`Backend HeseaMart jalan di http://localhost:${PORT}`);
});
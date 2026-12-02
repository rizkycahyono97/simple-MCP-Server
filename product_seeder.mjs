import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('ecommerce.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE,
        price INTEGER,
        stock INTEGER
    );

    INSERT OR IGNORE INTO products (name, price, stock) VALUES
    ('Kopi Arabika Gayo 250g', 65000, 25),
    ('Kopi Robusta Temanggung 250g', 48000, 30),
    ('Kopi Arabika Kintamani 200g', 72000, 18),
    ('Kopi Liberika Tungkal 250g', 68000, 15),
    ('Kopi Flores Manggarai 250g', 75000, 20),
    ('Kopi Toraja Sapan 250g', 78000, 14),
    ('V60 Dripper Keramik', 120000, 12),
    ('V60 Dripper Kaca 02', 95000, 16),
    ('Paper Filter V60 02 (100 pcs)', 42000, 45),
    ('Timbangan Kopi Digital', 145000, 8),
    ('Manual Coffee Grinder', 275000, 10),
    ('Portable Manual Espresso Maker', 450000, 6),
    ('Gooseneck Kettle 600ml', 310000, 9),
    ('Server Glass Dripper 500ml', 85000, 15),
    ('Termometer Kopi Digital', 65000, 22),
    ('Air Tight Coffee Canister', 90000, 19),
    ('Coffee Brush Pembersih Grinder', 28000, 35),
    ('Sendok Takar Kopi Stainless', 32000, 40),
    ('Server VPS 2GB Bulanan', 95000, 50),
    ('Server VPS 4GB Bulanan', 185000, 30),
    ('Cloud Hosting 10GB Tahunan', 350000, 40),
    ('Domain .ID Tahunan', 210000, 100),
    ('Domain .MY.ID Tahunan', 15000, 150),
    ('SSL Certificate Wildcard', 550000, 25),
    ('Backup Storage 100GB Bulanan', 75000, 60);
`);

db.close();
console.log(
  'Database and products table created, and sample data inserted successfully.'
);

import mysql from 'mysql2/promise';

const db = mysql.createPool({
  host: '127.0.0.1',
  user: 'root',
  password: 'Duta123.',
  database: 'futsal_openapi',
  port: 3309,
  waitForConnections: true,
  connectionLimit: 10,
  timezone: '+07:00'
});

export default db;

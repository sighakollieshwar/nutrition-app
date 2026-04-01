const sql = require('mssql');

const config = {
  server: 'localhost',
  database: 'NutritionDB',
  port: 1433,
  user: 'sa',
  password: 'Admin123!',
  options: {
    trustServerCertificate: true,
    enableArithAbort: true
  }
};

const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('Connected to MSSQL NutritionDB!');
    return pool;
  })
  .catch(err => {
    console.log('Database connection failed:', err.message);
  });

module.exports = { sql, poolPromise };

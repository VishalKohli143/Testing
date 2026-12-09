const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const pool = mysql.createPool({
  host: 'db-service.moeving.app',
  user: 'data_studio',
  password: '@1234data@1234',
  database: 'moevingdb'
});

app.post('/get-otp', async (req, res) => {
  const { mobile } = req.body;

  if (!/^\d{10}$/.test(mobile)) {
    return res.status(400).json({ error: 'Valid 10 digit number daalein' });
  }

  try {
  const [rows] = await pool.query(
  `SELECT FLD_OTP, FLD_EXPIRY_TIME FROM TBL_OTP_DATA 
   WHERE FLD_PHONE_NUMBER = ? 
   ORDER BY FLD_CREATED_AT DESC LIMIT 1`,
  [mobile]
);

if (rows.length === 0) {
  return res.status(404).json({ error: 'OTP Not Found' });
}

const record = rows[0];
const isExpired = new Date(record.FLD_EXPIRY_TIME) < new Date();

if (isExpired) {
  return res.status(410).json({ error: 'OTP expire Please try again' });
}

res.json({ otp: record.FLD_OTP });
} catch (e) {
  console.error(e);
  res.status(500).json({ error: e.message });
}
});

app.listen(3000, () => console.log('Running on http://localhost:3000'));

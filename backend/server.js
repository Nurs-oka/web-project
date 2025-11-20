const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/templates')));

const menuRoutes = require('./routes/menu');
const adminRoutes = require('./routes/admin');

app.use('/', menuRoutes);
app.use('/', adminRoutes);

app.locals.formatPrice = (price) => {
    return `${parseInt(price)} ⃀`;
};

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Main page: http://localhost:${PORT}`);
    console.log(`Admin panel: http://localhost:${PORT}/admin`);
});
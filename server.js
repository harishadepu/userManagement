import express from 'express'
import { initializeDatabase } from './db/database.js'
import userRoutes from './Routes/userRoutes.js'


const app = express()
app.use(express.json())
const PORT = 3000

async function startServer() {
    await initializeDatabase();
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

startServer();
app.get('/', (req, res) => {
    res.send('Welcome to User Management API');
});
app.use('/api',userRoutes);



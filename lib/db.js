import { Sequelize } from 'sequelize';

export const sequelize = new Sequelize(
    process.env.DB_NAME || 'kap',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        dialect: 'mysql',
        port: process.env.DB_PORT || 3306,
        logging: false, // Set to console.log to see SQL queries
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

// Test the connection
export async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('MySQL connected successfully');
        return true;
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        return false;
    }
}

// Sync database
export async function syncDatabase() {
    try {
        await sequelize.sync();
        console.log('Database synced successfully');
        return true;
    } catch (error) {
        console.error('Error syncing database:', error);
        return false;
    }
}

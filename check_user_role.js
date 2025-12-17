const mysql = require('mysql2/promise');

async function checkUserRole() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'kuliner_db'
    });

    console.log('Checking user role for rendy123...');
    
    const [rows] = await connection.execute(
      'SELECT id, username, full_name, role FROM users WHERE username = ?', 
      ['rendy123']
    );

    if (rows.length === 0) {
      console.log('❌ User rendy123 not found in database');
    } else {
      const user = rows[0];
      console.log('✅ User found:');
      console.log('  ID:', user.id);
      console.log('  Username:', user.username);
      console.log('  Full Name:', user.full_name);
      console.log('  Role:', user.role);
      
      // Check if role is valid for customer access
      const validRoles = ['customer', 'student'];
      if (validRoles.includes(user.role)) {
        console.log('✅ Role is valid for customer access');
      } else {
        console.log('❌ Role is NOT valid for customer access');
        console.log('   Expected: customer or student');
        console.log('   Actual:', user.role);
      }
    }

    await connection.end();
  } catch (error) {
    console.error('Database error:', error.message);
  }
}

checkUserRole();
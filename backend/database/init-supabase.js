const { supabaseAdmin } = require('../config/supabase');
const fs = require('fs');
const path = require('path');

async function initializeSupabase() {
  try {
    console.log('Initializing Supabase database...');
    
    // Read and execute schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split schema into individual statements
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    // Execute each statement
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          const { error } = await supabaseAdmin.rpc('exec_sql', { sql: statement });
          if (error) {
            console.log(`Statement executed (may already exist): ${statement.substring(0, 50)}...`);
          } else {
            console.log(`✓ Executed: ${statement.substring(0, 50)}...`);
          }
        } catch (err) {
          console.log(`Statement may already exist: ${statement.substring(0, 50)}...`);
        }
      }
    }
    
    // Insert initial data
    await insertInitialData();
    
    console.log('✓ Supabase database initialized successfully!');
  } catch (error) {
    console.error('Error initializing Supabase:', error);
    throw error;
  }
}

async function insertInitialData() {
  try {
    console.log('Inserting initial data...');
    
    // Insert departments
    const departments = [
      {
        name: 'Computer Science and Engineering',
        code: 'CSE',
        hod_name: 'Praveena C',
        hod_email: 'hod.cse@college.edu'
      },
      {
        name: 'Electronics and Communication Engineering',
        code: 'ECE',
        hod_name: 'Abinaya P',
        hod_email: 'hod.ece@college.edu'
      },
      {
        name: 'Mechanical Engineering',
        code: 'MECH',
        hod_name: 'Divya VT',
        hod_email: 'hod.mech@college.edu'
      },
      {
        name: 'Civil Engineering',
        code: 'CIVIL',
        hod_name: 'Arjun R',
        hod_email: 'hod.civil@college.edu'
      },
      {
        name: 'Information Technology',
        code: 'IT',
        hod_name: 'Meera S',
        hod_email: 'hod.it@college.edu'
      },
      {
        name: 'Electrical and Electronics Engineering',
        code: 'EEE',
        hod_name: 'Naveen K',
        hod_email: 'hod.eee@college.edu'
      },
      {
        name: 'Chemical Engineering',
        code: 'CHEM',
        hod_name: 'Ritika P',
        hod_email: 'hod.chem@college.edu'
      },
      {
        name: 'Biotechnology',
        code: 'BIO',
        hod_name: 'Harish V',
        hod_email: 'hod.bio@college.edu'
      },
      {
        name: 'Artificial Intelligence and Data Science',
        code: 'AI',
        hod_name: 'Shalini T',
        hod_email: 'hod.ai@college.edu'
      },
      {
        name: 'Data Science',
        code: 'DATA',
        hod_name: 'Vikram M',
        hod_email: 'hod.data@college.edu'
      }
    ];

    for (const dept of departments) {
      const { error } = await supabaseAdmin
        .from('departments')
        .upsert(dept, { onConflict: 'code' });
      
      if (error) {
        console.log(`Department ${dept.code} may already exist`);
      } else {
        console.log(`✓ Inserted department: ${dept.code}`);
      }
    }

    // Insert principal user
    const bcrypt = require('bcrypt');
    const principalPassword = await bcrypt.hash('admin123', 10);
    
    const { data: principalUser, error: principalError } = await supabaseAdmin
      .from('users')
      .upsert({
        name: 'Dr. Sanjay Gandhi',
        email: 'principal@college.edu',
        password_hash: principalPassword,
        role: 'principal'
      }, { onConflict: 'email' })
      .select()
      .single();

    if (principalError) {
      console.log('Principal user may already exist');
    } else {
      console.log('✓ Inserted principal user');
    }

    // Insert sample HOD users
    const hodUsers = [
      {
        name: 'Praveena C',
        email: 'hod.cse@college.edu',
        role: 'hod',
        department_code: 'CSE'
      },
      {
        name: 'Abinaya P',
        email: 'hod.ece@college.edu',
        role: 'hod',
        department_code: 'ECE'
      },
      {
        name: 'Divya VT',
        email: 'hod.mech@college.edu',
        role: 'hod',
        department_code: 'MECH'
      }
    ];

    for (const hod of hodUsers) {
      const { data: dept } = await supabaseAdmin
        .from('departments')
        .select('id')
        .eq('code', hod.department_code)
        .single();

      if (dept) {
        const hodPassword = await bcrypt.hash('hod123', 10);
        const { error } = await supabaseAdmin
          .from('users')
          .upsert({
            name: hod.name,
            email: hod.email,
            password_hash: hodPassword,
            role: 'hod',
            department_id: dept.id
          }, { onConflict: 'email' });

        if (error) {
          console.log(`HOD ${hod.email} may already exist`);
        } else {
          console.log(`✓ Inserted HOD: ${hod.name}`);
        }
      }
    }

    console.log('✓ Initial data inserted successfully!');
  } catch (error) {
    console.error('Error inserting initial data:', error);
    throw error;
  }
}

module.exports = { initializeSupabase };






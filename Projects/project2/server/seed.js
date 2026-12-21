// Run once:  npm run seed   -> creates the first Admin + two departments
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Employee = require('./models/Employee');
const Department = require('./models/Department');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await User.findOne({ email: 'admin@hrms.com' }))) {
    const u = await User.create({ name: 'HR Admin', email: 'admin@hrms.com', password: 'Admin@123', role: 'Admin' });
    await Employee.create({ employeeId: 'EMP100', user: u._id, name: 'HR Admin', email: 'admin@hrms.com', designation: 'HR Head' });
    console.log('Admin created -> admin@hrms.com / Admin@123');
  }
  for (const name of ['IT', 'Human Resources']) await Department.updateOne({ name }, { name }, { upsert: true });
  console.log('Seed complete');
  process.exit(0);
})();

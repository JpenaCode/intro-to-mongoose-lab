// ==========================
// 1) Load environment variables
// ==========================
require('dotenv').config();

// ==========================
// 2) Imports
// ==========================
const mongoose = require('mongoose');
const prompt = require('prompt-sync')();
const Customer = require('./models/customer.js');

// ==========================
// 3) MongoDB Connection
// ==========================
mongoose.connect(process.env.MONGODB_URI);
mongoose.connection.on('connected', () => {
  console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
});

// ==========================
// 4) Menu helper
// ==========================
function menu() {
  console.log('\nWelcome to the CRM\n');  // '\n' tells the code to start it on a new line
  console.log('What would you like to do?\n'); // without the '\n' it would all looked smushed
  console.log('  1. Create a customer');
  console.log('  2. View all customers');
  console.log('  3. Update a customer');
  console.log('  4. Delete a customer');
  console.log('  5. Quit\n');
  const choice = prompt('Number of action to run: ');
  return choice.trim(); //trim removes any white space from the beginning and end of a string
}

// ==========================
// 5) Helper: List customers
// ==========================
async function listCustomersWithIds() {
  const customers = await Customer.find().sort({ _id: 1 }); // customer = the object inside of the mongoDB (Customer.find) sorted by their id lowest to highest (sort({ _id: 1 }))
  if (customers.length === 0) {
    console.log('\n(No customers yet)\n');
    return [];
  }
  console.log('\nBelow is a list of customers:\n');
  customers.forEach((customer) => {
    console.log(`id: ${customer._id} --  Name: ${customer.name}, Age: ${customer.age}`);
  });
  console.log('');
  return customers;
}

// ==========================
// 6) CRUD Operations
// ==========================
async function handleCreate() {
  console.log('\nCreating a customer\n');
  const name = prompt('Customer name: ');
  const ageOriginal = prompt('Customer age: ');
  const age = Number(ageOriginal);

  if (!name || Number.isNaN(age)) { //isNaN checks if the value is not a number. 
    console.log('Invalid input. (Name required, age must be a number)');
    return;
  }

  await Customer.create({ name, age });
  console.log('Customer created.');
}

async function handleViewAll() {
  await listCustomersWithIds();
}

async function handleUpdate() {
  console.log('\nUpdating a customer\n');
  const list = await listCustomersWithIds();
  if (list.length === 0) return;

  const id = prompt('Copy and paste the id of the customer you would like to update here: ').trim();
  const existing = await Customer.findById(id);
  if (!existing) {
    console.log('No customer found with that id.');
    return;
  }

  const newName = prompt('What is the customer’s new name? ').trim();
  const newAgeSet = prompt('What is the customer’s new age? ').trim();
  const newAge = Number(newAgeSet);

  if (!newName || Number.isNaN(newAge)) {
    console.log('Invalid input. (Name required, age must be a number)');
    return;
  }

  existing.name = newName;
  existing.age = newAge;
  await existing.save();
  console.log('Customer updated.');
}

async function handleDelete() {
  console.log('\nDeleting a customer\n');
  const list = await listCustomersWithIds();
  if (list.length === 0) return;

  const id = prompt('Copy and paste the id of the customer you would like to delete here: ').trim();
  const deleted = await Customer.findByIdAndDelete(id);
  if (!deleted) {
    console.log('No customer found with that id.');
    return;
  }
  console.log('Customer deleted.');
}

// ==========================
// 7) Main Application Loop
// ==========================
async function main() {
  let running = true;
  while (running) {
    const choice = menu();

    try {
      switch (choice) {
        case '1':
          await handleCreate();
          break;
        case '2':
          await handleViewAll();
          break;
        case '3':
          await handleUpdate();
          break;
        case '4':
          await handleDelete();
          break;
        case '5':
          console.log('\nexiting...');
          running = false;
          break;
        default:
          console.log('Please enter a number 1-5.');
      }
    } catch (err) {
      console.error('Error:', err.message);
    }
  }

  // Close the MongoDB connection before exiting
  await mongoose.connection.close();
}

// ==========================
// 8) Start the app
// ==========================
main();


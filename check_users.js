const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Fetching admin users...');
    const admins = await prisma.adminUser.findMany();
    console.log('Admin users count:', admins.length);
    admins.forEach(admin => {
      console.log(`- ID: ${admin.id}, Email: ${admin.email}, Name: ${admin.name}`);
    });
  } catch (error) {
    console.error('Error connecting or querying database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();

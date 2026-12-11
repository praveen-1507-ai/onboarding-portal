const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password@123", 10);

  // 1. Users (one per role)
  const users = [
    { name: "Hema HR", email: "hr@company.com", role: "HR" },
    { name: "Ivan IT", email: "it@company.com", role: "IT" },
    { name: "Mani Manager", email: "manager@company.com", role: "MANAGER" },
  ];
  for (const u of users) {
    await prisma.user.upsert({
  where: { email: u.email },
  update: { ...u, passwordHash },
  create: { ...u, passwordHash },
});
  }

  // 2. Departments and designations
  const departments = {
    Engineering: ["Software Engineer", "Senior Software Engineer", "QA Engineer"],
    "Human Resources": ["HR Executive", "HR Manager"],
    Finance: ["Accountant", "Finance Manager"],
    Marketing: ["Marketing Executive", "Content Writer"],
    Operations: ["Operations Associate", "Operations Manager"],
  };
  for (const [deptName, designations] of Object.entries(departments)) {
    const dept = await prisma.department.upsert({
      where: { name: deptName },
      update: {},
      create: { name: deptName },
    });
    for (const name of designations) {
      await prisma.designation.upsert({
        where: { name_departmentId: { name, departmentId: dept.id } },
        update: {},
        create: { name, departmentId: dept.id },
      });
    }
  }

  // 3. Assets (10 items)
  const assets = [
    { type: "Laptop", serialNo: "LAP-1001" },
    { type: "Laptop", serialNo: "LAP-1002" },
    { type: "Laptop", serialNo: "LAP-1003" },
    { type: "Laptop", serialNo: "LAP-1004" },
    { type: "Laptop", serialNo: "LAP-1005" },
    { type: "Access Card", serialNo: "CARD-2001" },
    { type: "Access Card", serialNo: "CARD-2002" },
    { type: "Access Card", serialNo: "CARD-2003" },
    { type: "Phone", serialNo: "PHN-3001" },
    { type: "Phone", serialNo: "PHN-3002" },
  ];
  for (const a of assets) {
    await prisma.asset.upsert({
      where: { serialNo: a.serialNo },
      update: {},
      create: a,
    });
  }

  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
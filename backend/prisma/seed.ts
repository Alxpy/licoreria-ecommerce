import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  const productCount = await prisma.product.count();
  if (productCount > 0) {
    console.log('⚠️ Database already contains products. Skipping seeding to prevent data loss.');
    return;
  }

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@licoreria.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@licoreria.com',
      password: adminPassword,
      role: 'admin',
    },
  });
  console.log(`✅ Admin created/found: ${admin.email}`);

  // Create test client
  const clientPassword = await bcrypt.hash('client123', 12);
  const client = await prisma.user.upsert({
    where: { email: 'cliente@test.com' },
    update: {},
    create: {
      name: 'Cliente Test',
      email: 'cliente@test.com',
      password: clientPassword,
      role: 'client',
    },
  });
  console.log(`✅ Test client created/found: ${client.email}`);

  // Delete all existing products first
  await prisma.product.deleteMany({});
  console.log('🗑️  Cleared existing products');

  // Create products
  const products = [
    {
      name: 'Johnnie Walker Black Label',
      description: 'Whisky escocés blended de 12 años de maduración. Sabor ahumado con notas de vainilla, frutas y especias.',
      price: 45.99,
      image: 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=500&auto=format',
      category: 'Whisky',
      stock: 50,
    },
    {
      name: 'Bacardí Superior White Rum',
      description: 'Ron blanco premium de origen cubano. Suave y versátil, perfecto para cócteles tropicales.',
      price: 18.50,
      image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?w=500&auto=format',
      category: 'Ron',
      stock: 80,
    },
    {
      name: 'Havana Club 7 Años',
      description: 'Ron cubano envejecido 7 años en barricas de roble. Complejo, aromático y suave al paladar.',
      price: 28.99,
      image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=500&auto=format',
      category: 'Ron',
      stock: 60,
    },
    {
      name: 'Absolut Vodka Original',
      description: 'Vodka sueco de grano de primera calidad. Limpio, fresco y con un final suave y distintivo.',
      price: 22.00,
      image: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=500&auto=format',
      category: 'Vodka',
      stock: 70,
    },
    {
      name: "Hendrick's Gin",
      description: 'Gin escocés artesanal infusionado con pepino y rosas. Botánico, floral y refrescante.',
      price: 38.75,
      image: 'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=500&auto=format',
      category: 'Gin',
      stock: 40,
    },
    {
      name: 'Tanqueray London Dry Gin',
      description: 'Gin clásico inglés con una mezcla perfecta de botánicos. Ideal para el gin tonic perfecto.',
      price: 29.99,
      image: 'https://images.unsplash.com/photo-1560512823-829485b8bf24?w=500&auto=format',
      category: 'Gin',
      stock: 55,
    },
    {
      name: 'Malbec Reserva Catena Zapata',
      description: 'Vino tinto argentino de alta gama. Intenso, con taninos sedosos y notas de ciruela y chocolate.',
      price: 32.00,
      image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=500&auto=format',
      category: 'Vino',
      stock: 45,
    },
    {
      name: 'Chandon Brut Rosé',
      description: 'Espumante rosado argentino. Burbujas finas, frutal con notas de fresa y frambuesa.',
      price: 19.50,
      image: 'https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=500&auto=format',
      category: 'Espumante',
      stock: 35,
    },
    {
      name: 'José Cuervo Especial Reposado',
      description: 'Tequila mexicano reposado 100% de agave azul. Suave, con notas de roble y caramelo.',
      price: 24.99,
      image: 'https://images.unsplash.com/photo-1571767454098-246b94fbcf70?w=500&auto=format',
      category: 'Tequila',
      stock: 65,
    },
    {
      name: 'Baileys Irish Cream',
      description: 'Licor irlandés de crema y whisky. Cremoso, dulce con notas de chocolate y vainilla.',
      price: 26.50,
      image: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=500&auto=format',
      category: 'Licor',
      stock: 48,
    },
  ];

  const created = await prisma.product.createMany({ data: products });
  console.log(`✅ ${created.count} products created`);

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Test credentials:');
  console.log('  Admin: admin@licoreria.com / admin123');
  console.log('  Client: cliente@test.com / client123');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
